import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

test("manifest uses minimal user-triggered permissions", async () => {
  const here = dirname(fileURLToPath(import.meta.url));
  const manifest = JSON.parse(await readFile(resolve(here, "../src/manifest.json"), "utf8"));
  assert.equal(manifest.manifest_version, 3);
  assert.deepEqual(manifest.host_permissions, []);
  assert.ok(!manifest.permissions.includes("tabs"));
  assert.ok(manifest.permissions.includes("scripting"));
  assert.deepEqual(manifest.content_scripts, []);
});
