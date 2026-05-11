import { defineMiddleware } from "astro:middleware";
import {
  createSessionClient,
  SESSION_COOKIE,
  withTimeout,
  type Usuario,
} from "./lib/appwrite.server";
const PROTECTED = ["/perfil", "/publicacion"];
/**
 * Cache en memoria del usuario por token de sesión.
 *
 * Why: cada request hacía `account.get()` contra AppWrite. Si AppWrite tarda
 *      o se cuelga, el SSR queda bloqueado y la navegación se congela 30s+.
 *      Con cache + timeout, el bloqueo nunca supera AUTH_TIMEOUT_MS.
 */
const FRESH_TTL_MS = 60_000;
const STALE_TTL_MS = 10 * 60_000;
const AUTH_TIMEOUT_MS = 2500;
interface CacheEntry {
  user: Usuario;
  expires: number; // ventana fresca
  staleUntil: number; // ventana stale: usable si la red está caída
}
const userCache = new Map<string, CacheEntry>();
function readFresh(token: string): Usuario | null {
  const hit = userCache.get(token);
  if (!hit) return null;
  if (hit.expires < Date.now()) return null;
  return hit.user;
}
function readStale(token: string): Usuario | null {
  const hit = userCache.get(token);
  if (!hit) return null;
  if (hit.staleUntil < Date.now()) {
    userCache.delete(token);
    return null;
  }
  return hit.user;
}
export function writeCache(token: string, user: Usuario) {
  if (userCache.size > 500) {
    const firstKey = userCache.keys().next().value;
    if (firstKey) userCache.delete(firstKey);
  }
  const now = Date.now();
  userCache.set(token, {
    user,
    expires: now + FRESH_TTL_MS,
    staleUntil: now + STALE_TTL_MS,
  });
}
export function invalidateUserCache(token: string) {
  userCache.delete(token);
}
export const onRequest = defineMiddleware(async (ctx, next) => {
  const request = ctx.request;
  const session = ctx.cookies.get(SESSION_COOKIE)?.value;

  // Solo comprobamos peticiones que mutan datos (POST, PUT, DELETE, PATCH)
  if (request.method !== "GET" && request.method !== "HEAD") {
    const origin = request.headers.get("origin");
    // Aquí defines tu "lista blanca" de excepciones
    const allowedOrigins = [
      "https://hypermatch.appwrite.network",
      "http://localhost:4321",
    ];
    // Si hay un origen y NO está en nuestra lista, le damos un hachazo
    if (origin && !allowedOrigins.includes(origin)) {
      return new Response("Cross-site POST form submissions are forbidden", {
        status: 403,
      });
    }
  }
  if (session) {
    const fresh = readFresh(session);
    const isReadonlyRequest =
      request.method === "GET" || request.method === "HEAD";
    if (fresh && isReadonlyRequest) {
      ctx.locals.user = fresh;
      ctx.locals.companyId = fresh.prefs.companyId;
      ctx.locals.session = session;
    } else {
      try {
        const { account } = createSessionClient(session);
        const user = await withTimeout(
          account.get(),
          AUTH_TIMEOUT_MS,
          "middleware.account.get",
        );
        ctx.locals.user = user;
        ctx.locals.companyId = user.prefs.companyId;
        ctx.locals.session = session;
        writeCache(session, user);
      } catch (e: any) {
        const isAuthError =
          e?.code === 401 ||
          e?.type === "user_jwt_invalid" ||
          e?.type === "general_unauthorized_scope";
        if (isAuthError) {
          // Sesión caducada: NO usar stale — siempre borrar cookie
          ctx.cookies.delete(SESSION_COOKIE, { path: "/" });
          userCache.delete(session);
        } else {
          // Si AppWrite está lento o caído, intentamos con cache stale.
          // Así la web sigue funcionando aunque la BD esté tropezando.
          const stale = readStale(session);
          if (stale) {
            ctx.locals.user = stale;
            ctx.locals.companyId = stale.prefs.companyId;
            ctx.locals.session = session;
          }
        }
      }
    }
  }
  const needsAuth = PROTECTED.some((r) => ctx.url.pathname.startsWith(r));
  if (needsAuth && !ctx.locals.user) {
    const returnTo = encodeURIComponent(ctx.url.pathname + ctx.url.search);
    return ctx.redirect(`/login?returnTo=${returnTo}`);
  }
  return next();
});
