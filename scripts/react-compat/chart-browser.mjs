/*
 * Copyright 2026 Cisco Systems, Inc. and its affiliates
 *
 * SPDX-License-Identifier: Apache-2.0
 */

import assert from "node:assert/strict";
import { chromium } from "playwright";
import { createServer } from "vite";

const server = await createServer({
  root: import.meta.dirname,
  configFile: false,
  resolve: { dedupe: ["react", "react-dom"] },
  esbuild: { jsx: "automatic" },
  server: { host: "127.0.0.1", port: 0 },
  optimizeDeps: { force: true, entries: ["charts.html"] },
});
let browser;
try {
  await server.listen();
  browser = await chromium.launch();
  const page = await browser.newPage({ reducedMotion: "reduce" });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(new URL("charts.html", server.resolvedUrls.local[0]).href);
  const gauge = page.locator('#gauge path[stroke^="url("]');
  const track = page.locator('#gauge path[stroke-linecap="round"]').first();
  async function arcLength(locator) {
    return locator.evaluate((path) => path.getTotalLength());
  }
  const trackLength = await arcLength(track);
  assert.ok(trackLength > 0);
  assert.ok(Math.abs((await arcLength(gauge)) / trackLength - 0.5) < 0.01);
  await page.getByText("Change gauge").click();
  await page.locator("#gauge").getByText("100%").waitFor();
  assert.ok(Math.abs((await arcLength(gauge)) / trackLength - 1) < 0.01);
  await page.getByText("Change gauge").click();
  await gauge.waitFor({ state: "detached" });
  assert.ok(await track.isVisible());

  const bar = page.locator("#bar .recharts-bar-rectangle path").nth(1);
  await bar.hover();
  await page.getByText("60 Warning", { exact: true }).waitFor();
  await bar.click();
  await page.locator("output").getByText("Warning", { exact: true }).waitFor();

  // A sector's bounding-box center can be in the hole of the donut.
  const slice = page.locator("#donut .recharts-pie-sector path").first();
  await slice.scrollIntoViewIfNeeded();
  const point = await slice.evaluate((path) => {
    const p = path.getPointAtLength(path.getTotalLength() / 4);
    const pos = new DOMPoint(p.x, p.y).matrixTransform(path.getScreenCTM());
    const rect = path.closest("svg").getBoundingClientRect();
    return {
      x: pos.x * 0.96 + (rect.x + rect.width / 2) * 0.04,
      y: pos.y * 0.96 + (rect.y + rect.height / 2) * 0.04,
    };
  });
  await page.mouse.move(point.x, point.y);
  await page.getByText("Slice Healthy").waitFor();
  await page.mouse.click(point.x, point.y);
  await page.locator("output").getByText("Healthy", { exact: true }).waitFor();

  const segment = page.locator("#stacked .recharts-bar-rectangle rect").nth(1);
  await segment.hover();
  await page.getByText("up: 8", { exact: true }).waitFor();
  await segment.click();
  await page
    .locator("output")
    .getByText("click/1//West/8/barData.up/2/false")
    .waitFor();
  await page.getByText("Hide stacked tooltip").click();
  await page.locator("#stacked .recharts-bar-rectangle rect").first().click();
  await page
    .locator("output")
    .getByText("click/0//East/4/barData.up/2/false")
    .waitFor();
  assert.equal(
    await page.locator("#stacked .recharts-tooltip-wrapper:visible").count(),
    0,
  );
  const line = page.locator("#line .recharts-line-curve");
  await line.scrollIntoViewIfNeeded();
  const end = await line.evaluate((path) => {
    const p = path.getPointAtLength(path.getTotalLength() * 0.95);
    return new DOMPoint(p.x, p.y).matrixTransform(path.getScreenCTM()).toJSON();
  });
  await page.mouse.move(end.x, end.y);
  await page.getByText("CPU: 32%", { exact: true }).waitFor();
  const radar = page.locator("#radar .recharts-surface").first();
  await radar.scrollIntoViewIfNeeded();
  const bounds = await radar.boundingBox();
  const x = bounds.x + bounds.width / 2;
  const y = bounds.y + bounds.height / 2 - 45;
  await page.mouse.move(x, y);
  await page.getByText("7 Compute", { exact: true }).waitFor();
  await page.mouse.click(x, y);
  await page.locator("output").getByText("Compute", { exact: true }).waitFor();
  await page.locator("#radar").getByText("Storage", { exact: true }).waitFor();
  assert.deepEqual(errors, []);
  console.log("Gauge, bar, donut, stacked bar, line and radar checks passed.");
} finally {
  await browser?.close();
  await server.close();
}
