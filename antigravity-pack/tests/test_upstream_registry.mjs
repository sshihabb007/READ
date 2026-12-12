import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  REGISTRY_PATH,
  compareSemver,
  loadAndValidateRegistry,
  parseGitLsRemote,
  parseSemver
} from "../check-updates.mjs";

const PACK_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("upstream-registry.json matches every plugin in install.mjs and plugin.json versions", () => {
  assert.ok(fs.existsSync(REGISTRY_PATH), "upstream-registry.json exists");
  const { registry, validation } = loadAndValidateRegistry();
  assert.equal(registry.policy, "read-only-check-user-approval-required");
  assert.deepEqual(validation.missingInRegistry, []);
  assert.deepEqual(validation.extraInRegistry, []);
  assert.deepEqual(validation.versionMismatches, []);
  assert.deepEqual(validation.invalidUrls, []);
  assert.equal(validation.valid, true);
  assert.equal(validation.registryCount, validation.installerCount);
  assert.ok(validation.registryCount >= 38, `expected >= 38 plugins, got ${validation.registryCount}`);

  for (const entry of registry.plugins) {
    assert.ok(Array.isArray(entry.sources) && entry.sources.length >= 1, `${entry.plugin} has sources`);
    assert.ok(typeof entry.license === "string" && entry.license.length > 0, `${entry.plugin} has license`);
  }
});

test("semver and git ls-remote parsers handle peeled tags and prereleases accurately", () => {
  assert.ok(compareSemver("v2.2.0", "v2.1.0") > 0);
  assert.ok(compareSemver("2.1.0", "2.1.0-rc.1") > 0);
  assert.equal(compareSemver("v1.0.0", "1.0.0"), 0);
  assert.equal(parseSemver("not-a-version"), null);

  const sample = [
    "ref: refs/heads/main\tHEAD",
    "1111111111111111111111111111111111111111\tHEAD",
    "1111111111111111111111111111111111111111\trefs/heads/main",
    "2222222222222222222222222222222222222222\trefs/tags/v1.2.0",
    "3333333333333333333333333333333333333333\trefs/tags/v1.2.0^{}",
    "4444444444444444444444444444444444444444\trefs/tags/v2.0.0-beta.1",
    "5555555555555555555555555555555555555555\trefs/tags/v1.10.0"
  ].join("\n");

  const parsed = parseGitLsRemote(sample);
  assert.equal(parsed.defaultBranch, "main");
  assert.equal(parsed.headCommit, "1111111111111111111111111111111111111111");
  assert.equal(parsed.latestSemverTag?.name, "v1.10.0");
  assert.equal(parsed.latestSemverTag?.sha, "5555555555555555555555555555555555555555");
});

test("check-updates.mjs --offline --json validates cleanly without touching network or files", () => {
  const res = spawnSync(
    process.execPath,
    [path.join(PACK_ROOT, "check-updates.mjs"), "--offline", "--json"],
    { encoding: "utf8", shell: false }
  );
  assert.equal(res.status, 0, res.stderr || res.stdout);
  const parsed = JSON.parse(res.stdout);
  assert.equal(parsed.offline, true);
  assert.equal(parsed.validation.valid, true);
  assert.equal(parsed.pluginsChecked, parsed.validation.installerCount);
});
