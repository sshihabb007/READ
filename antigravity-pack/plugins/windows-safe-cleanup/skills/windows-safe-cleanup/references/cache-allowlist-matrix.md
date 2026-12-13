# Universal Windows Cross-App Cache Allowlist vs. Protected Data Matrix

**Safety Tiers:**
- **`AUTO`** = Pure regenerable cache inside default groups `G1–G5` (close owning app for 100% unlock; zero login/data loss).
- **`CMD`** = Official hardlink/index-aware prune command in `G5` (never raw-deleted when CLI absent for `uv`/`pnpm`).
- **`OPT-IN`** = Safe regenerable cache requiring explicit opt-in (`G6` Service Worker caches, `RecycleBin`).
- **`ADMIN-SCRIPT`** = Non-Windows `Program Files (x86)` browser updater cache (`G7`); use `-GenerateAdminUpdaterScript` if non-elevated.
- **`REVIEW`** = Never auto-deleted; surface size read-only and require explicit per-item user approval.

> **Universal Chromium Pure-Cache Set (`<CHROMIUM_CACHE>`):**
> - **Profile-level** (iterate `Default`, `Profile *`, `Guest Profile`, `System Profile` — never hardcode only `Default`):
>   `Cache`, `Code Cache`, `GPUCache`, `DawnCache`, `DawnGraphiteCache`, `DawnWebGPUCache`, `Media Cache`, `Shared Dictionary`.
> - **Root-level:** `GrShaderCache`, `GraphiteDawnCache`, `ShaderCache`, `Crashpad\reports`, `BrowserMetrics`.
> - **Opt-In (`G6`):** `Service Worker\CacheStorage`, `Service Worker\ScriptCache`.
>
> **Universal Chromium Strictly Protected Set (`<CHROMIUM_PROTECTED>` — NEVER TOUCH):**
> - **Root-level:** `Local State` *(contains DPAPI `os_crypt.encrypted_key` — deleting permanently breaks decryption of all saved passwords and cookies!)*, `First Run`.
> - **Profile-level:** `Login Data`, `Login Data For Account`, `Cookies`, `Network\`, `Bookmarks`, `Bookmarks.bak`, `History`, `Favicons`, `Web Data`, `Preferences`, `Secure Preferences`, `Extensions\`, `Local Extension Settings\`, `Sync Extension Settings\`, `Extension State\`, `IndexedDB\`, `Local Storage\`, `Session Storage\`, `Sessions\`, `Service Worker\Database\`, `databases\`, `File System\`, `Storage\`, `Sync Data\`.

---

## 1. Browsers (`G1_Browsers`, `G6_OptionalServiceWorker`, `G7_AdminBrowserUpdaters`)

| Browser | Base Root(s) | Allowlisted Pure Caches | Tier | Strictly Protected (NEVER Touch) |
| :--- | :--- | :--- | :---: | :--- |
| **Google Chrome** *(Stable/Beta/Dev/Canary)* | `%LOCALAPPDATA%\Google\Chrome*\User Data` | `<CHROMIUM_CACHE>` (`G1`); `Service Worker\CacheStorage` & `ScriptCache` (`G6`) | `AUTO` / `OPT-IN` (`G7` for `Program Files (x86)\Google\GoogleUpdater\crx_cache` & `Update\Download`) | `<CHROMIUM_PROTECTED>` |
| **Microsoft Edge** *(Stable/Beta/Dev/Canary)* | `%LOCALAPPDATA%\Microsoft\Edge*\User Data` | `<CHROMIUM_CACHE>` (`G1`); `Service Worker\CacheStorage` & `ScriptCache` (`G6`) | `AUTO` / `OPT-IN` (`G7` for `Program Files (x86)\Microsoft\EdgeUpdate\Download`) | `<CHROMIUM_PROTECTED>`, `Collections\` |
| **Brave** | `%LOCALAPPDATA%\BraveSoftware\Brave-Browser\User Data` | `<CHROMIUM_CACHE>` (`G1`); `Service Worker\CacheStorage` & `ScriptCache` (`G6`) | `AUTO` / `OPT-IN` (`G7` for `Program Files (x86)\BraveSoftware\Update\Download`) | `<CHROMIUM_PROTECTED>`, Rewards/Wallet state |
| **Opera / Opera GX** | Cache: `%LOCALAPPDATA%\Opera Software\Opera*Stable`<br>Profile: `%APPDATA%\Opera Software\Opera*Stable` | `<CHROMIUM_CACHE>` under **`%LOCALAPPDATA%` ONLY** | `AUTO` | Entire **`%APPDATA%\Opera Software\...`** profile (`<CHROMIUM_PROTECTED>`, Wand, Workspaces, Speed Dial) |
| **Vivaldi / Chromium** | `%LOCALAPPDATA%\Vivaldi\User Data`, `%LOCALAPPDATA%\Chromium\User Data` | `<CHROMIUM_CACHE>` (`G1`); `G6` SW caches | `AUTO` / `OPT-IN` | `<CHROMIUM_PROTECTED>`, Vivaldi `Notes`, `Calendar`, `Contacts`, `Mail\` |
| **Arc (Windows MSIX)** | `%LOCALAPPDATA%\Packages\TheBrowserCompany.Arc_*\LocalCache\Local\Arc\User Data` | `<CHROMIUM_CACHE>` inside `User Data` | `AUTO` | `<CHROMIUM_PROTECTED>`, `StorableSidebar.json` & `*.json` (Spaces/pinned tabs) |
| **Firefox & Gecko Forks** *(Waterfox, Zen, LibreWolf)* | Cache: `%LOCALAPPDATA%\Mozilla\Firefox\Profiles\*`<br>Profile: `%APPDATA%\Mozilla\Firefox\Profiles\*` | Under **`%LOCALAPPDATA%` ONLY**: `cache2\`, `startupCache\`, `jumpListCache\`, `thumbnails\`, `shader-cache\` | `AUTO` | Entire **`%APPDATA%\Mozilla\Firefox\Profiles\*`** (`places.sqlite`, `logins.json`, `key4.db`, `cert9.db`, `cookies.sqlite`, `prefs.js`, `sessionstore*`, `extensions\`, `storage\`, `profiles.ini`) |

---

## 2. Communication, Productivity & Electron / WebView2 Apps (`G3_AppWebViewAndElectron`)

| Application | Base Root(s) | Allowlisted Pure Caches | Tier | Strictly Protected (NEVER Touch) |
| :--- | :--- | :--- | :---: | :--- |
| **WhatsApp Desktop (UWP/WebView2)** | `%LOCALAPPDATA%\Packages\5319275A.WhatsAppDesktop_*` | `TempState\` (`G2`, >= 2h), `LocalCache\EBWebView` & `LocalCache\Local\EBWebView` `<CHROMIUM_CACHE>` (`G3`), `Service Worker\CacheStorage`/`ScriptCache` (`G6`) | `AUTO` / `OPT-IN` (`LocalState\*\transfers` = `REVIEW` ONLY) | **`LocalState\`** (`messages.db`, `sessions\*.db*`, `transfers` media), `EBWebView\<Profile>\<CHROMIUM_PROTECTED>`, `RoamingState\` |
| **Discord** *(Stable/PTB/Canary)* | `%APPDATA%\discord*` | `<CHROMIUM_CACHE>` | `AUTO` | `%LOCALAPPDATA%\Discord\app-*` (binaries), `<CHROMIUM_PROTECTED>`, `settings.json` |
| **Slack** | `%APPDATA%\Slack` (+ MSIX `LocalCache\Roaming\Slack`) | `<CHROMIUM_CACHE>`, `logs\` | `AUTO` | `%LOCALAPPDATA%\slack\app-*` (binaries), `<CHROMIUM_PROTECTED>`, `storage\`, `root-state.json` |
| **Microsoft Teams (New & Classic)** | MSIX: `%LOCALAPPDATA%\Packages\MSTeams_*\LocalCache\Microsoft\MSTeams`<br>Classic: `%APPDATA%\Microsoft\Teams` | New: `EBWebView\<Profile>\<CHROMIUM_CACHE>`, `Logs\`<br>Classic: `Cache\`, `Code Cache\`, `GPUCache\`, `tmp\` | `AUTO` | Never wipe entire `EBWebView`; protect `<CHROMIUM_PROTECTED>`, `WebStorage\`, `settings.json`, binaries |
| **New Outlook (`Olk`)** | `%LOCALAPPDATA%\Microsoft\Olk` (+ MSIX `Microsoft.OutlookForWindows_*`) | `EBWebView\<Profile>\<CHROMIUM_CACHE>`, `Logs\` | `AUTO` | Never wipe entire `EBWebView`; protect `<CHROMIUM_PROTECTED>`, `Attachments\` |
| **Zoom** | `%APPDATA%\Zoom` | `logs\`, `data\WebView2\EBWebView\Default\<CHROMIUM_CACHE>` | `AUTO` | **`%APPDATA%\Zoom\bin\`** *(installed Zoom executables live here!)*, `data\*.enc.db`, virtual backgrounds |
| **Telegram Desktop** | `%APPDATA%\Telegram Desktop\tdata` | `user_data\cache\`, `user_data\media_cache\` | `AUTO` | **`tdata\` root auth files** (`D877F783D5D3EF8C*`, `key_datas`, `settings*`, `usertag`, `maps`) |
| **Spotify** | `%LOCALAPPDATA%\Spotify`, `%APPDATA%\Spotify` | `%LOCALAPPDATA%\Spotify\Data\`, `Browser\<CHROMIUM_CACHE>` | `AUTO` (`Storage\` = `REVIEW` offline songs) | `%APPDATA%\Spotify\Users\`, `prefs`, `Browser\<CHROMIUM_PROTECTED>` |
| **Notion / Figma / Obsidian / Postman / Claude Desktop** | `%APPDATA%\{Notion,Figma,obsidian,Postman,Claude}` | `<CHROMIUM_CACHE>` | `AUTO` | `notion.db*`, `obsidian.json` & all Vaults, `Figma\app-*`, `<CHROMIUM_PROTECTED>`, `settings.json` |

---

## 3. IDEs & AI Agent Tooling (`G3_AppWebViewAndElectron`, `G5_DevPackageCaches`)

| Application | Base Root(s) | Allowlisted Pure Caches | Tier | Strictly Protected (NEVER Touch) |
| :--- | :--- | :--- | :---: | :--- |
| **VS Code / Insiders / Cursor / Windsurf / Antigravity IDE** | `%APPDATA%\{Code,Code - Insiders,Cursor,Windsurf,Antigravity,Antigravity IDE}` | `<CHROMIUM_CACHE>`, `CachedData\`, `CachedExtensionVSIXs\`, `logs\` | `AUTO` | `User\` (`settings.json`, `keybindings.json`, `snippets\`, `globalStorage\state.vscdb`, `workspaceStorage\`, `History\`), `<CHROMIUM_PROTECTED>`, installed `extensions\` |
| **JetBrains IDEs & Android Studio** | Cache: `%LOCALAPPDATA%\JetBrains\*`<br>Config: `%APPDATA%\JetBrains\*` | `%LOCALAPPDATA%\JetBrains\*\log\`, `tmp\` (`AUTO`); `caches\`/`index\` (`REVIEW` — triggers re-index) | `AUTO` / `REVIEW` | Entire **`%APPDATA%\JetBrains\*`** (`options\`, `plugins\`, `scratches\`, licenses), `Toolbox\apps\` |
| **`.gemini` / `.claude` / Local AI Models** | `%USERPROFILE%\.gemini`, `%USERPROFILE%\.claude`, `%USERPROFILE%\.cache` | `.gemini\antigravity\cache\`, `.gemini\tmp\` (age > 2h), `.claude\debug\` (age > 7d) | `AUTO` (old conversations/brains = `REVIEW` ONLY) | `.gemini\{config,bin,antigravity\brain,conversations,plugin_data}`, `.claude\{plugins,skills,settings*.json,projects}`, `.claude-mem\`, **ALL AI/ML models**: `.cache\{chroma,huggingface,torch,whisper}`, `.ollama\models`, `.lmstudio\models` |

---

## 4. Creative, Media, GPU, Gaming & OEM (`G4_CreativeAndGpuUser`, `G3`)

| Application | Allowlisted Pure Caches | Tier | Strictly Protected (NEVER Touch) |
| :--- | :--- | :---: | :--- |
| **CapCut** | `%LOCALAPPDATA%\CapCut\User Data\{Cache,TTNet\netlog,Log,Crash}` | `AUTO` | **`CapCut\Apps\`** *(binaries!)*, **`User Data\Projects\`**, `CapCut Drafts\`, `Config\` |
| **Adobe Creative Cloud** | `%APPDATA%\Adobe\Common\{Media Cache,Media Cache Files,Peak Files}`, `%APPDATA%\com.adobe.dunamis`, `%LOCALAPPDATA%\Adobe\{CameraRaw\Cache,CameraRaw\Cache2,Logs}`, `%APPDATA%\Adobe\Logs` | `AUTO` | `Presets\`, `Settings\`, `Plug-ins\`, `CEP`/`UXP`, `%ProgramData%\Adobe\{SLStore,Adobe PCD}` (licensing), `.prproj`/`.psd`/`.ai`/`.aep` |
| **DaVinci Resolve / Blender / OBS** | Resolve `Support\logs\`, Blender `Cache\`, OBS `logs\` & `crashes\` | `AUTO` (`CacheClip` = `REVIEW`) | `Resolve Disk Database\`, `Configs\`, `LUT\`, `obs-studio\basic\` (scenes & stream profiles) |
| **Foxit PDF / Acrobat** | Downloaded updater `.fzip`/`.msp` staging files inside `Foxit*\Install\` or `Updater\` (`REVIEW` or `AUTO` when closed) | `REVIEW` / `AUTO` | Installed plugins, `Signatures\`, digital certs, preferences |
| **NVIDIA / AMD / Intel GPU User Caches** | `%LOCALAPPDATA%\{D3DSCache,Microsoft\DirectX Shader Cache}`, `NVIDIA\{DXCache,GLCache}`, `NVIDIA Corporation\{NV_Cache,NVIDIA App\CefCache,NVIDIA GeForce Experience\CefCache}`, `LocalLow\NVIDIA\PerDriverVersion\DXCache`, `%APPDATA%\NVIDIA\ComputeCache`, `AMD\{DxCache,DxcCache,GLCache,VkCache}`, `Intel\ShaderCache`, `LocalLow\Intel\ShaderCache` | `AUTO` (`%ProgramData%\NVIDIA*\ota-artifacts`, `Downloader`, & `%SystemDrive%\AMD` = `REVIEW` only when no installer active) | `%SystemRoot%\System32\DriverStore`, `%ProgramData%\NVIDIA Corporation\Drs\`, ShadowPlay/ReLive recordings |
| **Steam / Epic / Battle.net** | `%LOCALAPPDATA%\Steam\htmlcache\{Cache,Code Cache,GPUCache}`, `%LOCALAPPDATA%\EpicGamesLauncher\Saved\webcache*\{Cache,Code Cache,GPUCache}`, `%LOCALAPPDATA%\Battle.net\{Cache,BrowserCache,Logs}` | `AUTO` | **`steamapps\`**, **`userdata\`**, `config\loginusers.vdf`, Epic `Data\Manifests\`, Battle.net `Agent\product.db` |
| **ASUS Armoury Crate** | `%LOCALAPPDATA%\ASUS\Armoury Crate\Logs\` (`AUTO`); `%ProgramData%\ASUS\ARMOURY CRATE Diagnosis\` (logs only — `REVIEW` / manual Admin) | `AUTO` / `REVIEW` | Service binaries, fan/power/Aura profiles |

---

## 5. Developer Toolchains, MCP Caches & Project Workspaces (`G5_DevPackageCaches`)

| Toolchain / Scope | Allowlisted Pure Cache / Command | Tier | Strictly Protected (NEVER Touch) |
| :--- | :--- | :---: | :--- |
| **`uv`** | `uv cache prune` (checks PATH and `%USERPROFILE%\.local\bin\uv.exe`) | `CMD` | Never `uv cache clean`, never raw-delete `%LOCALAPPDATA%\uv\cache`, never touch managed Pythons/tools |
| **`pnpm`** | `pnpm store prune` | `CMD` | Never raw-delete active hardlinked store; keep global bin shims |
| **`npm`** | `npm cache clean --force` (fallback `%LOCALAPPDATA%\npm-cache` if CLI absent) | `CMD` | `%APPDATA%\npm` global CLIs, `.npmrc` |
| **`go`** | `go clean -cache` | `CMD` | `%USERPROFILE%\go\bin`, `go\src`, `GOMODCACHE` (opt-in only) |
| **`bun`** | `%USERPROFILE%\.bun\install\cache` ONLY (or `bun pm cache rm`) | `AUTO` / `CMD` | **`%USERPROFILE%\.bun\bin\`**, `install\global\` |
| **`pip` / `yarn` / `nuget` / `composer` / `cargo` / `node-gyp` / `TypeScript`** | `%LOCALAPPDATA%\{pip\cache,Yarn\Cache,NuGet\v3-cache,NuGet\plugins-cache,Composer\files,Composer\repo,TypeScript,node-gyp\Cache}`, `%USERPROFILE%\.cargo\registry\cache` | `AUTO` | `site-packages`, `.venv`, `.nuget\packages`, `%APPDATA%\Composer\auth.json`, `.cargo\bin`, `.rustup`, `.gradle\gradle.properties`, `.m2\settings.xml` |
| **`electron` / `MCP browser profile caches`** | `%LOCALAPPDATA%\electron\Cache`, `%LOCALAPPDATA%\electron-builder\Cache`, Chromium cache subdirs ONLY inside `%USERPROFILE%\.cache\chrome-devtools-mcp` & `%LOCALAPPDATA%\ms-playwright-mcp` | `AUTO` | **`%LOCALAPPDATA%\ms-playwright\{chromium*,firefox*,webkit*,ffmpeg*}`** (installed browser runtimes), MCP `Local State`/cookies, **all ONNX/ML models** |
| **Docker Desktop** | `docker builder prune` (opt-in `REVIEW`; WSL2 `.vhdx` compaction is a separate offline user step) | `REVIEW` | Never `--volumes` blindly; never raw-delete `*.vhdx` |
| **User Code Workspaces (Any Drive)** | `.next\cache`, `.turbo`, `.vite`, `.parcel-cache`, `__pycache__`, `.pytest_cache` (only inside explicitly confirmed project dirs) | `REVIEW` | `.git`, `.env*`, `uploads`, DB files (`*.sqlite*`, `*.db`, `mysql\data`, `PostgreSQL`), and **never auto-delete `node_modules` / `.venv` / `dist` / `target`** without explicit per-project confirmation |
