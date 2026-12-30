import assert from "node:assert/strict";
import test from "node:test";

const { isClerkConfigured, getApiBaseUrl, getServerAuthConfig } = await import("../lib/auth-config.js");
const { apiRequest } = await import("../lib/fastapi-client.js");

test("auth config defaults safely to unconfigured without secrets", () => {
  const prevPub = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
  const prevSec = process.env.CLERK_SECRET_KEY;
  const prevApi = process.env.NEXT_PUBLIC_API_BASE_URL;
  delete process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
  delete process.env.CLERK_SECRET_KEY;
  delete process.env.NEXT_PUBLIC_API_BASE_URL;
  try {
    assert.equal(isClerkConfigured(), false);
    assert.equal(getApiBaseUrl(), "http://127.0.0.1:8000");
    assert.equal(getServerAuthConfig().clerkConfigured, false);

    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY = "pk_test_placeholder";
    assert.equal(isClerkConfigured(), false);

    process.env.CLERK_SECRET_KEY = "sk_test_placeholder";
    process.env.NEXT_PUBLIC_API_BASE_URL = "http://127.0.0.1:9000/";
    assert.equal(isClerkConfigured(), true);
    assert.equal(getApiBaseUrl(), "http://127.0.0.1:9000");
  } finally {
    if (prevPub === undefined) delete process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
    else process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY = prevPub;
    if (prevSec === undefined) delete process.env.CLERK_SECRET_KEY;
    else process.env.CLERK_SECRET_KEY = prevSec;
    if (prevApi === undefined) delete process.env.NEXT_PUBLIC_API_BASE_URL;
    else process.env.NEXT_PUBLIC_API_BASE_URL = prevApi;
  }
});

test("fastapi client sends authorization and organization headers and surfaces API errors", async () => {
  const originalFetch = globalThis.fetch;
  let capturedUrl = "";
  let capturedInit = null;
  globalThis.fetch = async (url, init) => {
    capturedUrl = String(url);
    capturedInit = init;
    return new Response(JSON.stringify({ error: "Not authorized", code: "FORBIDDEN" }), {
      status: 403,
      headers: { "Content-Type": "application/json" },
    });
  };
  try {
    await assert.rejects(
      () => apiRequest("/api/v1/me", { token: "jwt-123", organizationId: "org_abc" }),
      /Not authorized/,
    );
    assert.equal(capturedUrl, "http://127.0.0.1:8000/api/v1/me");
    assert.equal(capturedInit.headers.Authorization, "Bearer jwt-123");
    assert.equal(capturedInit.headers["X-Organization-Id"], "org_abc");
  } finally {
    globalThis.fetch = originalFetch;
  }
});
