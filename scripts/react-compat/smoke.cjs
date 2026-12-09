/*
 * Copyright 2026 Cisco Systems, Inc. and its affiliates
 *
 * SPDX-License-Identifier: Apache-2.0
 */

const assert = require("node:assert/strict");
const path = require("node:path");
const { createRequire } = require("node:module");

const expectedMajor = process.argv[2];
const fromSource = createRequire(
  require.resolve("../../packages/open-ui-kit/package.json"),
);
const fromTestingLibrary = createRequire(
  fromSource.resolve("@testing-library/react"),
);
for (const name of ["react", "react-dom", "@types/react", "@types/react-dom"]) {
  const version = require(name + "/package.json").version;
  assert.equal(version.split(".")[0], expectedMajor, name + " " + version);
  assert.equal(fromSource(name + "/package.json").version, version);
}
assert.equal(fromTestingLibrary.resolve("react"), require.resolve("react"));
assert.equal(
  fromTestingLibrary.resolve("react-dom"),
  require.resolve("react-dom"),
);

// Exercise the downloaded release build through its public package exports.
assert.equal(
  require.resolve("@open-ui-kit/core/package.json"),
  path.join(__dirname, "node_modules/@open-ui-kit/core/package.json"),
);
const { createElement } = require("react");
const { renderToString } = require("react-dom/server");
const { Button, ThemeProvider } = require("@open-ui-kit/core");
const markup = renderToString(
  createElement(ThemeProvider, null, createElement(Button, null, "Confirm")),
);
assert.match(markup, /<button\b[^>]*>Confirm<\/button>/);
