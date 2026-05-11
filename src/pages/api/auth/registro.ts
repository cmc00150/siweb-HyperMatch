import type { APIRoute } from "astro";

export const POST: APIRoute = async ({ request, cookies, redirect }) => {
  const form = await request.formData();
  const nombre = form.get("nombre")?.toString().trim() ?? "";
  const email = form.get("email")?.toString().trim() ?? "";
  const password = form.get("password")?.toString() ?? "";
  const nif = form.get("nif")?.toString().trim() ?? "";

  // Helper to build redirect URL with preserved form data
  const prev = `nombre=${encodeURIComponent(nombre)}&email=${encodeURIComponent(email)}&nif=${encodeURIComponent(nif)}`;

  // NO TOCAR EL REGISTRO, REGISTRO RESTRINGIDO POR DESARROLLO
  if (!nombre || !email || !password) {
    return redirect(`/registro?error=missing-fields&${prev}`);
  }

  return redirect("/registro/bienvenida");
};
