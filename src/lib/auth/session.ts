import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { isSupabaseConfigured } from "@/lib/utils";
import type { UserRole } from "@/types/database";
import { defaultHomeForRole } from "./roles";
import { usingStrapi } from "@/lib/cms/client";

export const getAccount = cache(async () => {
  if (usingStrapi()) return null;
  if (!isSupabaseConfigured()) return null;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const [{ data: identity }, { data: profile }] = await Promise.all([
    supabase.from("users").select("role").eq("id", user.id).single(),
    supabase.from("profiles").select("full_name").eq("id", user.id).single(),
  ]);
  if (!identity || !["patient", "doctor", "admin"].includes(identity.role)) return null;
  return { id: user.id, email: user.email ?? "", role: identity.role as UserRole, name: profile?.full_name || user.email || "Λογαριασμός", needsPasswordSetup: user.app_metadata.nnk_password_setup_required === true };
});

export async function requireAccount(roles: readonly UserRole[] = ["patient", "doctor", "admin"], options: { allowSetup?: boolean } = {}) {
  if (usingStrapi()) redirect(process.env.STRAPI_ADMIN_URL || "/login");
  const account = await getAccount();
  if (!account) redirect("/login");
  if (!roles.includes(account.role)) redirect(defaultHomeForRole(account.role));
  if (account.needsPasswordSetup && !options.allowSetup) redirect("/account/setup");
  return account;
}

export function safeDestination(value: string | null | undefined, role: UserRole) {
  if (value && /^\/(?!\/)/.test(value) && !/[\\\r\n]/.test(value)) {
    const path = value.split(/[?#]/)[0];
    if (path === "/account/security") return value;
    if (role === "patient" && (path === "/portal" || path.startsWith("/portal/"))) return value;
    if (role !== "patient" && (path === "/admin" || path.startsWith("/admin/"))) return value;
  }
  return defaultHomeForRole(role);
}
