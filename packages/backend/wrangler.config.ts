import { defineWranglerConfig } from "wrangler/experimental-config";

export default defineWranglerConfig(({ mode }) => ({
  assetsDirectory: mode === "local" ? "../frontend/public" : "../frontend/out",
  minify: mode !== "local",
  types: { generate: false },
}));
