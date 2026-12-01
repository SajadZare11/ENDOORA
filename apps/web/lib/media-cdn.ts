/**
 * Domestic S3 / CDN URL Resolver (Net Melli Compliant)
 * Resolves static audio, books, downloadable archives, and Edge AI model paths
 * via configured domestic S3 / ArvanCloud / Parspack CDN (`NEXT_PUBLIC_MEDIA_CDN_URL`)
 * or same-origin relative routes without touching blocked foreign hosts.
 */

const GITHUB_RELEASE_RE =
  /^https:\/\/github\.com\/[^/]+\/[^/]+\/releases\/download\/([^/]+)\/(.+)$/i;
const LEGACY_DL_RE = /^https:\/\/dl\.endoora\.ir\/(.+)$/i;
const GITHUB_PAGES_VISION3_RE =
  /^https:\/\/sajadzare11\.github\.io\/vision3-listening\/audio\/(.+)$/i;

export function getMediaCdnBase(): string {
  return (process.env.NEXT_PUBLIC_MEDIA_CDN_URL || "").trim().replace(/\/+$/, "");
}

const VISION3_TRACK_MAP: Record<string, string> = {
  "dey1398.mp3": "dey-1398.mp3",
  "dey1399.mp3": "dey-1399.mp3",
  "dey1400.mp3": "dey-1400.mp3",
  "dey1401.mp3": "dey-1401.mp3",
  "dey1402.mp3": "dey-1402.mp3",
  "dey1403.mp3": "dey-1403.mp3",
  "khordad1398.mp3": "khordad-1398.mp3",
  "khordad1399.mp3": "khordad-1399.mp3",
  "khordad1400.mp3": "khordad-1400.mp3",
  "khordad1401.mp3": "khordad-1401.mp3",
  "khordad1402.mp3": "khordad-1402.mp3",
  "khordad1403.mp3": "khordad-1403.mp3",
  "shahrivar1398.mp3": "shahrivar-1398.mp3",
  "shahrivar1399.mp3": "shahrivar-1399.mp3",
  "shahrivar1400.mp3": "shahrivar-1400.mp3",
  "shahrivar1401.m4a": "shahrivar-1401.m4a",
  "shahrivar1402.mp3": "shahrivar-1402.mp3",
  "shahrivar1403.mp3": "shahrivar-1403.mp3",
};

export function resolveMediaUrl(rawUrl?: string | null): string {
  if (!rawUrl) return "";
  const trimmed = rawUrl.trim();
  if (!trimmed) return "";

  const cdnBase = getMediaCdnBase();

  const visionMatch = trimmed.match(GITHUB_PAGES_VISION3_RE);
  if (visionMatch) {
    const file = visionMatch[1].split("?")[0];
    const mapped = VISION3_TRACK_MAP[file.toLowerCase()] || file.toLowerCase();
    const localPath = `/audio/highschool/grade12/${mapped}`;
    return cdnBase ? `${cdnBase}${localPath}` : localPath;
  }

  const ghReleaseMatch = trimmed.match(GITHUB_RELEASE_RE);
  if (ghReleaseMatch) {
    const [, tag, asset] = ghReleaseMatch;
    const relPath = `/downloads/releases/${tag}/${asset}`;
    return cdnBase ? `${cdnBase}${relPath}` : relPath;
  }

  const dlMatch = trimmed.match(LEGACY_DL_RE);
  if (dlMatch) {
    const relPath = `/downloads/${dlMatch[1].replace(/^\/+/, "")}`;
    return cdnBase ? `${cdnBase}${relPath}` : relPath;
  }

  if (trimmed.startsWith("/scratch/exams/")) {
    const relPath = trimmed.replace(/^\/scratch/, "");
    return cdnBase ? `${cdnBase}${relPath}` : relPath;
  }

  if (trimmed.startsWith("/")) {
    return cdnBase ? `${cdnBase}${trimmed}` : trimmed;
  }

  return trimmed;
}
