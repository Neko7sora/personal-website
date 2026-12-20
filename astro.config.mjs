import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { copyFile, mkdir } from "node:fs/promises";
import { join } from "node:path";
import {
  cleanBuildOutputDir,
  getWorkerBundleDir,
  writeAssets,
  writeRootConfig,
  writeWorkerConfig,
} from "@cloudflare/build-output-utils";
import cloudflare from "./cloudflare.config.ts";
import { defineConfig } from "astro/config";

export default defineConfig({
  build: { inlineStylesheets: "always" },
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
      name: "cloudflare-worker",
      hooks: {
        "astro:build:done": async ({ dir }) => {
          // cf build invokes Astro directly and expects Build Output on return.
          const root = process.cwd();
          await cleanBuildOutputDir(root);
          await writeRootConfig({ root, buildContext: { isPreview: false } });
          await writeAssets({ root, sourceDirectory: fileURLToPath(dir) });

          // The Worker is a standalone ES module with no imports.
          const bundle = getWorkerBundleDir(root);
          await mkdir(bundle, { recursive: true });
          await copyFile("worker.js", join(bundle, "worker.js"));
          await writeWorkerConfig({
            root,
            config: cloudflare.worker,
            manifest: {
              type: "complete",
              mainModule: "worker.js",
              modules: { "worker.js": { type: "esm" } },
            },
          });
          execFileSync("cf", ["deploy", "--prebuilt", "--dry-run"], {
            stdio: "inherit",
          });
        },
      },
    },
  ],
});
