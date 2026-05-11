import type { APIRoute } from "astro";

export const POST: APIRoute = async () => {
  return new Response(JSON.stringify({ error: "Storage no configurado" }), {
    status: 503,
    headers: { "Content-Type": "application/json" },
  });
};
