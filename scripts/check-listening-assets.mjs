// Validate the filtered Docker build context before Next.js creates the release bundle.
import assert from "node:assert/strict";
import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const directory = "apps/web/public/audio/skills/listening";
const expected = [];
for (const level of ["A1", "A2", "B1", "B2", "C1", "C2"]) {
  const lessons = await import(`../apps/web/data/listening/${level.toLowerCase()}-lessons.ts`);
  const rows = lessons[`${level}_LESSONS`];
  assert.ok(rows?.length, `Missing listening lessons for ${level}`);
  for (const { id, audio } of rows) {
    assert.match(id, /^[abc][12]-[a-z]+-\d{3}$/);
    assert.equal(audio.primaryAudioUrl, `/audio/skills/listening/${id}.mp3`);
    const name = id + ".mp3";
    assert.ok(statSync(join(directory, name)).size > 1024, name);
    expected.push(name);
  }
}
const { WIRETAP_CURRICULUM } = await import("../apps/web/data/skills/games/wiretap-cipher-curriculum.ts");
for (const [level, stages] of Object.entries(WIRETAP_CURRICULUM)) {
  assert.equal(stages.length, 10);
  for (const stage of stages) {
    const name = level.toLowerCase() + "-" + String(stage.levelNumber).padStart(2, "0") + ".mp3";
    assert.equal(stage.audioUrl, "/audio/skills/listening/" + name);
    assert.ok(statSync(join(directory, name)).size > 1024, name);
    expected.push(name);
  }
}
assert.equal(new Set(expected).size, expected.length, "Repeated lesson audio");
if (process.argv.includes("--filtered")) {
  assert.deepEqual(readdirSync(directory).sort(), expected.sort(), "Unexpected files in release audio");
}
console.log(`Verified ${expected.length} listening tracks against lesson and game catalogues`);

const { CURATED_PRACTICE_UTTERANCES } = await import("../apps/web/lib/phonetics/arpabet-g2p.ts");
const references = Object.values(CURATED_PRACTICE_UTTERANCES).flat().map(({ audioUrl }) => {
  assert.match(audioUrl, /^\/audio\/reference\/[a-z0-9_]+\.mp3$/);
  assert.ok(statSync("apps/web/public" + audioUrl).size > 1024, audioUrl);
  return audioUrl.split("/").at(-1);
});
assert.ok(references.length, "Empty reference catalogue");
if (process.argv.includes("--filtered")) {
  assert.deepEqual(readdirSync("apps/web/public/audio/reference").sort(), [...new Set(references)].sort());
}
console.log("Verified pronunciation recordings for", references.length, "exercises");
