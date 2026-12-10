import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const xdgDir = path.resolve(process.cwd(), ".wrangler", "xdg");
fs.mkdirSync(xdgDir, { recursive: true });

let hasWritableAppDataAuth = false;
if (!process.env.XDG_CONFIG_HOME && process.env.APPDATA) {
  try {
    const appDataXdg = path.join(process.env.APPDATA, "xdg.config", ".wrangler");
    const authFile = path.join(appDataXdg, "config", "default.toml");
    if (fs.existsSync(authFile)) {
      fs.accessSync(path.join(appDataXdg, "logs"), fs.constants.W_OK);
      hasWritableAppDataAuth = true;
    }
  } catch {
    hasWritableAppDataAuth = false;
  }
}

const env = {
  ...process.env,
  ...(process.env.XDG_CONFIG_HOME
    ? { XDG_CONFIG_HOME: process.env.XDG_CONFIG_HOME }
    : hasWritableAppDataAuth
      ? {}
      : { XDG_CONFIG_HOME: xdgDir }),
  WRANGLER_HIDE_BANNER: "true",
};

const args = process.argv.slice(2);
const wranglerBin = path.resolve(process.cwd(), "node_modules", "wrangler", "bin", "wrangler.js");

const result = spawnSync(process.execPath, [wranglerBin, ...args], {
  stdio: "inherit",
  env,
});

process.exit(result.status ?? 1);
