// The browser tests (tests/*.spec.ts) in Chromium, Firefox and WebKit from
// nixpkgs (modules/playwright.nix), against the built site, served with no
// header at all, as GitHub Pages serves it: the framework's test server in its
// `none` mode, with the playgrounds directory at /paidia/. The site's own
// Content-Security-Policy is the <meta> element of each page; tests/fixtures.ts
// fails a test that something refused.
import { defineConfig, devices } from "@playwright/test";

const site = process.env["SITE_DIR"] ?? "dist";
const port = Number(process.env["E2E_PORT"] ?? 8791);

export default defineConfig({
  testDir: "tests",
  testMatch: "*.spec.ts",
  fullyParallel: false,
  workers: Number(process.env["PW_WORKERS"] ?? 1),
  reporter: process.env["CI"] ? "line" : "list",
  timeout: 90_000,
  expect: { timeout: 30_000 },
  use: { baseURL: `http://127.0.0.1:${port}` },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
  ],
  webServer: {
    command: `node node_modules/paidia/testing/serve.js ${site} ${port} none /paidia/`,
    url: `http://127.0.0.1:${port}/paidia/index.json`,
    reuseExistingServer: !process.env["CI"],
  },
});
