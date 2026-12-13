---
name: windows-safe-cleanup
description: Use when a Windows 10 or Windows 11 device is low on disk space, drives are filling up, or the user asks to clean junk, temporary files, browser caches, app caches, or developer caches without risking OS files, installed software, logins, or personal data.
---

# Windows Safe Cleanup

Safely audit and reclaim disk space on **any Windows 10/11 device** across all fixed drives using a strict **allowlist-only, read-only-first, zero-OS-touch** pipeline.

**Core principle:** Violating the letter of a safety boundary is violating the spirit of safe cleanup. Never delete outside verified, regenerable cache paths; never touch `%SystemRoot%` or installed software; never execute deletions without an audit and explicit user approval.

## When NOT to Use

- OS servicing (`DISM`, `WinSxS`, `SoftwareDistribution`, `DriverStore`, `hiberfil.sys`, `pagefile.sys`) — handle separately only when explicitly requested and after confirming Windows Update servicing is idle.

## Iron Rules (Non-Negotiable)

1. **Audit First, Confirm Before Delete:** Run the read-only auditor and dry-run preview before deleting any byte. Even if the user is in a rush, present exact per-group sizes and wait for explicit group approval.
2. **Zero-Touch OS Boundary:** Never modify `%SystemRoot%`, `System Volume Information`, `pagefile.sys`, `hiberfil.sys`, `swapfile.sys`, `Windows.old`, `Recovery`, or Windows Registry.
3. **Zero-Touch Software, Logins, AI Models & Personal Data:** Never touch installed binaries, browser profiles/auth (`Local State`, `Login Data`, `Cookies`, `Bookmarks`, `History`, `Extensions`, `IndexedDB`, `Local Storage`, `Sessions`, `Service Worker\Database`, Firefox Roaming), messaging/creative user data (`WhatsApp\LocalState`, `Telegram\tdata` root, `CapCut\Apps` & `Projects`, Adobe presets, Resolve DBs), IDE/agent configs (`.gemini\config`, `.claude\plugins`, `.claude-mem`, `.bun\bin`), Playwright runtimes (`ms-playwright\*`), local AI models (`.cache\chroma`, `.cache\huggingface`, `.ollama\models`), DBs (`PostgreSQL`, `mysql\data`), or personal folders. See [references/cache-allowlist-matrix.md](./references/cache-allowlist-matrix.md).
4. **Hardlink-Safe Official Prune Commands:** Use **`uv cache prune`** (never `uv cache clean` or raw delete) and **`pnpm store prune`**. Never raw-delete `.bun` root (only `.bun\install\cache`). Report `uv`/`pnpm` sizes as logical upper bounds and track retained hardlinks separately from locked files.
5. **PowerShell 5.1 ReparsePoint Safety:** Never use `Remove-Item -Recurse` or `[IO.Directory]::Delete($p, $true)` (both traverse NTFS junctions on PS 5.1 / .NET 4.x). Always use the bundled scripts.
6. **Mandatory `%TEMP%` Age Guard:** Enforce dual-timestamp filtering (`LastWriteTimeUtc` AND `CreationTimeUtc` >= 2h), skip PyInstaller `_MEI*` `< 24h`, and exclude `PendingFileRenameOperations` paths.
7. **Strict UAC Separation:** Run non-elevated by default; never bypass UAC. For `G7` browser updater caches under `Program Files (x86)`, generate the auditable Admin script for manual review.

## Required Workflow

1. **Audit (read-only)** across all fixed drives; inspect `ServicingStatus` & `RunningLockHolders`.
2. **Present Plan** with exact MB per group (`G1–G7`, `RecycleBin`), hardlink caveat for `G5`, and `ReviewOnly_LargeFolders` / `ReviewOnly_ProfileHogs` (never auto-cleaned).
3. **Wait for Approval** — stop until the user explicitly selects group IDs.
4. **Dry-Run then Execute** approved groups via `powershell.exe` (never bare script paths).
5. **Verify & Report** `BEFORE`/`AFTER` free GB per drive, freed vs locked/retained MB, and `ProtectedPathIntegrity = PASS`.

```powershell
# 1. Read-only audit (Table or Json)
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "<skill-dir>\scripts\audit-windows-storage.ps1" -OutputFormat Table

# 4a. Dry-run preview (default mode; deletes nothing)
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "<skill-dir>\scripts\invoke-safe-cleanup.ps1" -Mode DryRun -Groups G1_Browsers,G2_TempAndLogs,G3_AppWebViewAndElectron,G4_CreativeAndGpuUser,G5_DevPackageCaches

# 4b. Execute ONLY user-approved groups (+ optional G7 Admin script generator)
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "<skill-dir>\scripts\invoke-safe-cleanup.ps1" -Mode Execute -Groups <APPROVED_GROUPS> -GenerateAdminUpdaterScript "$env:USERPROFILE\clean-browser-updaters-admin.ps1"
```

