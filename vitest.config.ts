import { tmpdir } from "node:os";
import { join } from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["tests/**/*.test.ts"],
    // Made-up values. Tests use a temporary SQLite file and never contact a real service.
    env: {
      NODE_ENV: "development",
      TURSO_DATABASE_URL: `file:${join(tmpdir(), `travel-log-test-${process.pid}.db`)}`,
      TURSO_AUTH_TOKEN: "",
      BETTER_AUTH_SECRET: "test-only-value",
      BETTER_AUTH_URL: "http://localhost:3000",
      AUTH_GITHUB_CLIENT_ID: "test",
      AUTH_GITHUB_CLIENT_SECRET: "test",
      GOOGLE_CLIENT_ID: "test",
      GOOGLE_CLIENT_SECRET: "test",
    },
  },
});
