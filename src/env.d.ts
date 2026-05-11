/// <reference path="../.astro/types.d.ts" />
/// <reference types="astro/client" />

declare namespace App {
  interface Locals {
    user?: import("./lib/appwrite.server").Usuario | null;
    session?: string;
    companyId?: string;
  }
}
