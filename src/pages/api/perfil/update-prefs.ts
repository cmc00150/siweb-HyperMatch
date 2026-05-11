import type { APIRoute } from "astro";
import { createSessionClient } from "../../../lib/appwrite.server";
import { invalidateUserCache } from "../../../middleware";

const TEMA_VALIDO = new Set(["light", "dark"]);

export const POST: APIRoute = async ({ request, locals }) => {
  const user = locals.user;
  const session = locals.session;
  if (!user || !session) {
    return new Response(JSON.stringify({ error: "No autenticado" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  let payload: Record<string, unknown>;
  try {
    payload = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: "Cuerpo inválido" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  // Construimos el patch validando cada campo aceptado.
  // Why: account.updatePrefs sustituye el objeto entero — si dejamos pasar
  //      cualquier clave, podríamos romper preferencias existentes.
  const patch: Record<string, unknown> = {};
  if ("tema" in payload) {
    const tema = payload.tema;
    if (typeof tema !== "string" || !TEMA_VALIDO.has(tema)) {
      return new Response(JSON.stringify({ error: "tema inválido" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }
    patch.tema = tema;
  }

  if (Object.keys(patch).length === 0) {
    return new Response(JSON.stringify({ error: "Sin cambios" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  try {
    const { account } = createSessionClient(session);
    const prefs = await account.getPrefs();
    await account.updatePrefs({ ...prefs, ...patch });
    invalidateUserCache(session);
    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (e: any) {
    console.error("[api/perfil/update-prefs]", e?.message ?? e);
    return new Response(JSON.stringify({ error: "Error al actualizar" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
};
