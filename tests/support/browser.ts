import { chromium, type LaunchOptions, type Page } from "playwright-core";

export const base = process.env.SANDBOX_BASE ?? "http://127.0.0.1:4983";

export function launchBrowser(options: LaunchOptions = {}) {
  return chromium.launch({
    executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined,
    ...options,
  });
}

/** Collects the page's uncaught errors and console errors from here on. */
export function trackErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  return errors;
}
