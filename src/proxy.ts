import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/utils/supabase/proxy";

export async function proxy(request: NextRequest) {
  if (process.env.NNK_BACKEND === "strapi") {
    const path = request.nextUrl.pathname;
    if (/^\/(admin|login|account|auth)(\/|$)/.test(path)) {
      const target = process.env.STRAPI_ADMIN_URL;
      return target ? NextResponse.redirect(target) : new NextResponse("CMS admin unavailable", { status: 503 });
    }
    if (/^\/api\/(appointments|results)(\/|$)/.test(path)) return NextResponse.json({ error: "Managed by the external patient provider" }, { status: 410 });
    const headers = new Headers(request.headers);
    headers.set("x-nnk-pathname", path);
    return NextResponse.next({ request: { headers } });
  }
  return updateSession(request);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
