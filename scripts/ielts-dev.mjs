// A dedicated workspace keeps this rehearsal's Next manifests, route types,
// generated tsconfig entries and webpack cache away from the main dev server.
import { copyFileSync, lstatSync, mkdirSync, realpathSync, symlinkSync } from "node:fs";
import { spawn } from "node:child_process";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { refreshRoutes } from "./ielts-dev-routes.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const src = join(root, "apps", "web");
const work = join(root, ".cache", "ielts-dev");
const port = Number(process.argv[2] ?? "3379");
if (!Number.isInteger(port) || port < 1024 || port > 65535) throw Error("Invalid local port");
mkdirSync(work, { recursive: true });
if (realpathSync(work) !== join(realpathSync(root), ".cache", "ielts-dev")) {
  throw Error("Unexpected IELTS dev directory");
}
// On Windows the Next route watcher can miss the initial scan under a junction.
// Keep a real app directory. Refresh this snapshot when starting the rehearsal.
refreshRoutes(src, work);
for (const name of ["components", "data", "lib", "public", "workers", "scripts"]) {
  const target = join(src, name);
  const link = join(work, name);
  if (!lstatSync(link, {throwIfNoEntry:false})) symlinkSync(target, link, "junction");
  if (realpathSync(link) !== realpathSync(target)) throw Error("Unexpected target for " + name);
}
for (const name of ["package.json", "tsconfig.json", "next.config.ts", "proxy.ts"]) {
  const target = join(work, name);
  if (lstatSync(target, {throwIfNoEntry:false})?.isSymbolicLink()) throw Error("Unexpected link for " + name);
  copyFileSync(join(src, name), target);
}
const require = createRequire(join(src, "package.json"));
const child = spawn(process.execPath, [require.resolve("next/dist/bin/next"), "dev", "--webpack",
  "-H", "127.0.0.1", "-p", String(port)], {
    cwd: work, stdio: "inherit", env: { ...process.env, ENDOORA_IELTS_REHEARSAL: "1" },
  });
child.on("exit", code => { process.exitCode = code ?? 1; });
