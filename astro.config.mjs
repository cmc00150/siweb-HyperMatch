import { defineConfig, envField } from "astro/config";
import node from "@astrojs/node";

import react from "@astrojs/react";

export default defineConfig({
  output: "server",
  adapter: node({ mode: "standalone" }),
  integrations: [react()],
  vite: {
    optimizeDeps: {
      include: ["react-dom/client"],
    },
  },
  prefetch: {
    prefetchAll: false,
    defaultStrategy: "hover",
  },
  security: {
    checkOrigin: false,
  },
  env: {
    schema: {
      // Públicas — expuestas al browser
      PUBLIC_APPWRITE_ENDPOINT: envField.string({ context: "client", access: "public" }),
      PUBLIC_APPWRITE_PROJECT_ID: envField.string({ context: "client", access: "public" }),
      PUBLIC_APPWRITE_EMPRESAS: envField.string({ context: "client", access: "public" }),
      PUBLIC_APPWRITE_GUARDADOS: envField.string({ context: "client", access: "public" }),
      PUBLIC_APPWRITE_GUARDADOS_PUB: envField.string({ context: "client", access: "public" }),
      PUBLIC_APPWRITE_PUBLICACIONES: envField.string({ context: "client", access: "public" }),
      PUBLIC_APPWRITE_PUBLICACIONES_STOCK: envField.string({ context: "client", access: "public" }),
      PUBLIC_APPWRITE_PUBLICACIONES_PROPUESTA: envField.string({ context: "client", access: "public" }),
      PUBLIC_APPWRITE_RECOMENDACION: envField.string({ context: "client", access: "public" }),
      PUBLIC_APPWRITE_REVIEWS: envField.string({ context: "client", access: "public" }),
      // Secretas — solo servidor, nunca expuestas al browser
      APPWRITE_DATABASE_ID: envField.string({ context: "server", access: "secret" }),
      APPWRITE_CHATS_COLLECTION_ID: envField.string({ context: "server", access: "secret" }),
      APPWRITE_MESSAGES_COLLECTION_ID: envField.string({ context: "server", access: "secret" }),
      APPWRITE_API_KEY: envField.string({ context: "server", access: "secret" }),
      APPWRITE_ADMIN_API_KEY: envField.string({ context: "server", access: "secret" }),
    },
  },
});
