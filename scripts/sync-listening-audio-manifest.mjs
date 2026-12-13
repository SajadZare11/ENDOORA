/**
 * Syncs exact generated MP3 URLs, durations, sentence timestamps,
 * and speaker-label-free speechSynthesisText into apps/web/data/listening/*.ts
 */
import fs from "node:fs";
import path from "node:path";

const rootDir = path.resolve(import.meta.dirname, "..");
const dataDir = path.join(rootDir, "apps", "web", "data", "listening");
const manifestPath = path.join(rootDir, "apps", "web", "public", "audio", "skills", "listening", "manifest.json");

const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
const files = [
  "a1-lessons.ts",
  "a2-lessons.ts",
  "b1-lessons.ts",
  "b2-lessons.ts",
  "c1-lessons.ts",
  "c2-lessons.ts",
];

function stripSpeakerLabels(text) {
  // Remove leading or mid-string speaker labels like "Barista: " or "Manager (Diana): " or "Physicist (Prof. Chen): "
  return text
    .replace(/(^|[.!?]\s+)(?:[A-Z][a-zA-Z0-9.'-]+(?:\s+[A-Z(][a-zA-Z0-9.'()-]*){0,4}):\s+/g, "$1")
    .trim();
}

for (const file of files) {
  const filePath = path.join(dataDir, file);
  let content = fs.readFileSync(filePath, "utf8");

  // Split by lesson blocks using id: "..."
  const lessonIds = [...content.matchAll(/id:\s*"([a-z][0-9]-[a-z]+-[0-9]{3})"/g)].map((m) => ({
    id: m[1],
    index: m.index,
  }));

  if (lessonIds.length === 0) {
    console.warn(`No lessons found in ${file}`);
    continue;
  }

  // Process from last to first so string indices stay valid
  for (let i = lessonIds.length - 1; i >= 0; i--) {
    const { id, index } = lessonIds[i];
    const endIdx = i + 1 < lessonIds.length ? lessonIds[i + 1].index : content.length;
    const entry = manifest[id];
    if (!entry) {
      console.warn(`Missing manifest entry for ${id}`);
      continue;
    }

    let block = content.slice(index, endIdx);

    // 1. Update primaryAudioUrl
    block = block.replace(
      /primaryAudioUrl:\s*"[^"]+"/,
      `primaryAudioUrl: "${entry.primaryAudioUrl}"`
    );

    // 2. Update all 3 durationSeconds occurrences in the lesson block
    block = block.replace(
      /durationSeconds:\s*\d+(?:\.\d+)?/g,
      `durationSeconds: ${entry.durationSeconds}`
    );

    // 3. Strip speaker labels from speechSynthesisText
    block = block.replace(
      /(speechSynthesisText:\s*\n?\s*)"((?:[^"\\]|\\.)*)"/,
      (_match, prefix, strVal) => {
        const cleaned = stripSpeakerLabels(strVal);
        return `${prefix}"${cleaned}"`;
      }
    );

    // 4. Update each transcript sentence's startSeconds & endSeconds by its unique sentence id
    for (const sent of entry.sentences) {
      const escapedId = sent.id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const sentRegex = new RegExp(
        `(id:\\s*"${escapedId}"[\\s\\S]*?startSeconds:\\s*)\\d+(?:\\.\\d+)?(,\\s*endSeconds:\\s*)\\d+(?:\\.\\d+)?`,
        "m"
      );
      if (sentRegex.test(block)) {
        block = block.replace(sentRegex, `$1${sent.startSeconds}$2${sent.endSeconds}`);
      } else {
        console.warn(`Could not match sentence timing for ${id} / ${sent.id}`);
      }
    }

    content = content.slice(0, index) + block + content.slice(endIdx);
  }

  fs.writeFileSync(filePath, content, "utf8");
  console.log(`Synced ${file} (${lessonIds.length} lessons)`);
}

console.log("All lesson data files synced with native MP3 manifest!");
