// Exercise the actual production proxy and Django operation on disposable test accounts.
// The old development-only store wrote fixtures over the working data directory.
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const script = fileURLToPath(new URL("./check-candidate-roles.py", import.meta.url));
const interpreter = process.env.PYTHON || (process.platform === "win32" ? "python" : "python3");
const result = spawnSync(interpreter, ["-u", script, ...process.argv.slice(2)], { stdio: "inherit" });
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
