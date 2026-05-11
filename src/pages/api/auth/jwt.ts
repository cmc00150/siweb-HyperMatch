import type { APIRoute } from 'astro';
import { createSessionClient } from '../../../lib/appwrite.server';

export const GET: APIRoute = async ({ locals }) => {
  if (!locals.session) {
    return new Response(JSON.stringify({ error: 'No autenticado' }), { status: 401 });
  }
  try {
    const { account } = createSessionClient(locals.session);
    const jwt = await account.createJWT();
    return new Response(JSON.stringify({ jwt: jwt.jwt }), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch {
    return new Response(JSON.stringify({ error: 'Error al crear JWT' }), { status: 500 });
  }
};
