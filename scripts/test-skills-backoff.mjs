import test from "node:test";
import assert from "node:assert/strict";
import { retryDelay, retryGameRequest } from "../apps/web/lib/skills/game-backoff.ts";
import { pendingTickets, queueSkillRound } from "../apps/web/lib/skills/game-storage.ts";

test("a short throttle is retried once after Retry-After", async () => {
  const start = Date.now();
  let calls = 0;
  const result = await retryGameRequest("a:board", async () => {
    if (++calls === 1) throw {status:429, retryAfterSeconds:1};
    return 42;
  });
  assert.equal(result, 42);
  assert.equal(calls, 2);
  assert.ok(Date.now() - start >= 1000);
});

test("a long throttle protects the outbox without blocking other users and endpoints", async () => {
  let calls = 0;
  const send = async () => { calls++; throw {status:429, retryAfterSeconds:60}; };
  await assert.rejects(retryGameRequest("a:save", send), e => e.status === 429);
  await assert.rejects(retryGameRequest("a:save", send), /rate_limited/);
  assert.ok(retryDelay("a:save") > 59000);
  assert.equal(calls, 1);
  assert.equal(await retryGameRequest("a:practice", async () => 1), 1);
  assert.equal(await retryGameRequest("b:save", async () => 2), 2);
});

test("validation errors are never retried", async () => {
  let n = 0;
  await assert.rejects(retryGameRequest("bad", async () => {
    n++;
    throw {status:400};
  }), e => e.status === 400);
  assert.equal(n, 1);
});

test("a delayed start ticket survives queuing a fast round and switching accounts", async t => {
  const values = new Map([["endoora_active_user_id","a"]]);
  globalThis.window = {dispatchEvent() {}, localStorage: {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  }};
  t.after(() => { delete globalThis.window; pendingTickets.clear(); });
  const id = crypto.randomUUID();
  const {promise,resolve} = Promise.withResolvers();
  pendingTickets.set(id,promise);
  queueSkillRound({skill:"grammar",cefr:"A1",stage:1,score:780,accuracy:100,attempt:{id,steps:[[0,0],[0,0]]}});
  const key = [...values.keys()].find(k => k.includes("skills_outbox_"));
  values.set("endoora_active_user_id","b");
  resolve("signed");
  await promise;
  assert.ok(key.startsWith("endoora_u_a__"));
  assert.equal(JSON.parse(values.get(key)).ticket,"signed");
  assert.equal(values.size,2);
});
