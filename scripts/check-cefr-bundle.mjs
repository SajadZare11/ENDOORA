// Run on the standalone image, which contains the actual browser assets.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";

const root = "/app/apps/web/.next/static/chunks";
const missing = new Set(["a1-005-action", "a2-001-ability", "b1-001-absolutely",
  "b2-001-abandon", "c1-001-abolish", "c2-001-abate"]);
let bytes = 0;
let compressed = 0;
for (const file of readdirSync(root, { recursive: true })) {
  if (!file.endsWith(".js")) continue;
  const data = readFileSync(join(root, file));
  assert.ok(!data.includes("A person, entity, or concept designated as"), "Placeholder definitions in " + file);
  const included = [...missing].filter(id => data.includes(id));
  if (!included.length) continue;
  bytes += data.length;
  compressed += gzipSync(data).length;
  included.forEach(id => missing.delete(id));
}
assert.deepEqual([...missing], [], "Starter words missing from the release");
console.log("PASS six starter levels in browser chunks", { bytes, gzipBytes: compressed });
