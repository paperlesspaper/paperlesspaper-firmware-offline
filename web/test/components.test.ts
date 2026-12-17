import { beforeAll, describe, expect, it } from "vitest";
import { page } from "vitest/browser";

const SECTIONS = ["buttons", "buttons-util", "toggles", "forms", "badges", "status", "banners", "progress"];

// The fixture page is injected into the tester document (vitest 5 has no page.goto);
// the instance's colorScheme drives the theme via prefers-color-scheme.
const SCHEME = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";

beforeAll(async () => {
  const html = await (await fetch("/test/components.html")).text();
  const doc = new DOMParser().parseFromString(html, "text/html");
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = "/src/styles.css";
  document.head.appendChild(link);
  for (const style of doc.querySelectorAll("style")) document.head.appendChild(style.cloneNode(true));
  for (const node of [...doc.body.childNodes]) document.body.appendChild(node);
  await document.fonts.ready;
});

describe("component states", () => {
  for (const id of SECTIONS) {
    it(`renders ${id}`, async () => {
      await expect(page.getByTestId(id)).toMatchScreenshot(`${id}-${SCHEME}.png`);
    });
  }
});
