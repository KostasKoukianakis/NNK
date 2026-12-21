"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { isSupabaseConfigured } from "@/lib/utils";
import { loginSchema } from "@/lib/validations/booking";
import { safeDestination } from "@/lib/auth/session";
import type { UserRole } from "@/types/database";
import { allowFormAttempt, verifyCaptcha } from "@/lib/security/form-guard";

export async function login(_state: { error: string } | null, form: FormData) {
  if (process.env.NNK_BACKEND === "strapi") redirect(process.env.STRAPI_ADMIN_URL || "/login");
  if (!isSupabaseConfigured()) return { error: "Η σύνδεση με τη δοκιμαστική βάση δεν έχει ρυθμιστεί ακόμη." };
  const parsed = loginSchema.safeParse({ email: form.get("email"), password: form.get("password") });
  if (!parsed.success) return { error: "Συμπληρώστε έγκυρο email και κωδικό τουλάχιστον 8 χαρακτήρων." };
  try {
    if (!await allowFormAttempt("login-ip", 30, 900) || !await allowFormAttempt("login-account", 8, 900, parsed.data.email.toLowerCase())) return { error: "Έγιναν πολλές προσπάθειες σύνδεσης. Δοκιμάστε ξανά σε 15 λεπτά." };
    if (!await verifyCaptcha(form.get("altcha"), "login")) return { error: "Ολοκληρώστε ξανά τον έλεγχο ασφαλείας." };
  } catch { return { error: "Ο έλεγχος ασφαλείας δεν είναι διαθέσιμος. Δοκιμάστε ξανά αργότερα." }; }
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error || !data.user) return { error: "Τα στοιχεία σύνδεσης δεν επαληθεύτηκαν." };
  const { data: identity } = await supabase.from("users").select("role").eq("id", data.user.id).single();
  if (!identity || !["patient", "doctor", "admin"].includes(identity.role)) {
    await supabase.auth.signOut();
    return { error: "Ο λογαριασμός δεν έχει ενεργό ρόλο. Επικοινωνήστε με τη γραμματεία." };
  }
  if (data.user.app_metadata.nnk_password_setup_required === true) redirect("/account/setup");
  redirect(safeDestination(String(form.get("next") || ""), identity.role as UserRole));
}

export async function logout() {
  if (isSupabaseConfigured()) await (await createClient()).auth.signOut();
  redirect("/login");
}
