import assert from "node:assert/strict";
import { chromium } from "playwright-core";

const base = process.env.SANDBOX_BASE ?? "http://127.0.0.1:4931";
const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined,
  args: ["--mute-audio"],
});
const errors: string[] = [];
try {
  for (const width of [320, 430, 1024, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(base + "/showcase/");
    await page.waitForFunction(() => document.querySelector("#wave")?.hasAttribute("data"));
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      width,
    );
    await page.locator("#play").click();
    await page.waitForFunction(
      () => Number(document.querySelector("#peak")?.getAttribute("value")) > 0,
    );
    for (const input of await page.locator("#mixer input").all())
      await input.fill("0");
    assert.match((await page.locator("#wave").getAttribute("data"))!, /^0( 0)+$/);
    await page.waitForFunction(
      () => document.querySelector("#peak")?.getAttribute("value") === "0",
    );
    await page.locator("#play").click();
    assert.equal(
      await page.locator("#play").getAttribute("aria-pressed"),
      "false",
    );
    await page.locator("#type-word").fill("Test");
    await page.locator("#type-weight").fill("250");
    await page.waitForSelector('#type-poster[aria-label="Test, Oxanium 250, Vermilion"]');
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.locator("#type a[download]").click(),
    ]);
    assert.match(download.suggestedFilename(), /\.png$/);
    await page.locator("#type [type=reset]").click();
    await page.waitForSelector('#type-poster[aria-label="ECHO, Oxanium 700, Vermilion"]');
    await page.locator("#studio select").selectOption("d");
    await page.locator("#studio input").first().fill("150");
    const edited = page.locator("#studio img").last();
    assert.equal(await edited.getAttribute("src"), "/gallery/d.svg");
    assert.match((await edited.getAttribute("style")) ?? "", /150%/);
    await page.locator("#studio button[type=reset]").click();
    await page.waitForFunction(
      () =>
        document.querySelector("#studio img")?.getAttribute("src") ===
        "/studio/dusk.svg",
    );
    await page.close();
  }
  assert.deepEqual(errors, []);
  console.log("Mixer, poster export and image controls passed");
} finally {
  await browser.close();
}
