import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { buildSeedStatements } from "./generate-seed-sql.mjs";

const sql = await buildSeedStatements();
const tmpSqlPath = path.resolve(process.cwd(), ".wrangler", "seed-local.sql");
fs.mkdirSync(path.dirname(tmpSqlPath), { recursive: true });
fs.writeFileSync(tmpSqlPath, sql, "utf8");

const result = spawnSync(
  process.execPath,
  [
    path.resolve(process.cwd(), "scripts", "run-wrangler.mjs"),
    "d1",
    "execute",
    "eventra-staging-db",
    "--local",
    "--file",
    tmpSqlPath,
  ],
  { stdio: "inherit" },
);

fs.rmSync(tmpSqlPath, { force: true });
process.exit(result.status ?? 1);
