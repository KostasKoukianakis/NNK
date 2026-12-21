import { getCmsContent, usingStrapi } from '@/lib/cms/client';
export async function GET(request: Request) {
  if (!usingStrapi()) return new Response(null, { status: 404 });
  const path = new URL(request.url).searchParams.get('path') || '/';
  if (path.length > 300 || !path.startsWith('/') || path.startsWith('//')) return new Response(null, { status: 400 });
  try { return Response.json(await getCmsContent(path), { headers: { 'Cache-Control': 'no-store' } }); }
  catch { return Response.json({ error: 'CMS unavailable' }, { status: 503 }); }
}
