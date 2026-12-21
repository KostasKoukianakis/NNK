import "server-only";
import { createClient } from "@supabase/supabase-js";
import { getSupabaseSchema, getSupabaseUrl } from "@/lib/utils";

export function createPrivilegedClient() {
  if (process.env.NNK_BACKEND === "strapi") throw new Error("Legacy backend is disabled");
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key || !getSupabaseUrl()) throw new Error("Account service unavailable");
  return createClient(getSupabaseUrl(), key, {
    db: { schema: getSupabaseSchema() },
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

export function getSiteOrigin() {
  const value = process.env.NNK_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3100");
  const url = new URL(value);
  if (url.protocol !== "https:" && !(url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname))) throw new Error("Invalid site origin");
  return url.origin;
}
