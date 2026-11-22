import { defineConfig, devices } from "@playwright/test";

const connectionString = process.env.TEST_DATABASE_URL;
if (!connectionString) throw new Error("TEST_DATABASE_URL no está configurada.");
const url = new URL(connectionString);
if (!["localhost", "127.0.0.1", "[::1]"].includes(url.hostname) || url.port !== "5433" || url.pathname !== "/devtrack_test") {
  throw new Error("Las pruebas E2E requieren la base local devtrack_test.");
}

export default defineConfig({
  testDir: "./tests/e2e",
  workers: 1,
  use: { ...devices["Desktop Chrome"], baseURL: "http://localhost:3127" },
  webServer: {
    command: "npm run start -- -p 3127",
    url: "http://localhost:3127/login",
    reuseExistingServer: false,
    env: {
      DATABASE_URL: connectionString,
      AUTH_URL: "http://localhost:3127",
      AUTH_SECRET: "devtrack-e2e-only-not-a-production-secret",
    },
  },
});
