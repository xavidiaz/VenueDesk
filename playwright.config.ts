import { defineConfig } from "@playwright/test";

export default defineConfig({
  testMatch: "*.pw.ts",
  timeout: 30_000,
  retries: 0,
  use: {
    baseURL: "http://localhost:5174",
    headless: true,
    hasTouch: true,
    isMobile: true,
    viewport: { width: 393, height: 852 },
  },
  webServer: {
    command: "vp dev --host 0.0.0.0 --port 5174",
    port: 5174,
    reuseExistingServer: true,
  },
});
