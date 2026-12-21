import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { getSiteOrigin } from "@/lib/auth/privileged";

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token_hash");
  const type = request.nextUrl.searchParams.get("type");
  const origin = getSiteOrigin();
  const failure = () => NextResponse.redirect(new URL("/login?activation=expired", origin), { headers: { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" } });
  if (!token || token.length > 256 || type !== "recovery") return failure();
  const { data, error } = await (await createClient()).auth.verifyOtp({ token_hash: token, type: "recovery" });
  if (error || !data.user) return failure();
  return NextResponse.redirect(new URL(data.user.app_metadata.nnk_password_setup_required ? "/account/setup" : "/account/security", origin), { headers: { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" } });
}
