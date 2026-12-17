import { defineConfig } from "vitest/config";
import { playwright } from "@vitest/browser-playwright";

// Visual regression tests, run as two projects so every test executes once per theme:
// the browser context's colorScheme drives prefers-color-scheme in the page.
//   light / dark project -> test/__screenshots__/<file>/<name>-<scheme>-<browser>-<platform>.png
// Default snapshot names keep the -<browser>-<platform> suffix so baselines are per-OS;
// for stable results run the suite in the pinned Playwright Docker image (see Dockerfile.vrt
// and `npm run test:vrt:docker`), as the vitest docs recommend.
// theme.test.ts screenshots the built app, so run `npm run build` first when dist/ is missing.
// Update baselines with `npm run test:vrt:update`.
const shared = {
  include: ["test/**/*.test.ts"],
  browser: {
    enabled: true,
    headless: true,
    instances: [{ browser: "chromium" as const, name: "chromium" }],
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
