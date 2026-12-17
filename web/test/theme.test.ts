import { beforeAll, describe, expect, it } from "vitest";
import { page } from "vitest/browser";

// Full-app theme screenshots: the built single-file app (web/dist/index.html) runs in an
// iframe of the tester page (vitest browser mode has no page.goto). Snapshot names end with the
// scheme so light/dark pairs sort adjacently.
const SCHEME = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
const SIZES = [
  ["desktop", 1280, 900],
  ["mobile", 390, 900],
] as const;
const VIEWS = [
  ["editor", null],
  ["device", "#tabConnect"],
] as const;

beforeAll(async () => {
  const res = await fetch("/dist/index.html");
  if (!res.ok) throw new Error("web/dist/index.html missing — run `npm run build` first (npm test does).");
  const frame = document.createElement("iframe");
  frame.id = "app";
  frame.setAttribute("data-testid", "app");
  frame.src = "/dist/index.html";
  frame.style.cssText = "position:fixed;inset:0;width:100%;height:100%;border:0;";
  document.body.style.margin = "0";
  document.body.appendChild(frame);
  await new Promise((resolve) => frame.addEventListener("load", resolve, { once: true }));
});

describe("theme screenshots", () => {
  for (const [sizeLabel, width, height] of SIZES) {
    for (const [viewLabel, tab] of VIEWS) {
      it(`${sizeLabel}-${viewLabel}`, async () => {
        await page.viewport(width, height);
        if (tab) await page.frameLocator(page.getByTestId("app")).locator(tab).click();
        await new Promise((r) => setTimeout(r, 500));
        await expect(page.getByTestId("app")).toMatchScreenshot(`${sizeLabel}-${viewLabel}-${SCHEME}.png`);
      });
    }
  }
});
