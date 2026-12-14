// jeep-sqlite di web butuh sql-wasm.wasm dari sql.js 1.11.0 persis.
// File itu disalin dari node_modules saat build, bukan disimpan di repo.
import { copyFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const source = join(root, "node_modules", "sql.js", "dist", "sql-wasm.wasm");
const targetDir = join(root, "public", "assets");
mkdirSync(targetDir, { recursive: true });
copyFileSync(source, join(targetDir, "sql-wasm.wasm"));
console.log("sql-wasm.wasm disalin ke public/assets");
