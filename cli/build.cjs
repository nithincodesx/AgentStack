"use strict";

const path = require("node:path");
const { spawnSync } = require("node:child_process");

const root = path.resolve(__dirname, "..");
const compiler = path.join(root, "node_modules", "typescript", "bin", "tsc");
const result = spawnSync(process.execPath, [compiler, "-p", path.join(__dirname, "tsconfig.json")], {
  cwd: root,
  stdio: "inherit",
});

if (result.error) {
  console.error(`Could not compile the checker library: ${result.error.message}`);
  process.exitCode = 1;
} else if (result.status !== 0) {
  process.exitCode = result.status ?? 1;
}