## Cleanup Groups

| Group | Scope (Strict Allowlist Only) | Default |
| :--- | :--- | :---: |
| `G1_Browsers` | Chromium (Chrome/Edge/Brave/Vivaldi/Opera/Arc) & Gecko (Firefox/Waterfox/Zen/LibreWolf) pure caches | Safe |
| `G2_TempAndLogs` | User `%TEMP%` (`>= 2h`, skips `_MEI*` `< 24h` & pending renames), CrashDumps, WER, UWP `TempState` | Safe |
| `G3_AppWebViewAndElectron` | IDE, Electron, WebView2 (`EBWebView`), Slack/Discord/Teams/Outlook/Zoom/Telegram/Steam/Epic pure caches | Safe |
| `G4_CreativeAndGpuUser` | User NVIDIA/AMD/Intel/D3D shaders, NVIDIA `CefCache`, CapCut `Cache`/`netlog`, Adobe Media/CameraRaw/dunamis, Resolve/OBS logs | Safe |
| `G5_DevPackageCaches` | `uv cache prune`, `pnpm store prune`, `npm`, `go`, `pip`, `.bun\install\cache`, `yarn`, `nuget`, `composer`, `cargo` cache, `electron`, MCP browser cache subdirs *(hardlink upper bound)* | Safe |
| `G6_OptionalServiceWorker` | Chromium & WebView2 `Service Worker\CacheStorage` & `ScriptCache` ONLY (never `Database`) | Opt-In |
| `G7_AdminBrowserUpdaters` | Exact 4 `Program Files (x86)` GoogleUpdater/EdgeUpdate/BraveUpdate cache paths | Admin Opt-In |
| `RecycleBin` | Current user's `$Recycle.Bin` on non-empty fixed drives | Opt-In |
| `ReviewOnly_*` | Non-system drive folders `>= 1 GB` + system-drive AI models/VHDX/media transfers | Audit Only |

## Required Output Structure

Always include these 5 sections in order:
1. **Drive & Servicing Snapshot** (fixed drives `BEFORE` free GB, `ServicingActive`/`RebootPending`, running lock holders).
2. **Protected Boundary Statement** (zero `%SystemRoot%` touches; protected logins, configs, AI models, DBs, personal data).
3. **Per-Group Breakdown** (exact MB per group, `G5` hardlink note, `ReviewOnly` items separated).
4. **Execution Results** (`BEFORE` vs `AFTER` free GB per drive, freed vs locked/retained/deferred MB, Admin script path if `G7`).
5. **Post-Cleanup Integrity Verdict** (`ProtectedPathIntegrity`: `Status`, `Checked`, `Intact`, `MissingCount = 0`).

## Rationalizations to Reject

| Excuse | Reality |
| :--- | :--- |
| "User is in a rush, skip audit/confirmation" | A 15-second read-only audit prevents permanent loss of logins, drafts, or active work. |
| "`C:\Windows\Temp` or `SoftwareDistribution` is junk" | Violates zero-OS boundary and can wedge pending Windows Updates (`TiWorker`). |
| "`uv cache clean` frees more than `uv cache prune`" | Breaks/forces re-downloads for active hardlinked venvs/MCPs. Always use `prune`. |
| "HuggingFace/Chroma/Playwright files are just caches" | Re-downloading multi-GB weights or breaking offline MCPs without consent is destructive. |
| "`Remove-Item -Recurse` is fine" | Follows NTFS junctions on PS 5.1 and wipes linked targets. Use bundled scripts only. |
| "Wipe all of `%TEMP%`" | Breaks active installers, `_MEI*`, and `PendingFileRenameOperations`. Enforce 2h age guard. |
| "Exit 0 means nothing broke" | Always verify and report `ProtectedPathIntegrity`. |

## Red Flags — STOP Immediately

- Any command referencing `%SystemRoot%`, `C:\Windows`, `DISM`, `pnputil`, `powercfg /h`, `pagefile.sys`, or `Remove-Item -Recurse`.
- Deleting inside `node_modules`, `.venv`, `LocalState`, `Projects`, `steamapps`, `.cache\huggingface`, `.cache\chroma`, or `Service Worker\Database` without explicit per-item approval.
- Running `-Mode Execute` before explicit group confirmation.

## References

- [references/safety-invariants.md](./references/safety-invariants.md) — OS boundary, PS 5.1 junction trap, hardlink accounting, `%TEMP%`/`_MEI*`/`PFRO` guards, UAC boundary, integrity contract.
- [references/cache-allowlist-matrix.md](./references/cache-allowlist-matrix.md) — Full cross-app allowlist vs protected-data matrix.
