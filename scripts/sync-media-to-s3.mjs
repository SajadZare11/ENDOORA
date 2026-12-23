#!/usr/bin/env node
/**
 * Endoora Domestic S3 / Object Storage Media Sync Tool (Zero External Dependencies)
 * =================================================================================
 * Uploads videos, audio, and book assets to S3-compatible domestic object storage
 * (ArvanCloud Object Storage, Parspack S3, or self-hosted MinIO) using AWS SigV4.
 *
 * Usage:
 *   ENDOORA_S3_ENDPOINT=https://s3.ir-thr-at1.arvanstorage.ir \
 *   ENDOORA_S3_BUCKET=endoora-media \
 *   ENDOORA_S3_ACCESS_KEY=... \
 *   ENDOORA_S3_SECRET_KEY=... \
 *   node scripts/sync-media-to-s3.mjs --source "./apps/web/public/audio" --prefix "audio" --dry-run
 */

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const MIME_BY_EXT = {
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".ogg": "audio/ogg",
  ".m4a": "audio/mp4",
  ".pdf": "application/pdf",
  ".epub": "application/epub+zip",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".json": "application/json",
};

function parseArgs(argv) {
  const opts = { source: "", prefix: "", dryRun: false, acl: "public-read" };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--source" && argv[i + 1]) opts.source = argv[++i];
    else if (arg === "--prefix" && argv[i + 1]) opts.prefix = argv[++i].replace(/^\/+|\/+$/g, "");
    else if (arg === "--acl" && argv[i + 1]) opts.acl = argv[++i];
    else if (arg === "--dry-run") opts.dryRun = true;
    else if (arg === "--help" || arg === "-h") {
      console.log("Usage: node scripts/sync-media-to-s3.mjs --source <dir> [--prefix <key-prefix>] [--acl public-read] [--dry-run]");
      process.exit(0);
    }
  }
  return opts;
}

function sha256Hex(buf) {
  return crypto.createHash("sha256").update(buf).digest("hex");
}

function hmac(key, data) {
  return crypto.createHmac("sha256", key).update(data, "utf8").digest();
}

export function buildSigV4Headers({
  method,
  endpointUrl,
  bucket,
  key,
  region,
  accessKey,
  secretKey,
  payloadHash,
  contentType,
  cacheControl,
  acl,
  now = new Date(),
}) {
  const url = new URL(endpointUrl);
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const dateStamp = amzDate.slice(0, 8);
  const encodedKey = key.split("/").map((seg) => encodeURIComponent(seg)).join("/");
  const canonicalUri = `/${encodeURIComponent(bucket)}/${encodedKey}`;

  const headers = {
    host: url.host,
    "x-amz-content-sha256": payloadHash,
    "x-amz-date": amzDate,
  };
  if (contentType) headers["content-type"] = contentType;
  if (cacheControl) headers["cache-control"] = cacheControl;
  if (acl) headers["x-amz-acl"] = acl;

  const sortedKeys = Object.keys(headers).sort();
  const canonicalHeaders = sortedKeys.map((k) => `${k}:${headers[k]}\n`).join("");
  const signedHeaders = sortedKeys.join(";");
  const canonicalRequest = [
    method,
    canonicalUri,
    "",
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join("\n");

  const scope = `${dateStamp}/${region}/s3/aws4_request`;
  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    scope,
    sha256Hex(Buffer.from(canonicalRequest, "utf8")),
  ].join("\n");

  const kDate = hmac(`AWS4${secretKey}`, dateStamp);
  const kRegion = hmac(kDate, region);
  const kService = hmac(kRegion, "s3");
  const kSigning = hmac(kService, "aws4_request");
  const signature = crypto.createHmac("sha256", kSigning).update(stringToSign, "utf8").digest("hex");

  return {
    requestUrl: `${url.origin}${canonicalUri}`,
    headers: {
      ...headers,
      Authorization: `AWS4-HMAC-SHA256 Credential=${accessKey}/${scope}, SignedHeaders=${signedHeaders}, Signature=${signature}`,
    },
  };
}

function walkFiles(dir) {
  const files = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...walkFiles(full));
    else if (entry.isFile()) files.push(full);
  }
  return files;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (!opts.source) {
    console.error("Missing required --source <dir> argument.");
    process.exit(1);
  }
  const sourceDir = path.resolve(opts.source);
  if (!fs.existsSync(sourceDir)) {
    console.error(`Source directory not found: ${sourceDir}`);
    process.exit(1);
  }

  const endpoint = (process.env.ENDOORA_S3_ENDPOINT || "").trim().replace(/\/+$/, "");
  const bucket = (process.env.ENDOORA_S3_BUCKET || "").trim();
  const region = (process.env.ENDOORA_S3_REGION || "ir-thr-at1").trim();
  const accessKey = (process.env.ENDOORA_S3_ACCESS_KEY || process.env.AWS_ACCESS_KEY_ID || "").trim();
  const secretKey = (process.env.ENDOORA_S3_SECRET_KEY || process.env.AWS_SECRET_ACCESS_KEY || "").trim();

  if (!opts.dryRun && (!endpoint || !bucket || !accessKey || !secretKey)) {
    console.error("Set ENDOORA_S3_ENDPOINT, ENDOORA_S3_BUCKET, ENDOORA_S3_ACCESS_KEY, and ENDOORA_S3_SECRET_KEY.");
    process.exit(1);
  }

  const files = walkFiles(sourceDir);
  console.log(`Found ${files.length} file(s) in ${sourceDir}${opts.dryRun ? " [DRY RUN]" : ""}.`);

  let uploaded = 0;
  for (const fullPath of files) {
    const rel = path.relative(sourceDir, fullPath).split(path.sep).join("/");
    const key = opts.prefix ? `${opts.prefix}/${rel}` : rel;
    const ext = path.extname(fullPath).toLowerCase();
    const contentType = MIME_BY_EXT[ext] || "application/octet-stream";

    if (opts.dryRun) {
      console.log(`  [DRY RUN] PUT s3://${bucket || "<bucket>"}/${key} (${contentType})`);
      uploaded++;
      continue;
    }

    const body = fs.readFileSync(fullPath);
    const { requestUrl, headers } = buildSigV4Headers({
      method: "PUT",
      endpointUrl: endpoint,
      bucket,
      key,
      region,
      accessKey,
      secretKey,
      payloadHash: sha256Hex(body),
      contentType,
      cacheControl: "public, max-age=31536000, immutable",
      acl: opts.acl,
    });

    const response = await fetch(requestUrl, {
      method: "PUT",
      headers,
      body,
    });
    if (!response.ok) {
      const errText = await response.text().catch(() => "");
      throw new Error(`Upload failed (${response.status}) for ${key}: ${errText.slice(0, 300)}`);
    }
    uploaded++;
    console.log(`  [UPLOADED] ${key} (${body.length} bytes)`);
  }

  console.log(`Done: ${uploaded}/${files.length} asset(s) processed.`);
}

const isDirectRun =
  Boolean(process.argv[1]) &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isDirectRun) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
