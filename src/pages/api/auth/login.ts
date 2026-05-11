import type { APIRoute } from "astro";
import {
  createSessionClient,
  ENDPOINT,
  PROJECT_ID,
  SESSION_COOKIE,
} from "../../../lib/appwrite.server";
import { writeCache } from "../../../middleware";

export const POST: APIRoute = async ({ request, cookies, redirect }) => {
  const form = await request.formData();
  const email = form.get("email")?.toString() ?? "";
  const password = form.get("password")?.toString() ?? "";

  const rawReturn = new URL(request.url).searchParams.get("returnTo") ?? "/";
  const returnTo = rawReturn.startsWith("/") ? rawReturn : "/";

  const requestOrigin = new URL(request.url).origin;
  // Obtenemos la IP del usuario
  const clientIP =
    request.headers.get("x-forwarded-for") ||
    request.headers.get("remote-addr") ||
    "";

  if (!email || !password) {
    return redirect(
      `/login?error=missing-fields&returnTo=${encodeURIComponent(returnTo)}&email=${encodeURIComponent(email)}`,
    );
  }

  try {
    // 1. Usamos fetch para poder leer los encabezados de respuesta
    const response = await fetch(`${ENDPOINT}/account/sessions/email`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Appwrite-Project": PROJECT_ID,
        Origin: requestOrigin,
        "X-Forwarded-For": clientIP,
      },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      return redirect(
        `/login?error=invalid-credentials&email=${encodeURIComponent(email)}`,
      );
    }

    // 2. Extraemos las cookies usando la API moderna (disponible en Astro)
    const setCookies = response.headers.getSetCookie();
    const appwriteCookieName = `a_session_${PROJECT_ID}`;
    let sessionToken = "";

    // 3. Buscamos nuestra cookie y sacamos el valor
    for (const cookie of setCookies) {
      if (cookie.startsWith(appwriteCookieName)) {
        // Extraemos el valor entre el "=" y el primer ";"
        const match = cookie.match(/=([^;]+)/);
        if (match) {
          sessionToken = match[1];
          break; // Encontramos la cookie, salimos del bucle
        }
      }
    }

    if (!sessionToken) {
      console.error("[login] No se encontró el token en los headers.");
      return redirect(
        `/login?error=server-error&email=${encodeURIComponent(email)}`,
      );
    }

    // 4. Guardamos la cookie correctamente en Astro
    cookies.set(SESSION_COOKIE, sessionToken, {
      path: "/",
      httpOnly: true,
      secure: import.meta.env.PROD,
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 30, // 30 días
    });

    try {
      const client = createSessionClient(sessionToken);
      const user = await client.account.get();
      writeCache(sessionToken, user);
    } catch (err: any) {
      console.warn(
        "[login] No se pudo obtener el usuario para cache (no crítico):",
        err?.message ?? err,
      );
    }
    return redirect(returnTo);
  } catch (err: any) {
    console.error("[login] Fetch error:", err?.message ?? err);
    return redirect(
      `/login?error=server-error&email=${encodeURIComponent(email)}`,
    );
  }
};
