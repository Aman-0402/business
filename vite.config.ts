import { readFile } from "node:fs/promises";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

/** Serves the scraper output to the local dashboard. Dev server only. */
const leads = (): Plugin => ({
  name: "leads-json",
  configureServer(server) {
    server.middlewares.use("/leads.json", async (_req, res) => {
      res.setHeader("Content-Type", "application/json");
      try {
        res.end(await readFile(new URL("./data/leads.json", import.meta.url)));
      } catch {
        res.end("[]");
      }
    });
  },
});

export default defineConfig(({ command }) => ({
  // GitHub Pages serves the site under /business/.
  base: command === "build" ? "/business/" : "/",
  plugins: [react(), tailwindcss(), leads()],
  define: { __BUILD_TIME__: JSON.stringify(new Date().toISOString()) },
  // Browser data is tied to the address, so the port must not change.
  server: { port: 5180, strictPort: true },
}));
