import type { APIRoute } from "astro";
import {
  createSessionClient,
  DATABASE_ID,
  GUARDADOS_PUB_COLL,
  withTimeout,
} from "../../../lib/appwrite.server";
import { ID, Query } from "node-appwrite";

export const POST: APIRoute = async ({ request, locals }) => {
  const user = locals.user;
  if (!user) {
    return new Response(JSON.stringify({ error: "No autorizado" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON" }), {
      status: 400,
    });
  }

  const { publicacionId } = body;
  if (!publicacionId) {
    return new Response(JSON.stringify({ error: "Missing publicacionId" }), {
      status: 400,
    });
  }

  try {
    const { databases } = createSessionClient(locals.session!);

    // Check if it's already saved
    const searchRes = await withTimeout(
      databases.listDocuments(DATABASE_ID, GUARDADOS_PUB_COLL, [
        Query.equal("id_usuario", user.$id),
        Query.equal("id_publicacion", publicacionId),
      ]),
      2000,
      "publicaciones.save.check",
    );

    if (searchRes.documents.length > 0) {
      // Unsave
      const docId = searchRes.documents[0].$id;
      await withTimeout(
        databases.deleteDocument(DATABASE_ID, GUARDADOS_PUB_COLL, docId),
        2000,
        "publicaciones.save.delete",
      );
      return new Response(JSON.stringify({ saved: false }), { status: 200 });
    } else {
      // Save
      await withTimeout(
        databases.createDocument(DATABASE_ID, GUARDADOS_PUB_COLL, ID.unique(), {
          id_usuario: user.$id,
          id_publicacion: publicacionId,
        }),
        2000,
        "publicaciones.save.create",
      );
      return new Response(JSON.stringify({ saved: true }), { status: 200 });
    }
  } catch (e: any) {
    console.error("[Save Publicacion API]", e);
    // Ignore unique constraint errors
    if (e?.code === 409) {
      return new Response(JSON.stringify({ saved: true }), { status: 200 });
    }
    return new Response(
      JSON.stringify({ error: "Error al guardar publicación" }),
      { status: 500 },
    );
  }
};
