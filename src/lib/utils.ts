import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getSupabaseUrl() {
  return process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
}

export function getSupabasePublishableKey() {
  return (
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    ""
  );
}

export function isSupabaseConfigured() {
  return Boolean(getSupabaseUrl() && getSupabasePublishableKey());
}

export function getSupabaseSchema() {
  return process.env.NEXT_PUBLIC_SUPABASE_DB_SCHEMA || "public";
}

export function getResultsBucket() {
  return process.env.NNK_RESULTS_BUCKET || "test-results";
}

export function formatPhoneHref(phone: string) {
  return `tel:+30${phone.replace(/\s+/g, "")}`;
}
