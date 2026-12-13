import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const PLUGIN_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SKILL_DIR = path.join(PLUGIN_ROOT, "skills", "windows-safe-cleanup");
const AUDIT_SCRIPT = path.join(SKILL_DIR, "scripts", "audit-windows-storage.ps1");
const CLEAN_SCRIPT = path.join(SKILL_DIR, "scripts", "invoke-safe-cleanup.ps1");

test("manifest, logo, MIT LICENSE, README, SKILL.md, references, and PowerShell scripts are valid and portable", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(PLUGIN_ROOT, "plugin.json"), "utf8"));
  assert.equal(manifest.name, "windows-safe-cleanup");
  assert.equal(manifest.version, "1.0.0");
  assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, manifest.logo)), "logo exists");
  assert.ok(
    Array.isArray(manifest.suggestedPrompts) && manifest.suggestedPrompts.length <= 3,
    "at most 3 suggestedPrompts"
  );

  for (const rel of [
    "LICENSE",
    "README.md",
    "assets/logo.svg",
    "skills/windows-safe-cleanup/SKILL.md",
    "skills/windows-safe-cleanup/references/safety-invariants.md",
    "skills/windows-safe-cleanup/references/cache-allowlist-matrix.md",
    "skills/windows-safe-cleanup/scripts/audit-windows-storage.ps1",
    "skills/windows-safe-cleanup/scripts/invoke-safe-cleanup.ps1"
  ]) {
    assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, rel)), `missing ${rel}`);
  }

  const licenseText = fs.readFileSync(path.join(PLUGIN_ROOT, "LICENSE"), "utf8");
  assert.match(licenseText, /MIT License/);

  const skillText = fs.readFileSync(path.join(SKILL_DIR, "SKILL.md"), "utf8");
  const match = skillText.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  assert.ok(match, "SKILL.md has YAML frontmatter");
  assert.match(match[1], /^name:\s*windows-safe-cleanup\s*$/m);
  assert.match(match[1], /^description:\s*Use when\b/m);

  // Scripts must be pure 7-bit ASCII (Windows PowerShell 5.1 safety) and contain zero hardcoded personal paths.
  for (const scriptPath of [AUDIT_SCRIPT, CLEAN_SCRIPT]) {
    const rawBytes = fs.readFileSync(scriptPath);
    for (let i = 0; i < rawBytes.length; i++) {
      assert.ok(rawBytes[i] <= 127, `${path.basename(scriptPath)} contains non-ASCII byte at offset ${i}`);
    }
    const text = rawBytes.toString("ascii");
    assert.match(text, /^#Requires -Version 5\.1/m);
    assert.equal(/\b(MEHEDI|xampp|VoiceClone|AIELTS|MHScrm)\b/i.test(text), false, "no hardcoded personal paths");
  }
});

test("PowerShell 5.1 AST parse and read-only audit/DryRun smoke checks succeed on Windows", (t) => {
  if (process.platform !== "win32") {
    t.skip("Windows PowerShell 5.1 runtime checks apply on Windows hosts only");
    return;
  }

  const parseCmd = [
    "$ErrorActionPreference = 'Stop';",
    `foreach ($f in @('${AUDIT_SCRIPT.replaceAll("'", "''")}', '${CLEAN_SCRIPT.replaceAll("'", "''")}')) {`,
    "  $tok = $null; $err = $null;",
    "  [void][System.Management.Automation.Language.Parser]::ParseFile($f, [ref]$tok, [ref]$err);",
    "  if ($err.Count -gt 0) { throw ('Parse errors in ' + $f + ': ' + ($err | ForEach-Object { $_.Message } | Out-String)) }",
    "}",
    "Write-Output 'AST_OK'"
  ].join(" ");

  const astRes = spawnSync("powershell.exe", ["-NoProfile", "-Command", parseCmd], {
    encoding: "utf8",
    shell: false
  });
  assert.equal(astRes.status, 0, astRes.stderr || astRes.stdout);
  assert.match(astRes.stdout, /AST_OK/);

  const auditRes = spawnSync(
    "powershell.exe",
    ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", AUDIT_SCRIPT, "-OutputFormat", "Json", "-SkipLargeFolderScan"],
    { encoding: "utf8", shell: false, maxBuffer: 20 * 1024 * 1024 }
  );
  assert.equal(auditRes.status, 0, auditRes.stderr || auditRes.stdout);
  const auditJson = JSON.parse(auditRes.stdout);
  assert.equal(auditJson.ReadOnly, true);
  assert.ok(Array.isArray(auditJson.Drives) && auditJson.Drives.length >= 1, "discovered at least 1 fixed drive");
  assert.equal(auditJson.Groups.length, 7);

  const dryRes = spawnSync(
    "powershell.exe",
    [
      "-NoProfile",
      "-ExecutionPolicy",
      "Bypass",
      "-File",
      CLEAN_SCRIPT,
      "-Mode",
      "DryRun",
      "-Groups",
      "G4_CreativeAndGpuUser",
      "-OutputFormat",
      "Json"
    ],
    { encoding: "utf8", shell: false, maxBuffer: 20 * 1024 * 1024 }
  );
  assert.equal(dryRes.status, 0, dryRes.stderr || dryRes.stdout);
  const dryJson = JSON.parse(dryRes.stdout);
  assert.equal(dryJson.Mode, "DryRun");
  assert.ok(
    dryJson.ProtectedPathIntegrity.Status === "PASS" || dryJson.ProtectedPathIntegrity.Status === "PASS_NONE_PRESENT",
    `expected PASS integrity, got ${dryJson.ProtectedPathIntegrity.Status}`
  );
});
