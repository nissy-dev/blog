import { bindings, defineConfig } from "cf/config";

export const databaseId = "7eee88b3-1b98-4dbf-b365-08467b131476";

export default defineConfig(({ mode }) => {
  const isLocal = mode === "local";
  return {
    worker: {
      name: isLocal ? "blog-local" : "blog",
      entrypoint: "./src/index.ts",
      compatibilityDate: "2024-07-25",
      compatibilityFlags: ["assets_navigation_prefers_asset_serving"],
      assets: {
        notFoundHandling: isLocal ? "none" : "404-page",
        runWorkerFirst: ["/api/*"],
      },
      env: {
        DB: bindings.d1({ id: databaseId, name: "blog-fts" }),
        WORKER_ENV: bindings.text(isLocal ? "development" : "production"),
        // Production credentials are configured in the Worker settings.
        AUTH_USERNAME: isLocal ? bindings.text("username") : undefined,
        AUTH_PASSWORD: isLocal ? bindings.text("password") : undefined,
      },
    },
  };
});
