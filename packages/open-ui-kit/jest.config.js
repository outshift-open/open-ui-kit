/*
 * Copyright 2025 Cisco Systems, Inc. and its affiliates
 *
 * SPDX-License-Identifier: Apache-2.0
 */

module.exports = {
  rootDir: __dirname,
  testEnvironment: "jsdom",
  setupFiles: ["<rootDir>/test-utils/setup.js"],
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
    "^storybook/(.*)$": "<rootDir>/.storybook/$1",
    "^react-syntax-highlighter$":
      "<rootDir>/test-utils/react-syntax-highlighter.js",
    "\\.(css|less|scss|sass)$": "identity-obj-proxy", // Map CSS imports to a mock
  },
  transform: {
    "^.+\\.(ts|tsx|js|jsx)$": [
      // Resolve from this workspace so the transformer uses our Babel 8 presets
      // with their matching core, including when Jest has its own Babel 7 copy.
      require.resolve("babel-jest"),
      {
        babelrc: false,
        configFile: false,
        sourceType: "unambiguous",
        presets: [
          [
            "@babel/preset-env",
            { targets: { node: "current" }, modules: "commonjs" },
          ],
          ["@babel/preset-react", { runtime: "automatic" }],
          ["@babel/preset-typescript", { onlyRemoveTypeImports: false }],
        ],
      },
    ],
  },
  // CodeBlock patches the refractor grammar (see components/code-block/
  // prism-grammar.ts). refractor and its hast/parse-entities dependencies are
  // ESM-only, so they have to be transformed rather than skipped.
  transformIgnorePatterns: [
    `node_modules/(?!(${[
      "lodash-es",
      "@mui",
      "@babel/runtime",
      // refractor and every ESM package in its dependency closure.
      "refractor",
      "character-entities",
      "character-entities-legacy",
      "character-reference-invalid",
      "comma-separated-tokens",
      "decode-named-character-reference",
      "hast-util-parse-selector",
      "hastscript",
      "is-alphabetical",
      "is-alphanumerical",
      "is-decimal",
      "is-hexadecimal",
      "parse-entities",
      "property-information",
      "space-separated-tokens",
    ].join("|")})/)`,
  ],
  modulePathIgnorePatterns: ["<rootDir>/dist/"], // Ignore the dist directory to avoid Haste module naming collisions
  testMatch: ["**/__tests__/**/*.[jt]s?(x)", "**/?(*.)+(spec|test).[tj]s?(x)"], // Ensure test files are matched
};
