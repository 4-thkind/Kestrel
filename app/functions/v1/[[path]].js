/** Keep API calls on the Pages origin; the Python backend runs separately. */
export async function onRequest({ request, env }) {
  const failure = (status, code, message, retryable) => Response.json(
    { error: { code, message, retryable } },
    { status, headers: { "cache-control": "no-store" } },
  );
  let backend;
  try {
    backend = new URL(env.BACKEND_ORIGIN);
    if (backend.protocol !== "https:" || backend.pathname !== "/" || backend.username || backend.password || backend.search || backend.hash) throw new Error("Invalid backend origin");
  } catch {
    return failure(503, "BACKEND_NOT_CONFIGURED", "The API is not configured. Set BACKEND_ORIGIN in Cloudflare Pages.", false);
  }
  const target = new URL(request.url);
  target.protocol = backend.protocol;
  target.host = backend.host;
  try {
    const upstream = new Request(target, request);
    upstream.headers.delete("host");
    const response = await fetch(new Request(upstream, { redirect: "manual", signal: AbortSignal.timeout(25000) }));
    const headers = new Headers(response.headers);
    headers.set("cache-control", "no-store");
    return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
  } catch {
    return failure(502, "BACKEND_UNAVAILABLE", "The API is temporarily unavailable. Please try again.", true);
  }
}
