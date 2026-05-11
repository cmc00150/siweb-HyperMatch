import type { APIRoute } from "astro";
import { createSessionClient } from "../../../lib/appwrite.server";

export const POST: APIRoute = async ({ request, locals }) => {
  const user = locals.user;
  const session = locals.session;
  if (!user || !session) {
    return new Response(JSON.stringify({ error: "No autenticado" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  let name: string;
  try {
    const body = await request.json();
    name = body?.name?.trim();
    if (!name) throw new Error("name requerido");
  } catch {
    return new Response(JSON.stringify({ error: "Cuerpo inválido" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  try {
    const { account } = createSessionClient(session);
    await account.updateName(name);
    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (e: any) {
    console.error("[api/perfil/update-name]", e?.message ?? e);
    return new Response(JSON.stringify({ error: "Error al actualizar" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
};
