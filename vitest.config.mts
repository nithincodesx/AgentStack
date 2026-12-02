import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "@": process.cwd() },
  },
  test: {
    exclude: ["**/node_modules/**", "**/mcp-server/**", "**/extension/**", "**/.next/**"],
  },
});
