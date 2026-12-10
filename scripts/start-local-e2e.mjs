import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const port = process.argv[2] || process.env.E2E_PORT || "8789";
const rootDir = process.cwd();
const devVarsPath = path.join(rootDir, ".dev.vars");
let createdDevVars = false;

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

const runSync = (cmd, args) => {
  const actualCmd = process.platform === "win32" && cmd === "npm" ? "npm.cmd" : cmd;
  const res = spawnSync(actualCmd, args, {
    stdio: "inherit",
    cwd: rootDir,
    shell: actualCmd.endsWith(".cmd"),
  });
  if (res.status !== 0) {
    process.exit(res.status ?? 1);
  }
};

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

const server = spawn(
  process.execPath,
  [
    path.join(rootDir, "scripts", "run-wrangler.mjs"),
    "dev",
    "--port",
    String(port),
    "--ip",
    "127.0.0.1",
  ],
  { stdio: "inherit", cwd: rootDir },
);

const cleanup = () => {
  if (createdDevVars && fs.existsSync(devVarsPath)) {
    fs.rmSync(devVarsPath, { force: true });
  }
  if (server.pid) {
    if (process.platform === "win32") {
      spawnSync("taskkill", ["/PID", String(server.pid), "/T", "/F"], { stdio: "ignore" });
    } else {
      server.kill("SIGTERM");
    }
  }
};

process.on("SIGINT", () => {
  cleanup();
  process.exit(0);
});
process.on("SIGTERM", () => {
  cleanup();
  process.exit(0);
});
process.on("exit", cleanup);

server.on("exit", (code) => {
  if (createdDevVars && fs.existsSync(devVarsPath)) {
    fs.rmSync(devVarsPath, { force: true });
  }
  process.exit(code ?? 0);
});
