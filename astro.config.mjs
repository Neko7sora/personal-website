import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { defineConfig } from "astro/config";

export default defineConfig({
  integrations: [
    {
      name: "github-data",
      hooks: {
        "astro:build:start": async () => {
          await import("./scripts/refresh.mjs");
        },
      },
    },
    {
      name: "cloudflare-static-assets",
      hooks: {
        "astro:build:done": ({ dir }) => {
          // cf build invokes Astro directly and expects Build Output on return.
          execFileSync("cf", ["deploy", fileURLToPath(dir), "--dry-run"], {
            stdio: "inherit",
          });
        },
      },
    },
  ],
});
