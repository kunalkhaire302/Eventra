import { builtinModules } from "node:module";
import path from "node:path";
import { cloudflareTest, readD1Migrations } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vitest/config";

const nodeBuiltinsExternal = [
  ...builtinModules,
  ...builtinModules.map((m) => `node:${m}`),
];

export default defineConfig({
  plugins: [
    cloudflareTest(async () => {
      const migrationsPath = path.join(import.meta.dirname, "migrations");
      const migrations = await readD1Migrations(migrationsPath);
      return {
        wrangler: { configPath: "../../wrangler.jsonc" },
        miniflare: {
          bindings: {
            TEST_MIGRATIONS: migrations,
            JWT_SECRET: "test-jwt-secret-minimum-32-characters-long-1234",
            ENVIRONMENT: "test",
            APP_ORIGIN: "http://localhost:5173",
          },
        },
      };
    }),
  ],
  ssr: {
    optimizeDeps: {
      rolldownOptions: {
        external: nodeBuiltinsExternal,
      },
    },
  },
  test: {
    setupFiles: ["./tests/setup.ts"],
    deps: {
      optimizer: {
        ssr: {
          enabled: true,
          include: ["express", "drizzle-orm", "jose", "zod"],
        },
      },
    },
    coverage: {
      provider: "v8",
      reportsDirectory: "../../reports/backend",
    },
  },
});
