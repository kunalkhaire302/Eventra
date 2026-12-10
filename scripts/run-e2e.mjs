import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const rootDir = process.cwd();
const port = process.env.E2E_PORT || "8790";
const externalUrl = process.env.E2E_BASE_URL;

const cleanEnv = {
  ...process.env,
  HTTP_PROXY: externalUrl ? process.env.HTTP_PROXY : "",
  HTTPS_PROXY: externalUrl ? process.env.HTTPS_PROXY : "",
  http_proxy: externalUrl ? process.env.http_proxy : "",
  https_proxy: externalUrl ? process.env.https_proxy : "",
};

const runSync = (cmd, args) => {
  const actualCmd = process.platform === "win32" && cmd === "npm" ? "npm.cmd" : cmd;
  const res = spawnSync(actualCmd, args, {
    stdio: "inherit",
    cwd: rootDir,
    env: cleanEnv,
    shell: actualCmd.endsWith(".cmd"),
  });
  if (res.status !== 0) {
    process.exit(res.status ?? 1);
  }
};

async function waitForReady(url) {
  const deadline = Date.now() + 45_000;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`${url}/api/ready`);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`Timed out waiting for ${url}/api/ready`);
}

let serverProc = null;
let createdDevVars = false;
const devVarsPath = path.join(rootDir, ".dev.vars");

function cleanupServer() {
  if (createdDevVars && fs.existsSync(devVarsPath)) {
    fs.rmSync(devVarsPath, { force: true });
  }
  if (serverProc && serverProc.pid) {
    if (process.platform === "win32") {
      spawnSync("taskkill", ["/PID", String(serverProc.pid), "/T", "/F"], { stdio: "ignore" });
    } else {
      serverProc.kill("SIGTERM");
    }
    serverProc = null;
  }
}

try {
  if (!externalUrl) {
    if (!fs.existsSync(devVarsPath)) {
      fs.writeFileSync(
        devVarsPath,
        [
          "JWT_SECRET=e2e-local-dev-secret-minimum-32-characters-long",
          `APP_ORIGIN=http://127.0.0.1:${port}`,
        ].join("\n"),
        "utf8",
      );
      createdDevVars = true;
    }

    runSync("npm", ["--workspace", "@eventra/web", "run", "build"]);
    runSync(process.execPath, [
      path.join(rootDir, "scripts", "run-wrangler.mjs"),
      "d1",
      "migrations",
      "apply",
      "eventra-staging-db",
      "--local",
    ]);
    runSync(process.execPath, [path.join(rootDir, "scripts", "seed-local.mjs")]);

    serverProc = spawn(
      process.execPath,
      [
        path.join(rootDir, "scripts", "run-wrangler.mjs"),
        "dev",
        "--port",
        String(port),
        "--ip",
        "127.0.0.1",
      ],
      { stdio: "inherit", cwd: rootDir, env: cleanEnv },
    );

    await waitForReady(`http://127.0.0.1:${port}`);
  }

  const pwBin = path.join(rootDir, "node_modules", "@playwright", "test", "cli.js");
  const pwResult = spawnSync(
    process.execPath,
    [pwBin, "test", "--config", "e2e/playwright.config.ts", ...process.argv.slice(2)],
    { stdio: "inherit", cwd: rootDir, env: cleanEnv },
  );
  cleanupServer();
  process.exit(pwResult.status ?? 1);
} catch (error) {
  console.error(error);
  cleanupServer();
  process.exit(1);
}
