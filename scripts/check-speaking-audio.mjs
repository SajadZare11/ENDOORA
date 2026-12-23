import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { pathToFileURL } from "node:url";

const rootDir = process.cwd();
const webDir = path.join(rootDir, "apps", "web");
const speakingDataDir = path.join(webDir, "data", "speaking");
const audioDir = path.join(webDir, "public", "audio", "skills", "speaking");
const manifestPath = path.join(audioDir, "manifest.json");

const ACCENTS = ["en-US", "en-GB"];
const TRACKS = ["listening", "shadowing", "vocabulary", "questions"];

async function main() {
  const a1a2 = await import(pathToFileURL(path.join(speakingDataDir, "levels-a1-a2.ts")).href);
  const b1b2 = await import(pathToFileURL(path.join(speakingDataDir, "levels-b1-b2.ts")).href);
  const c1c2 = await import(pathToFileURL(path.join(speakingDataDir, "levels-c1-c2.ts")).href);
  const sessions = [...a1a2.A1_A2_SESSIONS, ...b1b2.B1_B2_SESSIONS, ...c1c2.C1_C2_SESSIONS];

  if (!fs.existsSync(manifestPath)) {
    console.error(`FAIL: Missing manifest at ${manifestPath}`);
    process.exit(1);
  }

  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  const errors = [];
  const expectedFiles = new Set(["manifest.json"]);
  const ids = new Set(sessions.map(session => session.id));
  if (!sessions.length || ids.size !== sessions.length) errors.push("Empty or duplicated speaking catalogue");
  for (const id of Object.keys(manifest)) {
    if (!ids.has(id)) errors.push(`Unknown speaking session: ${id}`);
  }
  let totalMp3Bytes = 0;
  let totalTracks = 0;
  let totalSegments = 0;

  for (const session of sessions) {
    const entry = manifest[session.id];
    if (!entry) {
      errors.push(`Missing manifest entry for ${session.id}`);
      continue;
    }

    const expectedCounts = {
      listening: session.listening.script.length,
      shadowing: session.shadowing.sentences.length,
      vocabulary: session.vocabulary.items.length,
      questions: session.firstSpeaking.questions.length,
    };

    for (const accent of ACCENTS) {
      const accEntry = entry.accents?.[accent];
      if (!accEntry) {
        errors.push(`Missing accent ${accent} for ${session.id}`);
        continue;
      }
      if (accEntry.engine !== "kokoro-82m") {
        errors.push(`Invalid engine "${accEntry.engine}" for ${session.id} (${accent})`);
      }

      for (const trackKey of TRACKS) {
        const track = accEntry[trackKey];
        if (!track) {
          errors.push(`Missing track "${trackKey}" for ${session.id} (${accent})`);
          continue;
        }
        const name = `${session.id}.${accent === "en-US" ? "us" : "uk"}.${trackKey}.mp3`;
        if (!/^[a-z0-9-]+$/.test(session.id) || track.url !== `/audio/skills/speaking/${name}`) {
          errors.push(`Unexpected speaking track URL for ${name}`);
          continue;
        }
        expectedFiles.add(name);
        const filePath = path.join(audioDir, name);
        if (!fs.existsSync(filePath)) {
          errors.push(`Missing MP3 file: ${filePath}`);
          continue;
        }
        const size = fs.statSync(filePath).size;
        if (size < 2048) {
          errors.push(`MP3 file too small (${size} bytes): ${filePath}`);
          continue;
        }
        totalMp3Bytes += size;
        totalTracks += 1;

        const expectedLen = expectedCounts[trackKey];
        if (!Array.isArray(track.segments) || track.segments.length !== expectedLen) {
          errors.push(
            `Segment count mismatch for ${session.id} (${accent}/${trackKey}): got ${track.segments?.length ?? 0}, expected ${expectedLen}`
          );
          continue;
        }

        let prevEnd = 0;
        for (let i = 0; i < track.segments.length; i++) {
          const seg = track.segments[i];
          if (!Number.isFinite(seg.startSeconds) || !Number.isFinite(seg.endSeconds) ||
              seg.startSeconds < 0 || seg.startSeconds < prevEnd - 0.01 || seg.endSeconds <= seg.startSeconds) {
            errors.push(
              `Invalid timestamps at ${session.id} (${accent}/${trackKey}[${i}]): ${seg.startSeconds}..${seg.endSeconds}`
            );
          }
          prevEnd = seg.endSeconds;
          totalSegments += 1;
        }
      }
    }
  }

  if (process.argv.includes("--filtered")) {
    for (const file of fs.readdirSync(audioDir, { withFileTypes: true })) {
      if (!file.isFile() || !expectedFiles.has(file.name)) errors.push(`Unexpected release file: ${file.name}`);
    }
  }

  if (errors.length > 0) {
    console.error(`FAIL: ${errors.length} speaking audio errors found:`);
    for (const e of errors.slice(0, 30)) {
      console.error(`  - ${e}`);
    }
    process.exit(1);
  }

  const totalMB = (totalMp3Bytes / (1024 * 1024)).toFixed(2);
  console.log(
    `PASS: Verified ${sessions.length} speaking sessions | ${totalTracks} Kokoro-82M MP3 tracks | ${totalSegments} timestamped segments | ${totalMB} MB total.`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
