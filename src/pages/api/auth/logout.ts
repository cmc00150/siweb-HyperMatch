import type { APIRoute } from "astro";
import {
  createSessionClient,
  SESSION_COOKIE,
} from "../../../lib/appwrite.server";
import { invalidateUserCache } from "../../../middleware";

export const POST: APIRoute = async ({ cookies, redirect, locals }) => {
  const session = locals.session;
  if (session) {
    try {
      const { account } = createSessionClient(session);
      await account.deleteSession("current");
    } catch {
      /* ya expiró */
    }
    invalidateUserCache(session);
  }
  cookies.delete(SESSION_COOKIE, { path: "/" });
  return redirect("/");
};
