import assert from "node:assert/strict";
import { mobileAppUrl } from "./mobileLink.ts";

assert.equal(mobileAppUrl("https://kestrel.pages.dev"), "https://kestrel.pages.dev/#/navigate");
assert.equal(mobileAppUrl("https://preview.kestrel.pages.dev", "https://kestrel.example/"), "https://kestrel.example/#/navigate");
assert.equal(mobileAppUrl("http://localhost:8787"), "http://localhost:8787/#/navigate");
assert.throws(() => mobileAppUrl("https://kestrel.pages.dev", "javascript:alert(1)"));
console.log("Mobile links: permanent origin, preview override, local development, invalid URL passed");
