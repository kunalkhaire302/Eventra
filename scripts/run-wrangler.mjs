import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const xdgDir = path.resolve(process.cwd(), ".wrangler", "xdg");
fs.mkdirSync(xdgDir, { recursive: true });

const env = {
  ...process.env,
  XDG_CONFIG_HOME: process.env.XDG_CONFIG_HOME || xdgDir,
  WRANGLER_HIDE_BANNER: "true",
};

const args = process.argv.slice(2);
const wranglerBin = path.resolve(process.cwd(), "node_modules", "wrangler", "bin", "wrangler.js");

const result = spawnSync(process.execPath, [wranglerBin, ...args], {
  stdio: "inherit",
  env,
});

process.exit(result.status ?? 1);
