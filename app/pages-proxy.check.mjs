import assert from "node:assert/strict";
import { onRequest } from "./functions/v1/[[path]].js";

const request = new Request("https://kestrel.pages.dev/v1/observations?test=1", {
  method: "POST", headers: { "content-type": "application/json", "x-demo-contributor": "citizen" },
  body: JSON.stringify({ eventId: "same-id" }),
});
const originalFetch = globalThis.fetch;
try {
  let forwarded;
  globalThis.fetch = async (req) => {
    forwarded = req;
    return new Response(JSON.stringify({ saved: true }), { status: 201 });
  };
  let response = await onRequest({ request: request.clone(), env: { BACKEND_ORIGIN: "https://kestrel-api.onrender.com/" } });
  assert.equal(response.status, 201);
  assert.equal(forwarded.url, "https://kestrel-api.onrender.com/v1/observations?test=1");
  assert.equal(forwarded.method, "POST");
  assert.equal(forwarded.headers.get("x-demo-contributor"), "citizen");
  assert.deepEqual(await forwarded.json(), { eventId: "same-id" });
  assert.equal(forwarded.redirect, "manual");
  assert.equal(response.headers.get("cache-control"), "no-store");
  for (const origin of [undefined, "http://localhost:8787", "https://example.com/path", "not-a-url"]) {
    response = await onRequest({ request, env: { BACKEND_ORIGIN: origin } });
    assert.equal(response.status, 503);
    assert.equal((await response.json()).error.code, "BACKEND_NOT_CONFIGURED");
  }
  globalThis.fetch = async () => { throw new Error("network down"); };
  response = await onRequest({ request, env: { BACKEND_ORIGIN: "https://api.example.com" } });
  assert.equal(response.status, 502);
  assert.equal((await response.json()).error.retryable, true);
} finally {
  globalThis.fetch = originalFetch;
}
console.log("Pages proxy: forwarding, body, identity, configuration, network failures passed");
