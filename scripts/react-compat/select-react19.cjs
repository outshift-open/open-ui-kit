/*
 * Copyright 2026 Cisco Systems, Inc. and its affiliates
 *
 * SPDX-License-Identifier: Apache-2.0
 */

const fs = require("node:fs");

// The CI job runs in a disposable checkout. Use the playground's locked React
// versions throughout that installation, including the renderer and test tools.
const manifest = require("../../package.json");
const playground = require("../../playground/vite-ts/package.json");
const versions = { ...playground.dependencies, ...playground.devDependencies };

for (const name of ["react", "react-dom", "@types/react", "@types/react-dom"]) {
  manifest.resolutions[name] = versions[name];
}

fs.writeFileSync(
  require.resolve("../../package.json"),
  JSON.stringify(manifest, null, 2) + "\n",
);
