import { defineConfig } from "@rsbuild/core";
import { pluginReact } from "@rsbuild/plugin-react";
import { pluginSass } from '@rsbuild/plugin-sass';
import { pluginTailwindcss } from "@rsbuild/plugin-tailwindcss";

export default defineConfig({
  html: {
    favicon: "./public/favicon.ico",
  },
  plugins: [
      pluginReact(),
    pluginSass({
      sassLoaderOptions: {
        implementation: require.resolve("sass"),
      },
    }),
    pluginTailwindcss(),
  ],
  server: {
    proxy: {
      // /api/jobs -> http://localhost:8181/jobs (video-orchestrator)
      "/api": {
        target: "http://localhost:8181",
        pathRewrite: { "^/api": "" },
      },
    },
  },
});
