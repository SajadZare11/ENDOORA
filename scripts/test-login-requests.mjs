import assert from "node:assert/strict";
import test from "node:test";
import { endooraFetch, endooraWithCsrf } from "../apps/web/lib/endoora-api.ts";

test("login starts both independent requests and waits for both before posting", async t => {
  const csrf = Promise.withResolvers();
  const proof = Promise.withResolvers();
  const calls = [];
  t.mock.method(globalThis, "fetch", async (path, options) => {
    calls.push(path);
    if (path.endsWith("/csrf/")) return csrf.promise;
    if (path.endsWith("/pow-challenge/")) return proof.promise;
    assert.equal(options.headers.get("X-CSRFToken"), "fresh");
    assert.equal(options.credentials, "include");
    return Response.json({ id: "learner" });
  });
  const result = endooraFetch("/auth/login/", { method: "POST", json: {} });
  assert.deepEqual(calls, ["/backend/api/auth/csrf/", "/backend/api/security/pow-challenge/"]);
  csrf.resolve(Response.json({ csrf_token: "fresh" }));
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(calls.length, 2);
  proof.resolve(Response.json({ required: false }));
  assert.equal((await result).status, 200);
  assert.equal(calls[2], "/backend/api/auth/login/");
});

test("CSRF failure prevents login and explicit headers avoid extra requests", async t => {
  const calls = [];
  t.mock.method(globalThis, "fetch", async (path, options) => {
    calls.push(path);
    if (path.endsWith("/csrf/")) return Response.json({}, { status: 429 });
    if (path.endsWith("/pow-challenge/")) return Response.json({ required: false });
    assert.equal(options.headers.get("X-CSRFToken"), "token");
    assert.equal(options.headers.get("X-Endoora-PoW"), "proof");
    return Response.json({});
  });
  await assert.rejects(endooraFetch("/auth/login/", { method: "POST" }), { status: 429 });
  assert.equal(calls.length, 2);
  await endooraWithCsrf("/api/auth/login/", {
    method: "POST", headers: { "X-CSRFToken": "token", "X-Endoora-PoW": "proof" },
  });
  assert.deepEqual(calls.slice(2), ["/api/auth/login/"]);
});
