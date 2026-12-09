const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const { randomBytes } = require("node:crypto");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { createRequire } = require("node:module");
const test = require("node:test");

const npmManifest = require.resolve("npm/package.json");
const npm = path.join(path.dirname(npmManifest), "bin", "npm-cli.js");
const pacote = createRequire(npmManifest)("pacote");

test("release npm packs, installs and compares a local package offline", async (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "open-ui-kit-npm-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const src = path.join(root, "src");
  const cache = path.join(root, "cache");
  const consumer = path.join(root, "consumer");
  fs.mkdirSync(path.join(src, "bin"), { recursive: true });
  fs.mkdirSync(consumer);
  // Exercise extraction across multiple compressed input chunks.
  const asset = randomBytes(256 * 1024);
  fs.writeFileSync(path.join(src, "asset.bin"), asset);
  const cli = path.join(src, "bin", "cli.js");
  const original = "#!/usr/bin/env node\nconsole.log(1);\n";
  fs.writeFileSync(cli, original, { mode: 0o644 });
  fs.writeFileSync(
    path.join(src, "package.json"),
    JSON.stringify({
      name: "release-fixture",
      version: "1.0.0",
      bin: { fixture: "bin/cli.js" },
    }),
  );
  fs.writeFileSync(path.join(consumer, "package.json"), '{"private":true}');

  function run(cwd, ...args) {
    return execFileSync(
      process.execPath,
      [npm, "--offline", "--ignore-scripts", "--cache", cache, ...args],
      { cwd, encoding: "utf8", timeout: 30_000 },
    );
  }

  const [packed] = JSON.parse(run(root, "pack", src, "--json"));
  const archive = path.join(root, packed.filename);
  const bin = packed.files.find((file) => file.path === "bin/cli.js");
  assert.equal(bin.size, Buffer.byteLength(original));
  assert.equal(bin.mode & 0o111, 0o111);

  run(consumer, "install", archive, "--no-audit", "--no-fund");
  const installed = path.join(consumer, "node_modules", "release-fixture");
  assert.deepEqual(fs.readFileSync(path.join(installed, "asset.bin")), asset);
  assert.equal(
    fs.readFileSync(path.join(installed, "bin/cli.js"), "utf8"),
    original,
  );

  fs.appendFileSync(cli, "console.log(2);\n");
  const diff = run(
    consumer,
    "diff",
    "--diff",
    installed,
    "--diff",
    src,
    "--",
    "bin/cli.js",
  );
  assert.match(diff, /\+console\.log\(2\);/);

  await assert.rejects(
    pacote.extract(archive, path.join(root, "bad-checksum"), {
      cache: path.join(root, "integrity-cache"),
      integrity: "sha512-" + Buffer.alloc(64).toString("base64"),
    }),
    { code: "EINTEGRITY" },
  );
});
