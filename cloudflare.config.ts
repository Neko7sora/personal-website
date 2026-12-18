import { bindings, defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "personal-website",
    compatibilityDate: "2026-12-10",
    env: { ASSETS: bindings.assets() },
  },
});
