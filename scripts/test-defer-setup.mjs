import assert from "node:assert/strict";
import test from "node:test";
import { deferSetup } from "../apps/web/lib/defer-setup.ts";

test("discarded mounts cannot run stale setup or cleanup", async () => {
  const events = [];
  const first = deferSetup(() => {
    events.push("stale");
    return () => events.push("discard");
  });
  first();
  const second = deferSetup(() => {
    events.push("subscribe");
    return () => events.push("unsubscribe");
  });
  assert.deepEqual(events, []);
  await Promise.resolve();
  assert.deepEqual(events, ["subscribe"]);
  second();
  assert.deepEqual(events, ["subscribe", "unsubscribe"]);
});

test("setup without a cleanup callback can be disposed", async () => {
  let calls = 0;
  const cancel = deferSetup(() => { calls++; });
  await Promise.resolve();
  cancel();
  assert.equal(calls, 1);
});
