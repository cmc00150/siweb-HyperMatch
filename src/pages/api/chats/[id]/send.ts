import type { APIRoute } from "astro";
import { ID, Permission, Role } from "node-appwrite";
import {
  createAdminClient,
  createSessionClient,
  DATABASE_ID,
  CHATS_COLL,
  MESSAGES_COLL,
} from "../../../../lib/appwrite.server";

export const POST: APIRoute = async ({ params, request, locals }) => {
  if (!locals.user || !locals.session) {
    return new Response(JSON.stringify({ error: "No autorizado" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  const chatId = params.id!;
  let body: { content?: string };
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: "JSON inválido" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const content = (body.content ?? "").trim();
  if (!content) {
    return new Response(JSON.stringify({ error: "Mensaje vacío" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }
  if (content.length > 2000) {
    return new Response(JSON.stringify({ error: "Mensaje demasiado largo" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  // Sesión: para validar que el usuario es participante (lectura del chat
  // requiere permisos del propio user). El cliente admin (API key) lo usaremos
  // para escrituras que conceden permisos a otros users.
  const { databases: sessionDb } = createSessionClient(locals.session);
  const { databases: adminDb } = createAdminClient();
  const user = locals.user;

  // Cargar el chat con la sesión del usuario (asegura que tiene acceso).
  let chat: any;
  try {
    chat = await sessionDb.getDocument(DATABASE_ID, CHATS_COLL, chatId);
  } catch {
    return new Response(JSON.stringify({ error: "Chat no encontrado" }), {
      status: 404,
      headers: { "Content-Type": "application/json" },
    });
  }

  // Resolver el dueño de la empresa: primero el desnormalizado, después la
  // relación autopopulada.
  const empresa = chat.companyOwner ?? null;
  const companyOwnerUserId: string | null =
    chat.companyOwnerUserId ?? empresa?.id_usuario ?? null;

  const isBuyer = chat.userId === user.$id;
  const isCompanyOwner =
    companyOwnerUserId !== null && companyOwnerUserId === user.$id;

  if (!isBuyer && !isCompanyOwner) {
    return new Response(JSON.stringify({ error: "No autorizado" }), {
      status: 403,
      headers: { "Content-Type": "application/json" },
    });
  }

  // El comprador no puede escribir en pending. La empresa sí — su primer
  // mensaje implícitamente acepta el contacto.
  if (isBuyer && chat.status === "pending") {
    return new Response(
      JSON.stringify({ error: "El contacto aún no ha sido aceptado" }),
      {
        status: 409,
        headers: { "Content-Type": "application/json" },
      },
    );
  }
  if (chat.status === "rejected") {
    return new Response(JSON.stringify({ error: "El contacto fue rechazado" }), {
      status: 409,
      headers: { "Content-Type": "application/json" },
    });
  }

  // Permisos del mensaje: ambos participantes leen; sólo el remitente borra.
  const permissions = [
    Permission.read(Role.user(chat.userId)),
    Permission.delete(Role.user(user.$id)),
  ];
  if (companyOwnerUserId && companyOwnerUserId !== chat.userId) {
    permissions.push(Permission.read(Role.user(companyOwnerUserId)));
  }

  // Creamos el mensaje con la API key porque tenemos que dar permisos a un
  // user distinto del current — la sesión no puede.
  let created: any;
  try {
    created = await adminDb.createDocument(
      DATABASE_ID,
      MESSAGES_COLL,
      ID.unique(),
      {
        // Back-relation 1:N hacia chats — sólo el ID al crear
        chat: chatId,
        senderId: user.$id,
        content,
      },
      permissions,
    );
  } catch (e: any) {
    console.error("[chats.send] createDocument error:", e?.message ?? e);
    return new Response(
      JSON.stringify({ error: "No se pudo enviar el mensaje" }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      },
    );
  }

  // Si la empresa escribe estando en pending, el chat pasa a "accepted".
  let nextStatus: "pending" | "accepted" | "rejected" =
    chat.status === "accepted" || chat.status === "rejected"
      ? chat.status
      : "pending";
  if (isCompanyOwner && nextStatus === "pending") {
    nextStatus = "accepted";
  }

  // Actualizar el chat: lastMessage es relación 1:1 a messages — pasamos el
  // ID del recién creado. $updatedAt se actualiza solo, no lo escribimos.
  const updates: Record<string, any> = {
    lastMessage: created.$id,
  };
  if (nextStatus !== chat.status) {
    updates.status = nextStatus;
  }

  // El update lo hacemos con la sesión (el user tiene update permission en
  // el chat doc según los permisos que le pusimos al crear).
  await sessionDb
    .updateDocument(DATABASE_ID, CHATS_COLL, chatId, updates)
    .catch((err: any) => {
      console.error("[chats.send] update chat error:", err?.message ?? err);
    });

  return new Response(
    JSON.stringify({ message: created, chatStatus: nextStatus }),
    {
      status: 201,
      headers: { "Content-Type": "application/json" },
    },
  );
};
