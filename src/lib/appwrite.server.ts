import { Client, Account, Databases, Storage, Users } from "node-appwrite";
import type { Models } from "appwrite";
import {
  PUBLIC_APPWRITE_ENDPOINT,
  PUBLIC_APPWRITE_PROJECT_ID,
  PUBLIC_APPWRITE_EMPRESAS,
  PUBLIC_APPWRITE_GUARDADOS,
  PUBLIC_APPWRITE_GUARDADOS_PUB,
  PUBLIC_APPWRITE_PUBLICACIONES,
  PUBLIC_APPWRITE_PUBLICACIONES_STOCK,
  PUBLIC_APPWRITE_PUBLICACIONES_PROPUESTA,
  PUBLIC_APPWRITE_RECOMENDACION,
  PUBLIC_APPWRITE_REVIEWS,
} from "astro:env/client";
import {
  APPWRITE_DATABASE_ID,
  APPWRITE_CHATS_COLLECTION_ID,
  APPWRITE_MESSAGES_COLLECTION_ID,
  APPWRITE_API_KEY,
  APPWRITE_ADMIN_API_KEY,
} from "astro:env/server";

export const ENDPOINT = PUBLIC_APPWRITE_ENDPOINT;
export const PROJECT_ID = PUBLIC_APPWRITE_PROJECT_ID;
export const DATABASE_ID = APPWRITE_DATABASE_ID;
export const CHATS_COLL = APPWRITE_CHATS_COLLECTION_ID;
export const MESSAGES_COLL = APPWRITE_MESSAGES_COLLECTION_ID;

export const EMPRESAS_COLL = PUBLIC_APPWRITE_EMPRESAS;
export const GUARDADOS_COLL = PUBLIC_APPWRITE_GUARDADOS;
export const GUARDADOS_PUB_COLL = PUBLIC_APPWRITE_GUARDADOS_PUB;
export const PUB_COLL = PUBLIC_APPWRITE_PUBLICACIONES;
export const PUB_STOCK_COLL = PUBLIC_APPWRITE_PUBLICACIONES_STOCK;
export const PUB_PROPUESTA_COLL = PUBLIC_APPWRITE_PUBLICACIONES_PROPUESTA;
export const RECOMENDACION_COLL = PUBLIC_APPWRITE_RECOMENDACION;
export const REVIEWS_COLL = PUBLIC_APPWRITE_REVIEWS;

export const SESSION_COOKIE = `a_session_${PROJECT_ID}`;

// Lecturas públicas autenticadas (colecciones sin permisos abiertos).
// Usa una API key de solo lectura — nunca escribe documentos.
export function createPublicClient() {
  const client = new Client()
    .setEndpoint(ENDPOINT)
    .setProject(PROJECT_ID)
    .setKey(APPWRITE_API_KEY);
  return {
    account: new Account(client),
    databases: new Databases(client),
  };
}

// Operaciones de servidor que requieren conceder permisos a otros usuarios
// (crear chats, mensajes con cross-user permissions). Usa una API key admin
// con documents.write — nunca se expone al browser.
export function createAdminClient() {
  const client = new Client()
    .setEndpoint(ENDPOINT)
    .setProject(PROJECT_ID)
    .setKey(APPWRITE_ADMIN_API_KEY);
  return {
    databases: new Databases(client),
    users: new Users(client),
  };
}

export function createSessionClient(session: string) {
  const client = new Client()
    .setEndpoint(ENDPOINT)
    .setProject(PROJECT_ID)
    .setSession(session);
  return {
    account: new Account(client),
    databases: new Databases(client),
    storage: new Storage(client),
  };
}

export class AppwriteTimeoutError extends Error {
  constructor(
    public label: string,
    public ms: number,
  ) {
    super(`Timeout ${ms}ms: ${label}`);
    this.name = "AppwriteTimeoutError";
  }
}

export function withTimeout<T>(
  promise: Promise<T>,
  ms = 4000,
  label = "appwrite",
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new AppwriteTimeoutError(label, ms));
    }, ms);
    promise.then(
      (v) => {
        clearTimeout(timer);
        resolve(v);
      },
      (e) => {
        clearTimeout(timer);
        reject(e);
      },
    );
  });
}

export async function savePrefers(account: Account, key: string, value: any) {
  const prefs = await account.getPrefs();
  const before_pref = prefs[key];
  await account.updatePrefs({ ...prefs, [key]: value });
  return before_pref;
}

interface MisPreferencias extends Models.Preferences {
  avatarId?: string;
  tema?: "light" | "dark";
  companyId?: string;
  nif?: string;
}

export type Usuario = Models.User<MisPreferencias>;
