import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

function preloadEditorialFontsPlugin(): Plugin {
  return {
    name: "eventra-preload-editorial-fonts",
    transformIndexHtml: {
      order: "post",
      handler(html, ctx) {
        if (!ctx.bundle) return html;
        const preloadLinks = Object.keys(ctx.bundle)
          .filter(
            (name) =>
              name.endsWith(".woff2") &&
              (name.includes("bodoni-moda-latin-600-normal") ||
                name.includes("bodoni-moda-latin-500-italic") ||
                name.includes("inter-latin-400-normal")),
          )
          .sort()
          .map(
            (name) =>
              `    <link rel="preload" as="font" type="font/woff2" crossorigin href="/${name}" />`,
          )
          .join("\n");
        if (!preloadLinks) return html;
        return html.replace("</head>", `${preloadLinks}\n  </head>`);
      },
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), preloadEditorialFontsPlugin()],
  build: {
    rolldownOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules/lucide-react")) {
            return "icons";
          }
          if (
            id.includes("node_modules/react/") ||
            id.includes("node_modules/react-dom/") ||
            id.includes("node_modules/react-router")
          ) {
            return "react-vendor";
          }
          if (id.includes("node_modules/@tanstack/react-query")) {
            return "query-vendor";
          }
        },
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "src"),
    },
  },
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://127.0.0.1:8787",
        changeOrigin: false,
      },
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/tests/setup.ts"],
    coverage: {
      provider: "v8",
      reportsDirectory: "../../reports/frontend",
    },
  },
});
