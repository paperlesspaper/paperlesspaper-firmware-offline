import { resolve } from "node:path";
import { defineConfig } from "vitest/config";
import { playwright } from "@vitest/browser-playwright";

// Visual regression tests, run as two projects so every test executes once per theme:
// the browser context's colorScheme drives prefers-color-scheme in the page.
//   light / dark project -> test/__screenshots__/<file>/<name>-<scheme>-*.png
// theme.test.ts screenshots the built app, so run `npm run build` first when dist/ is missing.
// Update baselines with `npm run test:vrt:update`.
const shared = {
  include: ["test/**/*.test.ts"],
  browser: {
    enabled: true,
    headless: true,
    instances: [{ browser: "chromium" as const, name: "chromium" }],
    expect: {
      toMatchScreenshot: {
        // keep the custom name as-is instead of appending -<browser>-<platform>
        resolveScreenshotPath: ({ arg, ext, root, screenshotDirectory, testFileDirectory, testFileName }) =>
          resolve(root, testFileDirectory, screenshotDirectory, testFileName, `${arg}${ext}`),
      },
    },
  },
};

export default defineConfig({
  test: {
    projects: [
      {
        test: {
          ...shared,
          name: "light",
          browser: {
            ...shared.browser,
            instances: [{ browser: "chromium" as const, name: "chromium-light" }],
            provider: playwright({
              contextOptions: { colorScheme: "light", reducedMotion: "reduce" },
            }),
          },
        },
      },
      {
        test: {
          ...shared,
          name: "dark",
          browser: {
            ...shared.browser,
            instances: [{ browser: "chromium" as const, name: "chromium-dark" }],
            provider: playwright({
              contextOptions: { colorScheme: "dark", reducedMotion: "reduce" },
            }),
          },
        },
      },
    ],
  },
});
