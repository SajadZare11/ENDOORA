import fs from "node:fs";
import path from "node:path";
import type { VocabTopicAudioManifest } from "@/data/vocabulary/types";

type VocabAudioManifestMap = Record<string, VocabTopicAudioManifest>;

// Keep both paths literal at the filesystem calls so Next traces only these
// optional manifests. The standalone app and repo-root tools use different cwd.
const appFile = path.join(process.cwd(), "public/audio/skills/vocabulary/manifest.json");
const repoFile = path.join(process.cwd(), "apps/web/public/audio/skills/vocabulary/manifest.json");
let cache: { file: string; mtime: number; data: VocabAudioManifestMap } | undefined;

export function loadVocabAudioManifest(): VocabAudioManifestMap {
  try {
    const local = fs.statSync(appFile, { throwIfNoEntry: false });
    const stat = local ?? fs.statSync(repoFile, { throwIfNoEntry: false });
    if (!stat?.isFile()) return {};
    const file = local ? appFile : repoFile;
    if (cache?.file === file && cache.mtime === stat.mtimeMs) return cache.data;
    const raw = local ? fs.readFileSync(appFile, "utf8") : fs.readFileSync(repoFile, "utf8");
    const data = JSON.parse(raw);
    if (!data || typeof data !== "object" || Array.isArray(data)) return {};
    cache = { file, mtime: stat.mtimeMs, data };
    return data;
  } catch {
    return {};
  }
}

export function getVocabTopicAudio(
  topicId: string
): VocabTopicAudioManifest | null {
  const manifest = loadVocabAudioManifest();
  return manifest[topicId] ?? null;
}
