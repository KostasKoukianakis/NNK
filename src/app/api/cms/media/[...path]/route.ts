import { cmsOrigin, usingStrapi } from '@/lib/cms/client';
export async function GET(request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  if (!usingStrapi()) return new Response(null, { status: 404 });
  const { path } = await params;
  if (path[0] !== 'uploads' || path.length !== 2 || !/^[\w.-]+$/.test(path[1]) || path[1].includes('..')) return new Response(null, { status: 400 });
  const range = request.headers.get('range');
  if (range && !/^bytes=\d*-\d*$/.test(range)) return new Response(null, { status: 416 });
  try {
    const upstream = await fetch(`${cmsOrigin()}/${path.join('/')}`, { headers: range ? { Range: range } : {}, redirect: 'error', signal: AbortSignal.timeout(30000), cache: 'no-store' });
    if (![200,206].includes(upstream.status)) return new Response(null, { status: upstream.status === 404 ? 404 : 502 });
    const headers = new Headers({ 'Cache-Control': 'public, max-age=3600', 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'; sandbox" });
    for (const name of ['Content-Type','Content-Length','Content-Range','Accept-Ranges','ETag','Last-Modified']) {
      const value = upstream.headers.get(name); if (value) headers.set(name, value);
    }
    if (!/^(image|video|audio)\//.test(headers.get('content-type') || '')) headers.set('Content-Disposition', 'attachment');
    return new Response(upstream.body, { status: upstream.status, headers });
  } catch { return new Response(null, { status: 502 }); }
}
