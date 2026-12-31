import assert from "node:assert/strict";
import {
  existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { refreshRoutes } from "./ielts-dev-routes.mjs";

const base = mkdtempSync(join(tmpdir(), "ielts-routes-test-"));
const src = join(base, "source");
const work = join(base, "work");
const page = join("app", "exam", "page.tsx");
mkdirSync(join(src, "app", "exam"), {recursive: true});
mkdirSync(join(work, ".next", "dev"), {recursive: true});
writeFileSync(join(src, page), "before");
refreshRoutes(src, work);
assert.equal(readFileSync(join(work, page), "utf8"), "before");

writeFileSync(join(src, page), "after");
const lock = join(work, ".next", "dev", "lock");
writeFileSync(lock, JSON.stringify({pid: process.pid}));
assert.throws(() => refreshRoutes(src, work), /Stop the active/);
assert.equal(readFileSync(join(work, page), "utf8"), "before");
renameSync(lock, join(base, "old-lock"));
refreshRoutes(src, work);
assert.equal(readFileSync(join(work, page), "utf8"), "after");

renameSync(join(src, "app", "exam"), join(src, "app", "mock"));
refreshRoutes(src, work);
assert.equal(existsSync(join(work, page)), false);
assert.equal(readFileSync(join(work, "app", "mock", "page.tsx"), "utf8"), "after");
const retired = readdirSync(base).find(name => name.startsWith("ielts-retired-"));
assert.equal(readFileSync(join(base, retired, page), "utf8"), "after");
console.log("IELTS dev route refresh, active lock and retired routes passed.");
