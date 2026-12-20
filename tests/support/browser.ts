import { chromium, type LaunchOptions } from "playwright-core";

export const base = process.env.SANDBOX_BASE ?? "http://127.0.0.1:4983";

export function launchBrowser(options: LaunchOptions = {}) {
  return chromium.launch({
    executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined,
    ...options,
  });
}
