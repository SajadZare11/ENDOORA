import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

const cwd = process.cwd();
const root = mkdtempSync(join(tmpdir(), "endoora-audio-fixture-"));
try {
  for (const [kind, getter] of [["speaking", "getSpeakingSessionAudio"], ["vocabulary", "getVocabTopicAudio"]]) {
    const source = new URL("../apps/web/lib/" + kind + "/audio-manifest.ts", import.meta.url);
    const workspace = join(root, "apps", "web");
    const filename = join(workspace, "public", "audio", "skills", kind, "manifest.json");
    mkdirSync(dirname(filename), { recursive: true });
    process.chdir(root);
    const fromRepo = (await import(source + "?repo"))[getter];
    assert.equal(fromRepo("fixture"), null);
    writeFileSync(filename, "{");
    assert.equal(fromRepo("fixture"), null);
    const write = (value, stamp) => {
      writeFileSync(filename, JSON.stringify({ fixture: { track: value } }));
      utimesSync(filename, stamp, stamp);
    };
    write("first.mp3", 1700000000);
    assert.deepEqual(fromRepo("fixture"), { track: "first.mp3" });
    assert.equal(fromRepo("other"), null);
    process.chdir(workspace);
    const fromApp = (await import(source + "?app"))[getter];
    assert.deepEqual(fromApp("fixture"), { track: "first.mp3" });
    write("replaced.mp3", 1700000005);
    assert.deepEqual(fromApp("fixture"), { track: "replaced.mp3" });
    rmSync(filename);
    assert.equal(fromApp("fixture"), null);
    console.log("PASS", kind, "manifest path, fallback, reload and removal");
  }
} finally {
  process.chdir(cwd);
  rmSync(root, { recursive: true, force: true });
}
