import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    environment: "node",
    // Rule tests share one emulator, so run files one after another.
    fileParallelism: false,
    testTimeout: 20_000,
  },
});
