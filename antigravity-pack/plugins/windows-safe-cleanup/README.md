# Windows Safe Cleanup — Audit-First Storage Cleaner Plugin

Portable, zero-dependency Windows 10/11 storage auditor and allowlist-only cache cleaner (`v1.0.0`, MIT) packaged as a standalone Google Antigravity plugin.

## What Is Included

- **1 Skill (`skills/windows-safe-cleanup/SKILL.md`)** + 2 progressive-disclosure references:
  - `references/safety-invariants.md` — Zero-touch `%SystemRoot%` / Registry boundary, PowerShell 5.1 NTFS ReparsePoint/junction safety, hardlink accounting (`uv`/`pnpm`/`bun`), dual-timestamp `%TEMP%` age + `_MEI*` + `PendingFileRenameOperations` guards, UAC Admin script separation, and protected-path verification contract.
  - `references/cache-allowlist-matrix.md` — Complete cross-app allowlist vs. protected-data matrix across Chromium & Gecko browsers, Electron/WebView2 apps (`WhatsApp`, `Discord`, `Slack`, `Teams`, `New Outlook`, `Zoom`, `Telegram`, `Spotify`, `Notion`, `Figma`, `Obsidian`), IDEs/AI tools (`VS Code`, `Cursor`, `Windsurf`, `Antigravity`, `JetBrains`), creative/GPU/gaming suites (`CapCut`, `Adobe`, `Resolve`, `OBS`, `NVIDIA`, `AMD`, `Intel`, `Steam`, `Epic`, `Battle.net`), and developer toolchains (`uv`, `pnpm`, `npm`, `bun`, `pip`, `go`, `nuget`, `composer`, `cargo`, `electron`, MCP browser cache subdirs).
- **2 Pure 7-Bit ASCII PowerShell 5.1+ / 7+ Scripts (`skills/windows-safe-cleanup/scripts/`)**:
  - `audit-windows-storage.ps1` — 100% read-only multi-drive (`DriveType=3`) auditor emitting Table or JSON reports with `ServicingStatus`, `RunningLockHolders`, `G1–G7` allowlisted MB, `RecycleBin`, `ReviewOnly_ProfileHogs`, and `ReviewOnly_LargeFolders`.
  - `invoke-safe-cleanup.ps1` — `DryRun`-default allowlist-only cleaner with hardcoded `Assert-SafeTargetPath` Zero-Touch Guard, manual ReparsePoint-safe bottom-up walker (never `Remove-Item -Recurse`), official hardlink-safe prune commands (`uv cache prune`, `pnpm store prune`, `npm cache clean --force`, `go clean -cache`), standalone elevated script generator (`-GenerateAdminUpdaterScript`), and before/after `ProtectedPathIntegrity` sentinel verification (exit code `2` on any protected-path regression).

## Quick CLI Usage (Windows 10 / 11)

```powershell
# 1. Read-only multi-drive audit (deletes nothing)
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "$env:USERPROFILE\.gemini\config\plugins\windows-safe-cleanup\skills\windows-safe-cleanup\scripts\audit-windows-storage.ps1" -OutputFormat Table

# 2. Safe DryRun simulation (default mode; deletes nothing)
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "$env:USERPROFILE\.gemini\config\plugins\windows-safe-cleanup\skills\windows-safe-cleanup\scripts\invoke-safe-cleanup.ps1" -Mode DryRun -Groups G1_Browsers,G2_TempAndLogs,G3_AppWebViewAndElectron,G4_CreativeAndGpuUser,G5_DevPackageCaches

# 3. Execute ONLY explicitly approved groups (+ optional Admin updater script generator for G7)
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "$env:USERPROFILE\.gemini\config\plugins\windows-safe-cleanup\skills\windows-safe-cleanup\scripts\invoke-safe-cleanup.ps1" -Mode Execute -Groups G1_Browsers,G2_TempAndLogs,G3_AppWebViewAndElectron,G4_CreativeAndGpuUser,G5_DevPackageCaches -GenerateAdminUpdaterScript "$env:USERPROFILE\clean-browser-updaters-admin.ps1"
```

## Licensing

Licensed under the **MIT License** (`LICENSE`).
