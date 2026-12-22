import { defineConfig } from "@rsbuild/core";
import { pluginReact } from "@rsbuild/plugin-react";
import { pluginSass } from '@rsbuild/plugin-sass';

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
    })
  ],
});
