import tsConfigPaths from "vite-tsconfig-paths"
import { defineConfig } from "vitest/config"

export default defineConfig({
  plugins: [tsConfigPaths()],
  test: {
    setupFiles: ["./setup-test.ts"],
    globals: true,
    coverage: {
      provider: "v8",
      enabled: true,
      include: ["src/controller", "src/middlewares"],
    },
  },
})
