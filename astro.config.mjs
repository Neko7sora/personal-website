import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { defineConfig } from "astro/config";

export default defineConfig({
  integrations: [
    {
      name: "github-data",
      hooks: {
        "astro:build:start": async ({ logger }) => {
          logger.info("Fetching data from GitHub...");
          await import("./scripts/refresh.mjs");
          logger.info("GitHub data updated successfully.");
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
