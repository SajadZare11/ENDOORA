import {
  cpSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync,
} from "node:fs";
import { dirname, join, relative } from "node:path";

const stat = path => lstatSync(path, { throwIfNoEntry: false });

function checkIdle(work) {
  // Next holds its own lock only after startup. Check its PID before copying
  // anything, so a second invocation cannot trigger a reload of the first one.
  const lock = join(work, ".next", "dev", "lock");
  if (!stat(lock)) return;
  const { pid } = JSON.parse(readFileSync(lock, "utf8"));
  if (!Number.isSafeInteger(pid) || pid <= 0) throw Error("Invalid IELTS dev lock");
  try {
    process.kill(pid, 0); // Probe process existence without sending a signal.
  } catch (error) {
    if (error.code === "ESRCH") return;
    throw error;
  }
  throw Error("Stop the active IELTS development server before refreshing routes.");
}

export function refreshRoutes(src, work) {
  checkIdle(work);
  const source = join(src, "app");
  const snapshot = join(work, "app");
  let retired;
  function checkEntry(path, original) {
    const entry = stat(path);
    if (!entry) return;
    if (entry.isSymbolicLink() || (entry.isFile() && entry.nlink > 1)) {
      throw Error("Unexpected link in the IELTS route snapshot");
    }
    const current = stat(original);
    if (!current || entry.isDirectory() !== current.isDirectory()) {
      // cpSync alone leaves deleted pages available to Next. Preserve any
      // obsolete snapshots outside the app and the TypeScript project.
      retired ??= mkdtempSync(join(dirname(work), "ielts-retired-"));
      const destination = join(retired, relative(work, path));
      mkdirSync(dirname(destination), { recursive: true });
      renameSync(path, destination);
    } else if (entry.isDirectory()) {
      for (const child of readdirSync(path)) checkEntry(join(path, child), join(original, child));
    }
  }
  checkEntry(snapshot, source);
  cpSync(source, snapshot, { recursive: true });
}
