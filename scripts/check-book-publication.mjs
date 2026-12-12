import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { catalogue } from "../apps/web/data/downloads/index.ts";
import { publicationEvidence } from "../apps/web/data/downloads/publications.ts";
import { BOOK_CONTENTS } from "../apps/web/data/bookContents/index.ts";
import { resolveMediaUrl } from "../apps/web/lib/media-cdn.ts";

// Run with Node 24. Optional --image inspects a local release image without
// networking. Optional --csv writes one row per title for the launch review.
const args = process.argv.slice(2);
function option(name) {
  const index = args.indexOf(name);
  if (index < 0) return null;
  if (!args[index + 1] || args[index + 1].startsWith("--")) throw new Error("Missing value for " + name);
  return args[index + 1];
}
const image = option("--image");
const csv = option("--csv");
const webRoot = fileURLToPath(new URL("../apps/web/public/", import.meta.url));
const checkoutFiles = new Map();
function walk(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const filename = path.join(directory, entry.name);
    if (entry.isDirectory()) walk(filename);
    else if (entry.isFile()) checkoutFiles.set("/" + path.relative(webRoot, filename).split(path.sep).join("/"), statSync(filename).size);
  }
}
walk(webRoot);
let releaseFiles = checkoutFiles;
if (image) {
  const list = `
    const fs = require('node:fs');
    const root = '/app/apps/web/public';
    const files = fs.readdirSync(root, {recursive:true, withFileTypes:true})
      .filter(e => e.isFile()).map(e => {
        const file = e.parentPath + '/' + e.name;
        return [file.slice(root.length), fs.statSync(file).size];
      });
    process.stdout.write(JSON.stringify(files));
  `;
  releaseFiles = new Map(JSON.parse(execFileSync("docker", ["run", "--rm", "--pull=never", "--network", "none",
    "--entrypoint", "node", image, "-e", list], { encoding: "utf8", maxBuffer: 32 * 1024 * 1024 })));
}
const idSet = new Set(catalogue.map(item => item.id));
const problems = Object.keys(publicationEvidence).filter(id => !idSet.has(id)).map(id => "Unknown publication ID " + id);
const rows = [];
const distinctAssets = new Set();
let published = 0, primaryPresent = 0, readerInCheckout = 0, readerInRelease = 0, withAudio = 0, audioComplete = 0;
for (const item of catalogue) {
  const builtIn = BOOK_CONTENTS[item.id];
  const assets = [item.downloadUrl, item.mirrorUrl, item.previewUrl, builtIn?.pdfUrl, builtIn?.audioCompanionUrl,
    ...(item.subFiles ?? []).flatMap(file => [file.downloadUrl, file.mirrorUrl])].filter(Boolean);
  const keys = [...new Set(assets.map(resolveMediaUrl))];
  const present = url => {
    if (!url?.startsWith("/") || url.startsWith("//")) return false;
    return (releaseFiles.get(decodeURIComponent(url.split(/[?#]/)[0])) ?? 0) > 0;
  };
  keys.forEach(url => distinctAssets.add(url));
  const missing = keys.filter(url => !present(url));
  const audio = [...new Set([
    ...keys.filter(url => /\.(mp3|wav|ogg|m4a|aac|flac)(?:[?#]|$)/i.test(url)),
    ...(item.subFiles ?? []).filter(sub => sub.format === "audio").map(sub => resolveMediaUrl(sub.downloadUrl)),
    ...(item.format === "audio" ? [resolveMediaUrl(item.downloadUrl)] : []),
  ])];
  const primary = resolveMediaUrl(item.downloadUrl);
  const reader = "/book-data/" + item.id + ".json";
  const approved = Object.hasOwn(publicationEvidence, item.id) && Boolean(publicationEvidence[item.id]?.trim());
  if (approved) {
    published++;
    if (!present(primary) || missing.length) problems.push(item.id + " requires verification of " + missing.join(", "));
  }
  if (present(primary)) primaryPresent++;
  if (checkoutFiles.get(reader)) readerInCheckout++;
  if (releaseFiles.get(reader)) readerInRelease++;
  if (audio.length) withAudio++;
  if (audio.length && audio.every(present)) audioComplete++;
  rows.push([item.id, item.titleEn, item.category, publicationEvidence[item.id] || "No evidence recorded",
    primary, present(primary), audio.join(" | "), audio.filter(url => !present(url)).join(" | "),
    Boolean(checkoutFiles.get(reader)), Boolean(releaseFiles.get(reader)), Boolean(builtIn?.chapters?.length),
    keys.join(" | "), missing.join(" | "), approved && !missing.length && present(primary) ? "Eligible" : "Held"]);
}
if (csv) {
  const headers = ["ID","Title","Category","Publication evidence","Primary URL","Primary file present","Audio URLs",
    "Audio missing from package","Reader JSON in checkout","Reader JSON in checked package","Built-in chapters",
    "All advertised asset URLs","Unverified asset URLs","Release status"];
  const cell = value => '"' + String(value).replace(/"/g, '""') + '"';
  mkdirSync(path.dirname(path.resolve(csv)), { recursive: true });
  writeFileSync(csv, "\uFEFF" + [headers, ...rows].map(row => row.map(cell).join(",")).join("\r\n") + "\r\n");
}
console.log(JSON.stringify({source: image || "checkout", titles: rows.length, distinctAssets: distinctAssets.size,
  publicationRecords: published, primaryFilesPresent: primaryPresent, readerInCheckout, readerInCheckedPackage: readerInRelease,
  titlesWithAudioLinks: withAudio, titlesWithAllAudioPresent: audioComplete}, null, 2));
if (problems.length) { console.error(problems.join("\n")); process.exitCode = 1; }
