export async function readJsonBody(request: Request, limit = 48_000): Promise<unknown> {
  if (!request.headers.get("content-type")?.includes("application/json")) throw new Error("content_type");
  const reader = request.body?.getReader();
  if (!reader) throw new Error("body");
  let bytes = 0;
  let text = "";
  const decoder = new TextDecoder();
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    if (bytes > limit) { await reader.cancel(); throw new Error("body_limit"); }
    text += decoder.decode(value, { stream: true });
  }
  return JSON.parse(text + decoder.decode());
}
