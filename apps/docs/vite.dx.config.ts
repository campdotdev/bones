import { defineConfig } from "vite-plus";
import { playwright } from "vite-plus/test/browser-playwright";
import base from "./vite.config";

export default defineConfig({
  ...base,
  test: {
    include: ["dx/*.browser.tsx"],
    browser: {
      enabled: true,
      headless: true,
      provider: playwright(),
      instances: [{ browser: "chromium" }, { browser: "firefox" }, { browser: "webkit" }],
    },
  },
});
