// This file has been automatically migrated to valid ESM format by Storybook.
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import type { StorybookConfig } from "@storybook/react-vite";
import type { UserConfig } from "vite";
import { readFileSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import VitePluginImp from "vite-plugin-imp";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const require = createRequire(import.meta.url);

/**
 * Storybook addon paths must be the package root. Resolving `pkg/package.json` breaks when the
 * package uses "exports" and does not expose `./package.json`.
 */
function getAbsolutePath(packageName: string): string {
  const entry = require.resolve(packageName);
  let dir = dirname(entry);
  // Walk up until package.json "name" matches or filesystem root (no constant condition: breaks below).
  for (;;) {
    const pkgJsonPath = join(dir, "package.json");
    if (existsSync(pkgJsonPath)) {
      try {
        const { name } = JSON.parse(readFileSync(pkgJsonPath, "utf8")) as {
          name?: string;
        };
        if (name === packageName) {
          return dir;
        }
      } catch {
        // ignore unreadable package.json
      }
    }
    const parent = dirname(dir);
    if (parent === dir) {
      break;
    }
    dir = parent;
  }
  throw new Error(
    `Could not resolve install directory for package "${packageName}" (from ${entry})`,
  );
}

const config: StorybookConfig = {
  stories: [
    "../src/**/*.mdx",
    "../src/**/*.stories.@(js|jsx|mjs|ts|tsx)",
    "./stories",
  ],

  storySorts: [
    {
      method: "alphabetical",
      order: [
        "Overview",
        ["Introduction", "*", "Developer Only"],
        "Foundations",
        [
          "Colors",
          "Elevation",
          "Gradients",
          "Graphics",
          ["Docs", "Sizes", "Graphics"],
          "Iconography",
          ["Docs", "Sizes", "Icons"],
          "Iconography (Legacy)",
          "Theme Gradients",
          "Typography",
          "*",
        ],
        "Templates",
        "Components",
        "Charts",
        "DEV",
        ["README", "*"],
      ],
    },
  ],

  addons: [
    getAbsolutePath("@storybook/addon-themes"),
    getAbsolutePath("@storybook/addon-docs"),
    getAbsolutePath("@storybook/addon-vitest"),
    // Bare package name: Storybook resolves `join(spec, "manager"|"preview")`. An absolute
    // directory from getAbsolutePath() becomes `.../storycap/manager`, which bypasses "exports"
    // and does not exist on disk. The specifier `@prantlf/storycap/manager` resolves correctly.
    "@prantlf/storycap",
  ],

  framework: getAbsolutePath("@storybook/react-vite"),
  features: {
    sidebarOnboardingChecklist: false,
  },
  typescript: { check: true },

  viteFinal: async (config: UserConfig) => {
    config.base = "./";
    // Workaround: @storybook/builder-vite auto-injects `vite:storybook-inject-mocker-runtime`
    // whenever `.storybook/preview.ts` exists (for `sb.mock()`), but that plugin serves
    // `/vite-inject-mocker-entry.js` unreliably in dev with Vite 8 and `base: "./"` (404).
    // OUK does not use `sb.mock()`; Vitest story tests use vitest.config.ts instead.
    // Remove this filter once Storybook fixes upstream (e.g. storybookjs/storybook#34320).
    config.plugins = [
      ...(config.plugins || []).filter(
        (plugin) =>
          !(
            plugin &&
            typeof plugin === "object" &&
            "name" in plugin &&
            plugin.name === "vite:storybook-inject-mocker-runtime"
          ),
      ),
      VitePluginImp({
        libList: [
          {
            libName: "antd",
            style: (name: string) => `antd/es/${name}/style`,
          },
        ],
      }),
    ];
    config.resolve = {
      ...config.resolve,
      tsconfigPaths: true,
      alias: {
        ...config.resolve?.alias,
        // Must precede npm `storybook` package resolution (Rolldown uses exports strictly in build).
        "storybook/components": resolve(__dirname, "components"),
        "@": resolve(__dirname, "../src"),
      },
    };
    return config;
  },

  staticDirs: [
    { from: "./fonts", to: "/fonts" },
    { from: "./assets", to: "/assets" },
    { from: "./assets", to: "/" },
  ],
};
export default config;
