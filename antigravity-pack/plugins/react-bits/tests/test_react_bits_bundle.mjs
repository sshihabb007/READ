import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import {
  REACT_BITS_REGISTRY_KEY,
  REACT_BITS_REGISTRY_URL,
  buildInstallCommands,
  detectProjectContext,
  findCatalogItem,
  loadCatalog,
  searchCatalog,
  setupReactBitsRegistry
} from "../scripts/react_bits.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PLUGIN_ROOT = path.resolve(__dirname, "..");

test("manifest, MIT/upstream license notice, logo, README, and SKILL.md frontmatter are valid", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(PLUGIN_ROOT, "plugin.json"), "utf8"));
  assert.equal(manifest.name, "react-bits");
  assert.equal(manifest.version, "1.0.0");
  assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, manifest.logo)), "logo exists");
  assert.ok(Array.isArray(manifest.suggestedPrompts) && manifest.suggestedPrompts.length <= 3, "valid suggestedPrompts");

  const license = fs.readFileSync(path.join(PLUGIN_ROOT, "LICENSE"), "utf8");
  assert.match(license, /MIT License/);
  assert.match(license, /Commons Clause/);
  assert.match(license, /does NOT bundle or redistribute/i);

  assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, "README.md")), "README exists");
  assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, "skills", "react-bits", "references", "mcp-and-cli.md")));
  assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, "skills", "react-bits", "references", "motion-and-performance.md")));

  const skill = fs.readFileSync(path.join(PLUGIN_ROOT, "skills", "react-bits", "SKILL.md"), "utf8");
  assert.match(skill, /^---\r?\nname: react-bits\r?\ndescription: /);
  assert.match(skill, /https:\/\/reactbits\.dev\/r\//);
  assert.match(skill, /Commons Clause/);
});

test("mcp_config template wires local shadcn stdio MCP server", () => {
  const templatePath = path.join(PLUGIN_ROOT, "mcp_config.template.json");
  const renderedPath = path.join(PLUGIN_ROOT, "mcp_config.json");
  const cfgPath = fs.existsSync(templatePath) ? templatePath : renderedPath;
  const cfg = JSON.parse(fs.readFileSync(cfgPath, "utf8"));

  assert.ok(cfg.mcpServers && cfg.mcpServers.shadcn, "shadcn MCP server entry exists");
  assert.ok(cfg.mcpServers.shadcn.args.includes("mcp"), "invokes shadcn mcp");
  if (fs.existsSync(templatePath)) {
    assert.equal(cfg.mcpServers.shadcn.command, "{{NODE_EXE}}");
    assert.equal(cfg.mcpServers.shadcn.args[0], "{{SHADCN_CLI}}");
  }
});

