# Windows Safe Cleanup: Safety Invariants & Edge Cases

## Table of Contents
1. [Zero-Touch OS & Volume-Root Boundary](#1-zero-touch-os--volume-root-boundary)
2. [PowerShell 5.1 NTFS ReparsePoint / Junction / Symlink Trap](#2-powershell-51-ntfs-reparsepoint--junction--symlink-trap)
3. [Hardlink Accounting (`nLinks > 1`) & Official Prune Commands](#3-hardlink-accounting-nlinks--1--official-prune-commands)
4. [Active-Process Locks, Dual-Timestamp `%TEMP%` Age Guard & `_MEI*`](#4-active-process-locks-dual-timestamp-temp-age-guard--_mei)
5. [UAC / Administrator Boundary](#5-uac--administrator-boundary)
6. [Real-World PowerShell 5.1 Pitfalls Guarded by Bundled Scripts](#6-real-world-powershell-51-pitfalls-guarded-by-bundled-scripts)
7. [Pre- & Post-Cleanup Protected-Path Verification Contract](#7-pre---post-cleanup-protected-path-verification-contract)

> **Portability Invariant:** Zero hardcoded usernames or drive letters. Always resolve paths dynamically via `$env:LOCALAPPDATA`, `$env:APPDATA`, `$env:USERPROFILE`, `$env:ProgramData`, `$env:TEMP`, `$env:SystemRoot`, `$env:SystemDrive`, `$env:ProgramFiles`, `${env:ProgramFiles(x86)}`, LocalLow (`Join-Path $env:USERPROFILE 'AppData\LocalLow'`), and fixed local drives (`Get-CimInstance Win32_LogicalDisk -Filter 'DriveType=3'`).

---

## 1. Zero-Touch OS & Volume-Root Boundary

Default safe cleanup **never deletes, modifies, or writes inside** `$env:SystemRoot`, OS-owned volume roots, or the Windows Registry. Hard-reject any resolved canonical path matching these boundaries before enumeration:

| Off-Limits Boundary | Owner | Failure Mode if Touched | Official Alternative (Separate User Action) |
| :--- | :--- | :--- | :--- |
| `$env:SystemRoot\WinSxS` | CBS / TrustedInstaller | Hardlink store backing `System32`/`SysWOW64`; raw deletion breaks bootability, `sfc`, and updates. | `DISM /Online /Cleanup-Image /StartComponentCleanup` only when servicing is idle. |
| `$env:SystemRoot\SoftwareDistribution` | `wuauserv` | Breaks staged/active updates, wipes update history/rollback, wedges cumulative updates. | Storage Sense / `cleanmgr` only when idle. |
| `$env:SystemRoot\CbsTemp`, `Logs\CBS` | `TiWorker` / CBS | Active servicing scratch space; deleting mid-transaction corrupts in-flight LCUs/SSUs. | OS post-servicing GC. |
| `$env:SystemRoot\System32\DriverStore` | PnP / SetupAPI | Breaks device re-enumeration, storage/BitLocker filter drivers, driver rollback. | Explicit `pnputil /enum-drivers` + user-approved `pnputil /delete-driver` (without `/force`). |
| `$env:SystemRoot\Installer` | Windows Installer (MSI) | Permanently breaks repair, patching, modification, and uninstall of Office/Adobe/VS/SQL. | Never delete manually. |
| `$env:SystemRoot\LastGood*`, `System32\config` | Kernel / Boot / SAM | Destroys boot fallback and live Registry hives. | Never touch. |
| `<FixedDrive>:\System Volume Information` | VSS / Kernel / BitLocker | Destroys System Restore points, VSS shadows, BitLocker/tracking metadata. | `vssadmin` / System Protection UI only. |
| `<FixedDrive>:\pagefile.sys`, `hiberfil.sys`, `swapfile.sys` | Memory Manager / Power | OOM crashes, lost Fast Startup image, UWP suspend failures. | System Properties / `powercfg` (user-controlled). |
| `<FixedDrive>:\$Recycle.Bin`, `Recovery`, `Windows.old` | Shell / WinRE / Setup | Users treat Recycle Bin as recoverable; raw SID deletion breaks `$I`/`$R` metadata; `Windows.old` holds OS rollback. | Explicit opt-in `Clear-RecycleBin` or Windows Storage settings only. |
| Windows Registry (`HKLM:\`, `HKCU:\`, `HKCR:\`, `HKU:\`) | OS / COM / AppX | Zero meaningful disk savings; breaks COM/MSI/AppX registrations. | **Strictly read-only.** |

### Read-Only Windows Update & Servicing Preflight

Before any cleanup, inspect read-only servicing indicators (automated inside `scripts/audit-windows-storage.ps1`):
- Running processes: `TiWorker`, `TrustedInstaller`, `MoUsoCoreWorker`, `wuauclt`, `UsoClient`, `dism`, `dismhost`, `SetupHost`, `msiexec`.
- CBS files: `%SystemRoot%\WinSxS\pending.xml`, `reboot.xml`, `cleanup.xml`.
- Reboot-pending registry keys:
  - `HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Component Based Servicing\RebootPending`
  - `HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Component Based Servicing\RebootInProgress`
  - `HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Component Based Servicing\PackagesPending`
  - `HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\WindowsUpdate\Auto Update\RebootRequired`
- `HKLM:\SYSTEM\CurrentControlSet\Control\Session Manager\PendingFileRenameOperations` (and `PendingFileRenameOperations2`): parse entries, strip `\??\` NT prefix, and **exclude every referenced path** from deletion (especially under `%TEMP%`).

If `ServicingActive` or `RebootPending` is true, warn the user to let updates finish and reboot first, skip elevated updater scripts, and strictly preserve `%TEMP%` age guards and pending-rename exclusions.

---

## 2. PowerShell 5.1 NTFS ReparsePoint / Junction / Symlink Trap

1. **PowerShell 5.1 `Remove-Item -Recurse` bug:** Traverses NTFS directory junctions (`IO_REPARSE_TAG_MOUNT_POINT`) and directory symlinks (`IO_REPARSE_TAG_SYMLINK`) and deletes files inside the external target directory before removing the link.
2. **.NET Framework 4.x `[IO.Directory]::Delete($path, $true)` trap:** Windows PowerShell 5.1 runs on .NET 4.x where recursive `Directory.Delete(path, true)` also descends through junctions into external targets.
3. **OneDrive Cloud Files & AppExecLinks:** Both set `[IO.FileAttributes]::ReparsePoint`. Blind descent hydrates cloud-only files or breaks MSIX execution aliases.

| Primitive | Follows Junctions? | PS 5.1 Safe? | Policy |
| :--- | :---: | :---: | :--- |
| `Remove-Item -Recurse` | YES (PS 5.1) | NO | **BANNED** on all cleanup paths |
| `[IO.Directory]::Delete($p, $true)` | YES (.NET 4.x) | NO | **BANNED** on all cleanup paths |
| `[IO.Directory]::Delete($p, $false)` | NO (`RemoveDirectoryW`) | YES | Safe for empty dirs or unlinking a verified junction stub |
| Manual Reparse-Checked Bottom-Up Walker | NO | YES (PS 5.1 & 7+) | **Canonical default** in `invoke-safe-cleanup.ps1` |

**Mandatory Walker Rules:**
- Walk every ancestor of the target root up to the drive root verifying `($attrs -band [IO.FileAttributes]::ReparsePoint) -eq 0`.
- During iterative stack enumeration, check `ReparsePoint` on every child directory and file; never descend into any ReparsePoint.
- Use `-LiteralPath` everywhere (paths with `[brackets]` break `-Path` wildcard matching).
- Prefix `\\?\` for local paths >= 248 characters to avoid .NET 4.x `MAX_PATH` failures.
- Delete individual files via `[IO.File]::Delete`, then delete empty subdirectories bottom-up via `[IO.Directory]::Delete($dir, $false)` (never deleting the cache root container itself).

---

## 3. Hardlink Accounting (`nLinks > 1`) & Official Prune Commands

Package stores (`uv`, `pnpm`, `bun`) deduplicate packages across projects via NTFS hardlinks:
- Summing `FileInfo.Length` reports **logical bytes**, not unique on-disk allocation. Deleting a cached file with `nLinks >= 2` frees **0 bytes** on disk.
- Raw-deleting `uv\cache` or `.pnpm-store` breaks store indexes and forces future installs to create unlinked duplicate copies.
- Always report **actual volume delta** (`AfterFreeBytes - BeforeFreeBytes` per fixed drive) alongside logical bytes removed.

| Toolchain | Mandatory Safe Action | Never Do |
| :--- | :--- | :--- |
| `uv` | `uv cache prune` (retains wheels linked by active venvs/MCPs) | Never run `uv cache clean` or raw-delete `%LOCALAPPDATA%\uv\cache` |
| `pnpm` | `pnpm store prune` | Never raw-delete active `.pnpm-store` / `pnpm\store` |
| `npm` | `npm cache clean --force` (or `npm cache verify`) | Never touch `%APPDATA%\npm` global shims or `.npmrc` |
| `bun` | `bun pm cache rm` or `%USERPROFILE%\.bun\install\cache` ONLY | Never touch `%USERPROFILE%\.bun\bin` or `install\global` |
| `pip` | `pip cache purge` or `%LOCALAPPDATA%\pip\cache` | Never touch `site-packages` or `.venv` |
| `go` | `go clean -cache` | Never auto-run `go clean -modcache` without opt-in |
| `nuget` | `dotnet nuget locals http-cache --clear` & `temp --clear` | Never wipe `.nuget\packages` without opt-in |
| `composer` | `composer clear-cache` or `%LOCALAPPDATA%\Composer\{files,repo}` | Never touch `%APPDATA%\Composer\auth.json` or `vendor` |
| `docker` | `docker builder prune` (opt-in only; WSL2 VHDX compaction is separate) | Never pass `--volumes` blindly; never raw-delete `*.vhdx` |

If `uv` or `pnpm` CLI is not found on PATH (and `uv` is not at `%USERPROFILE%\.local\bin\uv.exe`), `invoke-safe-cleanup.ps1` **refuses blind directory deletion** to protect hardlinked projects.

---

## 4. Active-Process Locks, Dual-Timestamp `%TEMP%` Age Guard & `_MEI*`

Unconditional `%TEMP%\*` deletion breaks live workloads:
- **Dual-timestamp age guard:** Check **both** `LastWriteTimeUtc <= CutoffUtc` **and** `CreationTimeUtc <= CutoffUtc` (default 2 hours). Unpacking an archive writes files with old archive `LastWriteTime` (e.g., 2023) but a brand-new `CreationTime` (seconds ago); checking both timestamps prevents breaking active extractions.
- **PyInstaller `_MEI*` directories:** One-file Python EXEs unpack runtime DLLs into `%TEMP%\_MEIxxxxxx`. Skip any `_MEI*` directory younger than **24 hours** (or containing any locked handle).
- **PendingFileRenameOperations:** Never delete any file or parent directory listed in `PendingFileRenameOperations` / `PendingFileRenameOperations2`.
- **Owning-app lock handling:** Never force-kill user browsers or apps. Report running lock holders upfront; skip locked files (`IOException` / `UnauthorizedAccessException`) cleanly and report `LockedOrSkippedMB`.

---

## 5. UAC / Administrator Boundary

1. Run **non-elevated by default**. Never bypass UAC or silently ignore `Access Denied`.
2. Machine-wide non-Windows browser updater caches (`G7_AdminBrowserUpdaters`) under `Program Files (x86)` / `Program Files` are strictly restricted to 4 exact subpaths:
   - `Google\GoogleUpdater\crx_cache`
   - `Google\Update\Download`
   - `Microsoft\EdgeUpdate\Download`
   - `BraveSoftware\Update\Download`
3. When non-elevated and the user opts into `G7`, pass `-GenerateAdminUpdaterScript <path>.ps1` to emit a standalone `#Requires -RunAsAdministrator` script that defaults to `-Mode DryRun`, enforces ReparsePoint checks, and touches zero `C:\Windows` paths.

---

## 6. Real-World PowerShell 5.1 Pitfalls Guarded by Bundled Scripts

- **Pure 7-bit ASCII `.ps1` files:** Prevents Windows PowerShell 5.1 ANSI/Windows-1252 misparsing of UTF-8 BOM-less punctuation.
- **Zero `Add-Type` / C# compilation:** Avoids `csc.exe` startup overhead and WDAC / Constrained Language Mode blocks.
- **Single-quoted `'$Recycle.Bin'`:** Double-quoted `"$drive\$Recycle.Bin"` expands `$Recycle` to empty string.
- **Empty Recycle Bin `desktop.ini`:** Ignores top-level 129-byte `desktop.ini` and only invokes `Clear-RecycleBin` on non-empty drives (avoids PS 5.1 errors on empty bins).
- **8.3 Short Path normalization (`JOHNDO~1`):** Expands short segments before deduplicating overlapping `%TEMP%` vs `%LOCALAPPDATA%\Temp` roots.
- **Async stdout/stderr reads on native commands:** Uses `System.Diagnostics.Process` with `ReadToEndAsync()` + timeout so `npm`/`uv`/`pnpm`/`go` cannot deadlock on 4 KB buffers or throw `NativeCommandError` on benign stderr warnings.

---

## 7. Pre- & Post-Cleanup Protected-Path Verification Contract

Every `invoke-safe-cleanup.ps1` run automatically:
1. Snapshots existing protected sentinels **before** the first deletion (Chromium `Local State`, `Login Data`, `Bookmarks`, `History`, `Extensions`, `IndexedDB`, `Local Storage`, `Network\Cookies`, `Service Worker\Database`; Firefox `places.sqlite`, `logins.json`, `key4.db`, `cert9.db`; IDE `User\settings.json`; `.bun\bin`, `.gemini\config`, `.claude\plugins`, `.ssh`, `ms-playwright\chromium*`, `WhatsApp\LocalState`, `CapCut\User Data\Projects`, `.cache\chroma\...\model.onnx`).
2. Captures `BEFORE` and `AFTER` `FreeSpace` on every fixed drive (`DriveType=3`).
3. Re-verifies every sentinel **after** cleanup, exiting with code `2` and `Status=FAIL` if any protected path went missing or was truncated to `0` bytes.
