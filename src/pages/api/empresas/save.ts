import type { APIRoute } from "astro";
import {
  createSessionClient,
  DATABASE_ID,
  GUARDADOS_COLL,
} from "../../../lib/appwrite.server";
import { Query, ID } from "node-appwrite";

export const POST: APIRoute = async ({ request, locals }) => {
  const user = locals.user;
  const session = locals.session;
  if (!user || !session) {
    return new Response(JSON.stringify({ error: "No autenticado" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  let empresaId: string;
  try {
    const body = await request.json();
    empresaId = body?.empresaId;
    if (!empresaId) throw new Error("empresaId requerido");
  } catch {
    return new Response(JSON.stringify({ error: "Cuerpo inválido" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  try {
    const { databases } = createSessionClient(session);

    const existing = await databases.listDocuments(DATABASE_ID, GUARDADOS_COLL, [
      Query.equal("id_usuario", [user.$id]),
      Query.equal("id_empresa", [empresaId]),
      Query.limit(1),
    ]);

    if (existing.documents.length > 0) {
      await databases.deleteDocument(DATABASE_ID, GUARDADOS_COLL, existing.documents[0].$id);
      return new Response(JSON.stringify({ saved: false }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    } else {
      await databases.createDocument(DATABASE_ID, GUARDADOS_COLL, ID.unique(), {
        id_usuario: user.$id,
        id_empresa: empresaId,
      });
      return new Response(JSON.stringify({ saved: true }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }
  } catch (e: any) {
    console.error("[api/empresas/save] Error:", e);
    if (e?.code === 404 || e?.type === "collection_not_found") {
      return new Response(
        JSON.stringify({ error: "La colección de guardados no existe en AppWrite." }),
        { status: 503, headers: { "Content-Type": "application/json" } },
      );
    }
    return new Response(JSON.stringify({ error: "Error interno" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
};