test("metadata catalog covers all 5 categories + Sound Lab with zero component source code", () => {
  const catalog = loadCatalog();
  assert.ok(catalog.components.length >= 200, "at least 200 components indexed");
  assert.ok(catalog.sounds.length >= 150, "Sound Lab items indexed");
  assert.equal(catalog.source.registryTemplate, REACT_BITS_REGISTRY_URL);

  const categories = new Set(catalog.components.map((c) => c.category));
  for (const required of ["TextAnimations", "Animations", "Components", "Micro", "Backgrounds"]) {
    assert.ok(categories.has(required), `category ${required} present`);
  }

  for (const comp of catalog.components) {
    assert.equal(comp.files, undefined, `component ${comp.name} must not bundle source files`);
    assert.equal(comp.content, undefined, `component ${comp.name} must not bundle source content`);
    assert.match(comp.docsUrl, /^https:\/\/reactbits\.dev\//);
  }
  for (const sound of catalog.sounds) {
    assert.equal(sound.files, undefined, `sound ${sound.name} must not bundle source files`);
    assert.equal(sound.content, undefined, `sound ${sound.name} must not bundle source content`);
  }
});

test("react_bits.mjs search, info, detect, install-cmd, and safe setup-registry work end-to-end", () => {
  const catalog = loadCatalog();

  const splitMatches = searchCatalog(catalog, "SplitText");
  assert.equal(splitMatches[0]?.name, "SplitText");
  assert.equal(splitMatches[0]?.category, "TextAnimations");

  const bgMatches = searchCatalog(catalog, "aurora", { category: "backgrounds" });
  assert.ok(bgMatches.length > 0 && bgMatches.every((m) => m.category === "Backgrounds"));

  const soundItem = findCatalogItem(catalog, "sound-pebble");
  assert.equal(soundItem?.name, "SoundPebble");
  assert.equal(soundItem?.kind, "sound");

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "rea-react-bits-test-"));
  try {
    fs.writeFileSync(
      path.join(tmpDir, "package.json"),
      JSON.stringify({ name: "demo", dependencies: { react: "^19.0.0", tailwindcss: "^4.0.0", gsap: "^3.13.0" } }),
      "utf8"
    );
    fs.writeFileSync(path.join(tmpDir, "tsconfig.json"), "{}", "utf8");
    fs.writeFileSync(path.join(tmpDir, "pnpm-lock.yaml"), "lockfileVersion: '9.0'\n", "utf8");

    const detected = detectProjectContext(tmpDir);
    assert.equal(detected.variant, "TS-TW");
    assert.equal(detected.packageManager, "pnpm");
    assert.equal(detected.hasComponentsJson, false);
    assert.ok(detected.installedAnimationDeps.includes("gsap"));

    const split = findCatalogItem(catalog, "split-text");
    const cmds = buildInstallCommands(split, { variant: detected.variant, pm: detected.packageManager });
    assert.equal(cmds.shadcnRegistryCommand, "pnpm dlx shadcn@latest add @react-bits/SplitText-TS-TW");
    assert.equal(cmds.shadcnDirectUrlCommand, "pnpm dlx shadcn@latest add https://reactbits.dev/r/SplitText-TS-TW.json");

    // Refuses safely when components.json is missing without --create
    const missingRes = setupReactBitsRegistry(tmpDir);
    assert.equal(missingRes.ok, false);
    assert.equal(missingRes.status, "missing_components_json");

    // Existing components.json gets additive update + backup, and second call is idempotent
    const compPath = path.join(tmpDir, "components.json");
    fs.writeFileSync(compPath, JSON.stringify({ style: "new-york", registries: { "@acme": "https://acme.test/{name}.json" } }, null, 2), "utf8");

    const dry = setupReactBitsRegistry(tmpDir, { dryRun: true });
    assert.equal(dry.ok, true);
    assert.equal(dry.status, "would_update");
    assert.equal(fs.existsSync(`${compPath}.react-bits.bak`), false);

    const applied = setupReactBitsRegistry(tmpDir);
    assert.equal(applied.ok, true);
    assert.equal(applied.status, "updated");
    assert.equal(fs.existsSync(`${compPath}.react-bits.bak`), true);

    const updatedJson = JSON.parse(fs.readFileSync(compPath, "utf8"));
    assert.equal(updatedJson.registries["@acme"], "https://acme.test/{name}.json");
    assert.equal(updatedJson.registries[REACT_BITS_REGISTRY_KEY], REACT_BITS_REGISTRY_URL);

    const second = setupReactBitsRegistry(tmpDir);
    assert.equal(second.ok, true);
    assert.equal(second.status, "already_configured");

    // CLI smoke test
    const cli = spawnSync(process.execPath, [path.join(PLUGIN_ROOT, "scripts", "react_bits.mjs"), "install-cmd", "Dither", "--dir", tmpDir, "--json"], {
      encoding: "utf8",
      shell: false
    });
    assert.equal(cli.status, 0, cli.stderr);
    const parsed = JSON.parse(cli.stdout);
    assert.equal(parsed.name, "Dither");
    assert.equal(parsed.recommended, "pnpm dlx shadcn@latest add @react-bits/Dither-TS-TW");
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
