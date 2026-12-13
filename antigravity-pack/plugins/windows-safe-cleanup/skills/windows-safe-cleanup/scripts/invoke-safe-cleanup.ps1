#Requires -Version 5.1
<#
.SYNOPSIS
    Strict Allowlist-Only Safe Windows 10/11 Cleanup Script with Zero-Touch Path Guard.
.DESCRIPTION
    Safely cleans ONLY allowlisted disposable cache groups on Windows 10/11.
    - Defaults to -Mode DryRun so accidental execution NEVER deletes anything.
    - Enforces hardcoded Assert-SafeTargetPath Zero-Touch Path Guard on every root and child item.
    - Enforces -TempMinAgeHours (default 2h) checking BOTH LastWriteTimeUtc and CreationTimeUtc.
    - Prefers official safe prune commands (uv cache prune, pnpm store prune, npm cache clean --force,
      go clean -cache) and refuses blind deletion of hardlink-backed uv/pnpm stores when CLI is absent.
    - Records BEFORE and AFTER free space on all fixed local drives (DriveType=3).
    - Performs BEFORE/AFTER protected-path integrity verification.
    - Supports -GenerateAdminUpdaterScript <Path> for non-elevated users needing Program Files (x86)
      browser updater cache cleanup (GoogleUpdater\crx_cache, EdgeUpdate\Download, BraveSoftware\Update\Download).
.PARAMETER Mode
    DryRun (default, read-only simulation) or Execute (performs allowlisted cleanup).
.PARAMETER Groups
    Explicit allowlisted groups to process. Defaults to safe user groups G1-G5.
    Optional opt-in groups: G6_OptionalServiceWorker, G7_AdminBrowserUpdaters, RecycleBin.
.PARAMETER TempMinAgeHours
    Minimum file/folder age in hours for %LOCALAPPDATA%\Temp and UWP TempState (default: 2.0, min: 0.25).
.PARAMETER GenerateAdminUpdaterScript
    Optional output path (.ps1) to generate a standalone elevated cleaner for G7 browser updater caches.
.PARAMETER OutputFormat
    Table (default) or Json (UTF-8 clean structured JSON).
.PARAMETER CommandTimeoutSeconds
    Maximum timeout per official dev-tool prune command (default: 180s).
#>
[CmdletBinding()]
param(
    [ValidateSet('DryRun', 'Execute')]
    [string]$Mode = 'DryRun',

    [string[]]$Groups = @(
        'G1_Browsers',
        'G2_TempAndLogs',
        'G3_AppWebViewAndElectron',
        'G4_CreativeAndGpuUser',
        'G5_DevPackageCaches'
    ),

    [ValidateRange(0.25, 720)]
    [double]$TempMinAgeHours = 2.0,

    [string]$GenerateAdminUpdaterScript = '',

    [ValidateSet('Table', 'Json')]
    [string]$OutputFormat = 'Table',

    [ValidateRange(10, 1800)]
    [int]$CommandTimeoutSeconds = 180
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

try {
    $utf8NoBom = New-Object System.Text.UTF8Encoding($false)
    $OutputEncoding = $utf8NoBom
    [Console]::OutputEncoding = $utf8NoBom
} catch {
    # Ignore console encoding changes in restricted hosts.
}

#region Core Pure-.NET Helpers

function ConvertTo-RoundedMB {
    param([int64]$Bytes)
    return [math]::Round(($Bytes / 1MB), 2)
}

function ConvertTo-RoundedGB {
    param([int64]$Bytes)
    return [math]::Round(($Bytes / 1GB), 2)
}

function ConvertTo-ExtendedPath {
    param([string]$Path)
    if ([string]::IsNullOrEmpty($Path)) { return $Path }
    if ($Path.StartsWith('\\?\', [System.StringComparison]::Ordinal)) { return $Path }
    if ($Path.StartsWith('\\', [System.StringComparison]::Ordinal)) { return $Path }
    if ($Path.Length -ge 248 -and $Path -match '^[A-Za-z]:\\') {
        return '\\?\' + $Path
    }
    return $Path
}

function Join-PathSegments {
    param([string[]]$Segments)
    $result = ''
    foreach ($seg in $Segments) {
        if ([string]::IsNullOrEmpty($seg)) { continue }
        if ([string]::IsNullOrEmpty($result)) {
            if ($seg -match '^[A-Za-z]:$') { $result = $seg + '\' } else { $result = $seg }
        } else {
            $result = Join-Path -Path $result -ChildPath $seg
        }
    }
    return $result
}

function Get-CanonicalPath {
    param([string]$Path)
    if ([string]::IsNullOrWhiteSpace($Path)) { return '' }
    $normalized = [System.IO.Path]::GetFullPath($Path.Trim())

    if ($normalized -match '~[0-9]' -and (Test-Path -LiteralPath $normalized)) {
        try {
            $parts = $normalized.Split('\')
            $built = $parts[0] + '\'
            for ($i = 1; $i -lt $parts.Length; $i++) {
                $seg = $parts[$i]
                if ([string]::IsNullOrEmpty($seg)) { continue }
                if ($seg -match '~[0-9]') {
                    $parentDi = New-Object System.IO.DirectoryInfo($built)
                    $found = @($parentDi.GetFileSystemInfos($seg))
                    if ($found.Count -eq 1) {
                        $built = $found[0].FullName
                        continue
                    }
                }
                $built = Join-Path -Path $built -ChildPath $seg
            }
            $normalized = [System.IO.Path]::GetFullPath($built)
        } catch { }
    }

    if ($normalized.Length -gt 3 -and $normalized.EndsWith('\', [System.StringComparison]::Ordinal)) {
        $normalized = $normalized.TrimEnd('\')
    }
    return $normalized
}

function Test-IsAdmin {
    $identity = [System.Security.Principal.WindowsIdentity]::GetCurrent()
    $principal = New-Object System.Security.Principal.WindowsPrincipal($identity)
    return $principal.IsInRole([System.Security.Principal.WindowsBuiltInRole]::Administrator)
}

function Test-IsReparsePoint {
    param([System.IO.FileSystemInfo]$Entry)
    if ($null -eq $Entry) { return $false }
    try {
        return (($Entry.Attributes -band [System.IO.FileAttributes]::ReparsePoint) -ne 0)
    } catch {
        return $true
    }
}

function Test-PathHasReparseAncestor {
    param([string]$FullPath)
    if ([string]::IsNullOrWhiteSpace($FullPath)) { return $false }
    $current = Get-CanonicalPath -Path $FullPath
    while (-not [string]::IsNullOrEmpty($current) -and $current -notmatch '^[A-Za-z]:\\?$') {
        $ext = ConvertTo-ExtendedPath -Path $current
        if ([System.IO.Directory]::Exists($ext) -or [System.IO.File]::Exists($ext)) {
            try {
                $attrs = [System.IO.File]::GetAttributes($ext)
                if (($attrs -band [System.IO.FileAttributes]::ReparsePoint) -ne 0) {
                    return $true
                }
            } catch {
                return $true
            }
        }
        $parent = [System.IO.Path]::GetDirectoryName($current)
        if ([string]::IsNullOrEmpty($parent) -or $parent -ieq $current) { break }
        $current = $parent
    }
    return $false
}

function Get-FixedDriveSnapshot {
    $disks = @(Get-CimInstance -ClassName Win32_LogicalDisk -Filter 'DriveType=3' | Sort-Object -Property DeviceID)
    $list = New-Object 'System.Collections.Generic.List[object]'
    foreach ($d in $disks) {
        $size = if ($null -ne $d.Size) { [int64]$d.Size } else { [int64]0 }
        $free = if ($null -ne $d.FreeSpace) { [int64]$d.FreeSpace } else { [int64]0 }
        [void]$list.Add([pscustomobject]@{
            Drive         = [string]$d.DeviceID
            VolumeName    = if ([string]::IsNullOrEmpty($d.VolumeName)) { '' } else { [string]$d.VolumeName }
            FileSystem    = if ([string]::IsNullOrEmpty($d.FileSystem)) { '' } else { [string]$d.FileSystem }
            TotalBytes    = $size
            FreeBytes     = $free
            IsSystemDrive = ($d.DeviceID -ieq $env:SystemDrive)
        })
    }
    return @($list.ToArray())
}

function Measure-DirectorySafe {
    param(
        [string]$RootPath,
        [switch]$IgnoreTopLevelDesktopIni
    )

    $totalBytes = [int64]0
    $fileCount = [int64]0
    $skippedReparse = [int64]0

    if ([string]::IsNullOrWhiteSpace($RootPath)) {
        return [pscustomobject]@{ Exists = $false; TotalBytes = [int64]0; FileCount = [int64]0; SkippedReparsePoints = [int64]0 }
    }
    $canon = Get-CanonicalPath -Path $RootPath
    $extRoot = ConvertTo-ExtendedPath -Path $canon
    if (-not [System.IO.Directory]::Exists($extRoot)) {
        return [pscustomobject]@{ Exists = $false; TotalBytes = [int64]0; FileCount = [int64]0; SkippedReparsePoints = [int64]0 }
    }
    if (Test-PathHasReparseAncestor -FullPath $canon) {
        return [pscustomobject]@{ Exists = $true; TotalBytes = [int64]0; FileCount = [int64]0; SkippedReparsePoints = [int64]1 }
    }

    $stack = New-Object 'System.Collections.Generic.Stack[object]'
    try { $stack.Push(@((New-Object System.IO.DirectoryInfo($extRoot)), $true)) } catch {
        return [pscustomobject]@{ Exists = $true; TotalBytes = [int64]0; FileCount = [int64]0; SkippedReparsePoints = [int64]0 }
    }

    while ($stack.Count -gt 0) {
        $frame = $stack.Pop()
        $di = [System.IO.DirectoryInfo]$frame[0]
        $isTop = [bool]$frame[1]

        $entries = $null
        try { $entries = $di.EnumerateFileSystemInfos() } catch { continue }

        try {
            $enum = $entries.GetEnumerator()
            while ($true) {
                $hasNext = $false
                try { $hasNext = $enum.MoveNext() } catch { break }
                if (-not $hasNext) { break }
                $entry = $enum.Current
                if ($null -eq $entry) { continue }
                if (Test-IsReparsePoint -Entry $entry) { $skippedReparse++; continue }

                if ($entry -is [System.IO.DirectoryInfo]) {
                    $cleanSub = $entry.FullName
                    if ($cleanSub.StartsWith('\\?\', [System.StringComparison]::Ordinal)) { $cleanSub = $cleanSub.Substring(4) }
                    try { $stack.Push(@((New-Object System.IO.DirectoryInfo((ConvertTo-ExtendedPath -Path $cleanSub))), $false)) } catch { }
                } elseif ($entry -is [System.IO.FileInfo]) {
                    if ($IgnoreTopLevelDesktopIni -and $isTop -and $entry.Name -ieq 'desktop.ini') { continue }
                    try {
                        $totalBytes += [int64]$entry.Length
                        $fileCount++
                    } catch { }
                }
            }
            if ($null -ne $enum) { $enum.Dispose() }
        } catch { }
    }

    return [pscustomobject]@{
        Exists               = $true
        TotalBytes           = $totalBytes
        FileCount            = $fileCount
        SkippedReparsePoints = $skippedReparse
    }
}

#endregion

#region Hardcoded Zero-Touch Path Guard (Assert-SafeTargetPath)

function Get-AllowedAdminUpdaterPaths {
    $list = New-Object 'System.Collections.Generic.List[string]'
    $rels = @(
        'Google\GoogleUpdater\crx_cache',
        'Google\Update\Download',
        'Microsoft\EdgeUpdate\Download',
        'BraveSoftware\Update\Download'
    )
    foreach ($pfRoot in @([System.Environment]::GetEnvironmentVariable('ProgramFiles(x86)'), [System.Environment]::GetEnvironmentVariable('ProgramFiles'))) {
        if ([string]::IsNullOrWhiteSpace($pfRoot)) { continue }
        foreach ($rel in $rels) {
            [void]$list.Add((Get-CanonicalPath -Path (Join-Path -Path $pfRoot -ChildPath $rel)))
        }
    }
    return @($list.ToArray())
}

function Assert-SafeTargetPath {
    [CmdletBinding()]
    param(
        [Parameter(Mandatory = $true)]
        [AllowEmptyString()]
        [string]$Path,

        [switch]$AllowAdminUpdaterSubpaths,

        # Internal fast path ONLY when caller already validated root ancestor chain and entry ReparsePoint
        [switch]$SkipAncestorReparseWalk
    )

    if ([string]::IsNullOrWhiteSpace($Path)) {
        throw (New-Object System.Security.SecurityException('ZERO_TOUCH_GUARD_ABORT: Target path is empty or whitespace.'))
    }
    if ($Path.IndexOf([char]0) -ge 0 -or $Path.IndexOf('*') -ge 0 -or $Path.IndexOf('?') -ge 0) {
        throw (New-Object System.Security.SecurityException(('ZERO_TOUCH_GUARD_ABORT: Wildcards or null characters are forbidden: {0}' -f $Path)))
    }
    $trimmed = $Path.Trim()
    if ($trimmed.StartsWith('\\', [System.StringComparison]::Ordinal)) {
        throw (New-Object System.Security.SecurityException(('ZERO_TOUCH_GUARD_ABORT: UNC or device paths are forbidden: {0}' -f $Path)))
    }
    if ($trimmed -notmatch '^[A-Za-z]:\\') {
        throw (New-Object System.Security.SecurityException(('ZERO_TOUCH_GUARD_ABORT: Target must be an absolute local drive path: {0}' -f $Path)))
    }

    $fullPath = Get-CanonicalPath -Path $trimmed

    # Block NTFS Alternate Data Streams (extra ':' after drive letter)
    if ($fullPath.Length -gt 2 -and $fullPath.Substring(2).IndexOf(':') -ge 0) {
        throw (New-Object System.Security.SecurityException(('ZERO_TOUCH_GUARD_ABORT: NTFS alternate data stream path is forbidden: {0}' -f $fullPath)))
    }

    # Block any drive root
    if ($fullPath -match '^[A-Za-z]:\\?$') {
        throw (New-Object System.Security.SecurityException(('ZERO_TOUCH_GUARD_ABORT: Drive root deletion is forbidden: {0}' -f $fullPath)))
    }

    # Block exact critical profile/system root directories
    $protectedExactRoots = New-Object 'System.Collections.Generic.List[string]'
    foreach ($envRoot in @(
        $env:USERPROFILE,
        $env:LOCALAPPDATA,
        $env:APPDATA,
        $env:PUBLIC,
        $env:ProgramData,
        $env:ALLUSERSPROFILE,
        (Join-PathSegments -Segments @($env:SystemDrive, 'Users'))
    )) {
        if (-not [string]::IsNullOrWhiteSpace($envRoot)) {
            [void]$protectedExactRoots.Add((Get-CanonicalPath -Path $envRoot))
        }
    }
    foreach ($root in $protectedExactRoots) {
        if ($fullPath.Equals($root, [System.StringComparison]::OrdinalIgnoreCase)) {
            throw (New-Object System.Security.SecurityException(('ZERO_TOUCH_GUARD_ABORT: Critical root directory is protected: {0}' -f $fullPath)))
        }
    }

    # Block personal user folders & credential directories under USERPROFILE
    if (-not [string]::IsNullOrWhiteSpace($env:USERPROFILE)) {
        foreach ($personal in @('Desktop', 'Documents', 'Downloads', 'Pictures', 'Videos', 'Music', 'Favorites', 'OneDrive', '.ssh', '.aws', '.kube', '.gnupg')) {
            $pRoot = Get-CanonicalPath -Path (Join-Path -Path $env:USERPROFILE -ChildPath $personal)
            if ($fullPath.Equals($pRoot, [System.StringComparison]::OrdinalIgnoreCase) -or
                $fullPath.StartsWith(($pRoot + '\'), [System.StringComparison]::OrdinalIgnoreCase)) {
                throw (New-Object System.Security.SecurityException(('ZERO_TOUCH_GUARD_ABORT: Personal/credential folder is protected: {0}' -f $fullPath)))
            }
        }
    }

    # Block $env:SystemRoot (C:\Windows) and everything beneath it
    $sysRoot = Get-CanonicalPath -Path $env:SystemRoot
    if ($fullPath.Equals($sysRoot, [System.StringComparison]::OrdinalIgnoreCase) -or
        $fullPath.StartsWith(($sysRoot + '\'), [System.StringComparison]::OrdinalIgnoreCase)) {
        throw (New-Object System.Security.SecurityException(('ZERO_TOUCH_GUARD_ABORT: SystemRoot path is strictly forbidden: {0}' -f $fullPath)))
    }

    # Block System Volume Information, OS recovery/boot roots, and OS volume-root swap/page/hiber files
    if ($fullPath -match '(?i)(^|\\)(System Volume Information|Recovery|Boot|\$WinREAgent|Windows\.old|\$Recycle\.Bin)(\\|$)') {
        throw (New-Object System.Security.SecurityException(('ZERO_TOUCH_GUARD_ABORT: Protected OS volume folder is strictly forbidden: {0}' -f $fullPath)))
    }
    if ($fullPath -match '(?i)^[A-Za-z]:\\(pagefile\.sys|hiberfil\.sys|swapfile\.sys)$') {
        throw (New-Object System.Security.SecurityException(('ZERO_TOUCH_GUARD_ABORT: OS memory/hibernation file is strictly forbidden: {0}' -f $fullPath)))
    }

    # Block Program Files and Program Files (x86) except exact Admin updater cache allowlist
    $inProgramFiles = $false
    foreach ($pfRoot in @([System.Environment]::GetEnvironmentVariable('ProgramFiles'), [System.Environment]::GetEnvironmentVariable('ProgramFiles(x86)'))) {
        if ([string]::IsNullOrWhiteSpace($pfRoot)) { continue }
        $normPf = Get-CanonicalPath -Path $pfRoot
        if ($fullPath.Equals($normPf, [System.StringComparison]::OrdinalIgnoreCase) -or
            $fullPath.StartsWith(($normPf + '\'), [System.StringComparison]::OrdinalIgnoreCase)) {
            $inProgramFiles = $true
            break
        }
    }
    if (-not $inProgramFiles -and $fullPath -match '(?i)^[A-Za-z]:\\Program Files( \(x86\))?(\\|$)') {
        $inProgramFiles = $true
    }

    if ($inProgramFiles) {
        if (-not $AllowAdminUpdaterSubpaths) {
            throw (New-Object System.Security.SecurityException(('ZERO_TOUCH_GUARD_ABORT: Program Files path is forbidden outside Admin updater mode: {0}' -f $fullPath)))
        }
        $allowedAdmin = @(Get-AllowedAdminUpdaterPaths)
        $matchedAllow = $false
        foreach ($ap in $allowedAdmin) {
            if ($fullPath.Equals($ap, [System.StringComparison]::OrdinalIgnoreCase) -or
                $fullPath.StartsWith(($ap + '\'), [System.StringComparison]::OrdinalIgnoreCase)) {
                $matchedAllow = $true
                break
            }
        }
        if (-not $matchedAllow) {
            throw (New-Object System.Security.SecurityException(('ZERO_TOUCH_GUARD_ABORT: Program Files path is not in the exact updater cache allowlist: {0}' -f $fullPath)))
        }
    }

    # Hardcoded protected data markers (segment/boundary aware, case-insensitive)
    $protectedPatterns = @(
        @{ Name = 'Login Data';              Regex = '(?i)(^|\\)Login Data([^\\]*)?(\\|$)' },
        @{ Name = 'Cookies';                 Regex = '(?i)(^|\\)Cookies(\.sqlite[^\\]*|-journal|-wal|-shm)?(\\|$)' },
        @{ Name = 'Bookmarks';               Regex = '(?i)(^|\\)Bookmarks(\.bak)?(\\|$)' },
        @{ Name = 'History';                 Regex = '(?i)(^|\\)History(-journal|-wal|-shm)?(\\|$)' },
        @{ Name = 'Extensions';              Regex = '(?i)(^|\\)Extensions(\\|$)' },
        @{ Name = 'IndexedDB';               Regex = '(?i)(^|\\)IndexedDB(\\|$)' },
        @{ Name = 'Local Storage';           Regex = '(?i)(^|\\)Local Storage(\\|$)' },
        @{ Name = 'Session Storage';         Regex = '(?i)(^|\\)Session Storage(\\|$)' },
        @{ Name = 'Sessions';                Regex = '(?i)(^|\\)Sessions(\\|$)' },
        @{ Name = 'places.sqlite';           Regex = '(?i)(^|\\)places\.sqlite([^\\]*)?(\\|$)' },
        @{ Name = 'logins.json';             Regex = '(?i)(^|\\)logins\.json(\\|$)' },
        @{ Name = 'key4.db';                 Regex = '(?i)(^|\\)key[34]\.db(\\|$)' },
        @{ Name = 'cert9.db';                Regex = '(?i)(^|\\)cert[89]\.db(\\|$)' },
        @{ Name = 'Service Worker\Database'; Regex = '(?i)(^|\\)Service Worker\\Database(\\|$)' },
        @{ Name = 'LocalState';              Regex = '(?i)(^|\\)Local ?State(\\|$)' },
        @{ Name = 'Browser Preferences';     Regex = '(?i)(^|\\)(Secure )?Preferences(\\|$)' },
        @{ Name = 'Browser Web Data';        Regex = '(?i)(^|\\)Web Data(-journal|-wal|-shm)?(\\|$)' },
        @{ Name = 'Firefox Profile Config';  Regex = '(?i)(^|\\)(prefs\.js|profiles\.ini|sessionstore[^\\]*)(\\|$)' },
        @{ Name = '.git';                    Regex = '(?i)(^|\\)\.git(\\|$)' },
        @{ Name = '.env';                    Regex = '(?i)(^|\\)\.env(\.(?!example$|sample$|template$|d\.ts$)[^\\]+)?(\\|$)' },
        @{ Name = 'mysql\data';              Regex = '(?i)(^|\\)mysql\\data(\\|$)' },
        @{ Name = 'PostgreSQL';              Regex = '(?i)(^|\\)PostgreSQL(\\|$)' },
        @{ Name = '.gemini\config';          Regex = '(?i)(^|\\)\.gemini\\(config|antigravity\\brain|antigravity\\conversations)(\\|$)' },
        @{ Name = '.claude\plugins';         Regex = '(?i)(^|\\)\.claude\\(plugins|skills|projects)(\\|$)' },
        @{ Name = '.bun\bin';                Regex = '(?i)(^|\\)\.bun\\bin(\\|$)' },
        @{ Name = 'ONNX model';              Regex = '(?i)(^|\\)[^\\]+\.onnx(\\|$)' },
        @{ Name = 'ms-playwright runtime';   Regex = '(?i)(^|\\)ms-playwright\\(chromium|firefox|webkit|ffmpeg)' },
        @{ Name = 'CapCut Apps/Projects';    Regex = '(?i)(^|\\)CapCut\\(Apps|User Data\\Projects)(\\|$)' },
        @{ Name = 'CapCut Drafts';           Regex = '(?i)(^|\\)CapCut Drafts(\\|$)' },
        @{ Name = 'Steam steamapps';         Regex = '(?i)(^|\\)steamapps(\\|$)' },
        @{ Name = 'Steam userdata';          Regex = '(?i)(^|\\)Steam\\userdata(\\|$)' },
        @{ Name = 'Telegram auth';           Regex = '(?i)(^|\\)tdata\\(key_datas|D877F783D5D3EF8C[^\\]*)(\\|$)' },
        @{ Name = 'Zoom bin';                Regex = '(?i)(^|\\)Zoom\\bin(\\|$)' },
        @{ Name = 'OBS scenes/profiles';     Regex = '(?i)(^|\\)obs-studio\\basic(\\|$)' },
        @{ Name = 'Resolve Disk Database';   Regex = '(?i)(^|\\)Resolve Disk Database(\\|$)' },
        @{ Name = '.claude-mem';             Regex = '(?i)(^|\\)\.claude-mem(\\|$)' },
        @{ Name = '.ollama\models';          Regex = '(?i)(^|\\)\.ollama\\models(\\|$)' },
        @{ Name = '.lmstudio\models';        Regex = '(?i)(^|\\)\.lmstudio\\models(\\|$)' },
        @{ Name = '.cache\ai-models';        Regex = '(?i)(^|\\)\.cache\\(huggingface|chroma|torch|whisper)(\\|$)' }
    )

    foreach ($rule in $protectedPatterns) {
        if ($fullPath -match $rule.Regex) {
            throw (New-Object System.Security.SecurityException(('ZERO_TOUCH_GUARD_ABORT: Protected marker [{0}] matched path: {1}' -f $rule.Name, $fullPath)))
        }
    }

    # NTFS ReparsePoint guard (NEVER follow or delete through junctions/symlinks)
    if ($SkipAncestorReparseWalk) {
        $extCheck = ConvertTo-ExtendedPath -Path $fullPath
        if ([System.IO.Directory]::Exists($extCheck) -or [System.IO.File]::Exists($extCheck)) {
            try {
                $attrs = [System.IO.File]::GetAttributes($extCheck)
                if (($attrs -band [System.IO.FileAttributes]::ReparsePoint) -ne 0) {
                    throw (New-Object System.Security.SecurityException(('ZERO_TOUCH_GUARD_ABORT: Target is an NTFS ReparsePoint: {0}' -f $fullPath)))
                }
            } catch [System.Security.SecurityException] {
                throw
            } catch {
                throw (New-Object System.Security.SecurityException(('ZERO_TOUCH_GUARD_ABORT: Unable to verify ReparsePoint attributes for: {0}' -f $fullPath)))
            }
        }
    } else {
        if (Test-PathHasReparseAncestor -FullPath $fullPath) {
            throw (New-Object System.Security.SecurityException(('ZERO_TOUCH_GUARD_ABORT: Path or ancestor is an NTFS ReparsePoint (junction/symlink): {0}' -f $fullPath)))
        }
    }

    return $fullPath
}

#endregion

#region Safe Deletion Engine & Official Prune Command Runner

function Resolve-ToolExecutable {
    param([string]$ToolName)
    # Prefer native Application (.exe/.cmd/.bat) over PowerShell .ps1 shims (e.g. npm.cmd over npm.ps1)
    $apps = @(Get-Command -Name $ToolName -CommandType Application -ErrorAction SilentlyContinue)
    if ($apps.Count -gt 0) {
        $preferred = $apps | Sort-Object -Property @{ Expression = {
            $e = [System.IO.Path]::GetExtension($_.Source).ToLowerInvariant()
            if ($e -eq '.exe') { 0 } elseif ($e -eq '.cmd') { 1 } elseif ($e -eq '.bat') { 2 } else { 3 }
        } } | Select-Object -First 1
        if ($null -ne $preferred -and -not [string]::IsNullOrWhiteSpace($preferred.Source)) {
            return $preferred.Source
        }
    }
    if ($ToolName -ieq 'uv' -and -not [string]::IsNullOrWhiteSpace($env:USERPROFILE)) {
        $uvLocal = Join-PathSegments -Segments @($env:USERPROFILE, '.local', 'bin', 'uv.exe')
        if (Test-Path -LiteralPath $uvLocal) { return $uvLocal }
    }
    $fallback = Get-Command -Name $ToolName -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($null -ne $fallback -and -not [string]::IsNullOrWhiteSpace($fallback.Source)) {
        return $fallback.Source
    }
    return $null
}

function Get-PendingFileRenameExclusions {
    $set = New-Object 'System.Collections.Generic.HashSet[string]' ([System.StringComparer]::OrdinalIgnoreCase)
    $smKey = 'HKLM:\SYSTEM\CurrentControlSet\Control\Session Manager'
    if (-not (Test-Path -LiteralPath $smKey)) { return $set }
    try {
        $props = Get-ItemProperty -LiteralPath $smKey -ErrorAction SilentlyContinue
        foreach ($propName in @('PendingFileRenameOperations', 'PendingFileRenameOperations2')) {
            $p = $props.PSObject.Properties[$propName]
            if ($null -eq $p -or $null -eq $p.Value) { continue }
            foreach ($raw in @($p.Value)) {
                if ([string]::IsNullOrWhiteSpace($raw)) { continue }
                $clean = ([string]$raw).Trim()
                if ($clean.StartsWith('!\??\', [System.StringComparison]::Ordinal)) { $clean = $clean.Substring(5) }
                elseif ($clean.StartsWith('\??\', [System.StringComparison]::Ordinal)) { $clean = $clean.Substring(4) }
                if ($clean -match '^[A-Za-z]:\\') {
                    try { [void]$set.Add((Get-CanonicalPath -Path $clean)) } catch { }
                }
            }
        }
    } catch { }
    return $set
}

function Invoke-SafePruneCommand {
    param(
        [string]$ToolName,
        [string[]]$Arguments,
        [int]$TimeoutSeconds = 180
    )

    $exePath = Resolve-ToolExecutable -ToolName $ToolName
    if ([string]::IsNullOrWhiteSpace($exePath)) {
        return [pscustomobject]@{
            Executed = $false; ToolFound = $false; ExitCode = $null; TimedOut = $false
            StdOut = ''; StdErr = ('Command not found in PATH: ' + $ToolName)
        }
    }
    $ext = [System.IO.Path]::GetExtension($exePath).ToLowerInvariant()
    $quotedArgs = @($Arguments | ForEach-Object {
        if ($_ -match '[\s"]') { '"' + ($_ -replace '"', '\"') + '"' } else { $_ }
    }) -join ' '

    $psi = New-Object System.Diagnostics.ProcessStartInfo
    $psi.UseShellExecute = $false
    $psi.RedirectStandardOutput = $true
    $psi.RedirectStandardError = $true
    $psi.CreateNoWindow = $true

    if ($ext -eq '.cmd' -or $ext -eq '.bat') {
        $psi.FileName = 'cmd.exe'
        $psi.Arguments = ('/d /c ""{0}" {1}"' -f $exePath, $quotedArgs)
    } elseif ($ext -eq '.ps1') {
        $psi.FileName = 'powershell.exe'
        $psi.Arguments = ('-NoProfile -ExecutionPolicy Bypass -File "{0}" {1}' -f $exePath, $quotedArgs)
    } else {
        $psi.FileName = $exePath
        $psi.Arguments = $quotedArgs
    }

    $proc = New-Object System.Diagnostics.Process
    $proc.StartInfo = $psi
    try {
        [void]$proc.Start()
        $outTask = $proc.StandardOutput.ReadToEndAsync()
        $errTask = $proc.StandardError.ReadToEndAsync()
        $exited = $proc.WaitForExit($TimeoutSeconds * 1000)
        if (-not $exited) {
            try { $proc.Kill() } catch { }
            return [pscustomobject]@{
                Executed = $true; ToolFound = $true; ExitCode = -1; TimedOut = $true
                StdOut = ''; StdErr = ('Command timed out after {0}s' -f $TimeoutSeconds)
            }
        }
        [void]$outTask.Wait(5000)
        [void]$errTask.Wait(5000)
        $stdOut = if ($outTask.IsCompleted) { $outTask.Result.Trim() } else { '' }
        $stdErr = if ($errTask.IsCompleted) { $errTask.Result.Trim() } else { '' }
        return [pscustomobject]@{
            Executed = $true; ToolFound = $true; ExitCode = $proc.ExitCode; TimedOut = $false
            StdOut = $stdOut; StdErr = $stdErr
        }
    } catch {
        return [pscustomobject]@{
            Executed = $false; ToolFound = $true; ExitCode = -1; TimedOut = $false
            StdOut = ''; StdErr = $_.Exception.Message
        }
    } finally {
        $proc.Dispose()
    }
}

function Clear-SafeDirectoryContents {
    param(
        [string]$RootPath,
        [ValidateSet('DryRun', 'Execute')]
        [string]$Mode = 'DryRun',
        [Nullable[datetime]]$CutoffUtc = $null,
        [switch]$AllowAdminUpdaterSubpaths,
        [System.Collections.Generic.HashSet[string]]$PendingRenameExclusions = $null
    )

    # Mandatory full Zero-Touch Guard (including ancestor ReparsePoint walk) on root
    $canonRoot = Assert-SafeTargetPath -Path $RootPath -AllowAdminUpdaterSubpaths:$AllowAdminUpdaterSubpaths
    $extRoot = ConvertTo-ExtendedPath -Path $canonRoot

    $freedBytes = [int64]0
    $lockedBytes = [int64]0
    $recentBytes = [int64]0
    $deletedFiles = [int64]0
    $deletedDirs = [int64]0
    $lockedFiles = [int64]0
    $recentFiles = [int64]0
    $skippedReparse = [int64]0
    $guardRefusals = New-Object 'System.Collections.Generic.List[string]'

    if (-not [System.IO.Directory]::Exists($extRoot)) {
        return [pscustomobject]@{
            Path = $canonRoot; Exists = $false; FreedBytes = [int64]0; LockedOrSkippedBytes = [int64]0
            SkippedRecentBytes = [int64]0; DeletedFiles = [int64]0; DeletedDirs = [int64]0
            LockedFiles = [int64]0; SkippedRecentFiles = [int64]0; SkippedReparsePoints = [int64]0
            GuardRefusalCount = 0; GuardRefusals = @()
        }
    }

    $walkStack = New-Object 'System.Collections.Generic.Stack[object]'
    $postOrderDirs = New-Object 'System.Collections.Generic.List[object]'
    $retainedDirSet = New-Object 'System.Collections.Generic.HashSet[string]' ([System.StringComparer]::OrdinalIgnoreCase)

    $walkStack.Push(@((New-Object System.IO.DirectoryInfo($extRoot)), $true, $canonRoot))

    while ($walkStack.Count -gt 0) {
        $frame = $walkStack.Pop()
        $di = [System.IO.DirectoryInfo]$frame[0]
        $isRoot = [bool]$frame[1]
        $cleanDirPath = [string]$frame[2]

        if (-not $isRoot) {
            try {
                [void](Assert-SafeTargetPath -Path $cleanDirPath -AllowAdminUpdaterSubpaths:$AllowAdminUpdaterSubpaths -SkipAncestorReparseWalk)
            } catch [System.Security.SecurityException] {
                [void]$guardRefusals.Add($_.Exception.Message)
                [void]$retainedDirSet.Add($cleanDirPath)
                $parentBlocked = [System.IO.Path]::GetDirectoryName($cleanDirPath)
                if (-not [string]::IsNullOrEmpty($parentBlocked)) { [void]$retainedDirSet.Add($parentBlocked) }
                continue
            }
            $snapWriteUtc = [datetime]::MaxValue
            $snapCreateUtc = [datetime]::MaxValue
            try {
                $snapWriteUtc = $di.LastWriteTimeUtc
                $snapCreateUtc = $di.CreationTimeUtc
            } catch { }
            [void]$postOrderDirs.Add(@($di, $cleanDirPath, $snapWriteUtc, $snapCreateUtc))
        }

        $entries = $null
        try {
            $entries = $di.EnumerateFileSystemInfos()
        } catch {
            [void]$retainedDirSet.Add($cleanDirPath)
            continue
        }

        try {
            $enum = $entries.GetEnumerator()
            while ($true) {
                $hasNext = $false
                try { $hasNext = $enum.MoveNext() } catch { [void]$retainedDirSet.Add($cleanDirPath); break }
                if (-not $hasNext) { break }
                $entry = $enum.Current
                if ($null -eq $entry) { continue }

                if (Test-IsReparsePoint -Entry $entry) {
                    $skippedReparse++
                    [void]$retainedDirSet.Add($cleanDirPath)
                    continue
                }

                $entryClean = $entry.FullName
                if ($entryClean.StartsWith('\\?\', [System.StringComparison]::Ordinal)) {
                    $entryClean = $entryClean.Substring(4)
                }

                if ($entry -is [System.IO.DirectoryInfo]) {
                    # Protect PyInstaller _MEI* runtime unpack dirs (< 24h old) during Temp cleanup
                    if ($null -ne $CutoffUtc -and $entry.Name -like '_MEI*') {
                        $meiCut = [datetime]::UtcNow.AddHours(-24)
                        try {
                            if (($entry.LastWriteTimeUtc -gt $meiCut) -or ($entry.CreationTimeUtc -gt $meiCut)) {
                                [void]$retainedDirSet.Add($cleanDirPath)
                                continue
                            }
                        } catch {
                            [void]$retainedDirSet.Add($cleanDirPath)
                            continue
                        }
                    }
                    if ($null -ne $PendingRenameExclusions -and $PendingRenameExclusions.Contains($entryClean)) {
                        [void]$retainedDirSet.Add($cleanDirPath)
                        continue
                    }
                    try {
                        $subDi = New-Object System.IO.DirectoryInfo((ConvertTo-ExtendedPath -Path $entryClean))
                        $walkStack.Push(@($subDi, $false, $entryClean))
                    } catch {
                        [void]$retainedDirSet.Add($cleanDirPath)
                    }
                } elseif ($entry -is [System.IO.FileInfo]) {
                    $fileLen = [int64]0
                    try { $fileLen = [int64]$entry.Length } catch { }

                    if ($null -ne $PendingRenameExclusions -and $PendingRenameExclusions.Contains($entryClean)) {
                        $recentBytes += $fileLen
                        $recentFiles++
                        [void]$retainedDirSet.Add($cleanDirPath)
                        continue
                    }

                    try {
                        [void](Assert-SafeTargetPath -Path $entryClean -AllowAdminUpdaterSubpaths:$AllowAdminUpdaterSubpaths -SkipAncestorReparseWalk)
                    } catch [System.Security.SecurityException] {
                        [void]$guardRefusals.Add($_.Exception.Message)
                        $lockedBytes += $fileLen
                        $lockedFiles++
                        [void]$retainedDirSet.Add($cleanDirPath)
                        continue
                    }

                    if ($null -ne $CutoffUtc) {
                        $cut = [datetime]$CutoffUtc
                        try {
                            if (($entry.LastWriteTimeUtc -gt $cut) -or ($entry.CreationTimeUtc -gt $cut)) {
                                $recentBytes += $fileLen
                                $recentFiles++
                                [void]$retainedDirSet.Add($cleanDirPath)
                                continue
                            }
                        } catch {
                            $lockedBytes += $fileLen
                            $lockedFiles++
                            [void]$retainedDirSet.Add($cleanDirPath)
                            continue
                        }
                    }

                    if ($Mode -eq 'DryRun') {
                        $freedBytes += $fileLen
                        $deletedFiles++
                    } else {
                        $extFile = ConvertTo-ExtendedPath -Path $entryClean
                        try {
                            if (($entry.Attributes -band [System.IO.FileAttributes]::ReadOnly) -ne 0) {
                                [System.IO.File]::SetAttributes($extFile, ($entry.Attributes -band (-bnot [System.IO.FileAttributes]::ReadOnly)))
                            }
                            [System.IO.File]::Delete($extFile)
                            $freedBytes += $fileLen
                            $deletedFiles++
                        } catch [System.IO.FileNotFoundException] {
                            # Removed concurrently
                        } catch {
                            $lockedBytes += $fileLen
                            $lockedFiles++
                            [void]$retainedDirSet.Add($cleanDirPath)
                        }
                    }
                }
            }
            if ($null -ne $enum) { $enum.Dispose() }
        } catch {
            [void]$retainedDirSet.Add($cleanDirPath)
        }
    }

    # Prune empty subdirectories bottom-up using pre-deletion timestamps (NEVER deletes cache root container)
    for ($i = ($postOrderDirs.Count - 1); $i -ge 0; $i--) {
        $dInfo = [System.IO.DirectoryInfo]$postOrderDirs[$i][0]
        $dClean = [string]$postOrderDirs[$i][1]
        $dWriteUtc = [datetime]$postOrderDirs[$i][2]
        $dCreateUtc = [datetime]$postOrderDirs[$i][3]
        $dParent = [System.IO.Path]::GetDirectoryName($dClean)

        if ($retainedDirSet.Contains($dClean)) {
            if (-not [string]::IsNullOrEmpty($dParent)) { [void]$retainedDirSet.Add($dParent) }
            continue
        }
        if ($null -ne $CutoffUtc) {
            $cut = [datetime]$CutoffUtc
            if (($dWriteUtc -gt $cut) -or ($dCreateUtc -gt $cut)) {
                if (-not [string]::IsNullOrEmpty($dParent)) { [void]$retainedDirSet.Add($dParent) }
                continue
            }
        }

        if ($Mode -eq 'DryRun') {
            $deletedDirs++
        } else {
            $extDir = ConvertTo-ExtendedPath -Path $dClean
            try {
                if (($dInfo.Attributes -band [System.IO.FileAttributes]::ReadOnly) -ne 0) {
                    [System.IO.File]::SetAttributes($extDir, ($dInfo.Attributes -band (-bnot [System.IO.FileAttributes]::ReadOnly)))
                }
                [System.IO.Directory]::Delete($extDir, $false)
                $deletedDirs++
            } catch {
                if (-not [string]::IsNullOrEmpty($dParent)) { [void]$retainedDirSet.Add($dParent) }
            }
        }
    }

    return [pscustomobject]@{
        Path                 = $canonRoot
        Exists               = $true
        FreedBytes           = $freedBytes
        LockedOrSkippedBytes = $lockedBytes
        SkippedRecentBytes   = $recentBytes
        DeletedFiles         = $deletedFiles
        DeletedDirs          = $deletedDirs
        LockedFiles          = $lockedFiles
        SkippedRecentFiles   = $recentFiles
        SkippedReparsePoints = $skippedReparse
        GuardRefusalCount    = $guardRefusals.Count
        GuardRefusals        = @($guardRefusals.ToArray())
    }
}

#endregion

#region Protected-Path Integrity Check (Before & After)

function Get-ProtectedPathSnapshot {
    $localApp = $env:LOCALAPPDATA
    $roamingApp = $env:APPDATA
    $userProf = $env:USERPROFILE
    $items = New-Object 'System.Collections.Generic.List[object]'
    $seen = New-Object 'System.Collections.Generic.HashSet[string]' ([System.StringComparer]::OrdinalIgnoreCase)

    $addCandidate = {
        param([string]$CandidatePath, [string]$Category)
        if ([string]::IsNullOrWhiteSpace($CandidatePath)) { return }
        if (-not (Test-Path -LiteralPath $CandidatePath)) { return }
        $canon = Get-CanonicalPath -Path $CandidatePath
        if (-not $seen.Add($canon)) { return }
        try {
            $item = Get-Item -LiteralPath $canon -Force -ErrorAction Stop
            if ($item -is [System.IO.DirectoryInfo]) {
                $childCount = 0
                try { $childCount = @($item.GetFileSystemInfos()).Count } catch { $childCount = -1 }
                [void]$items.Add([pscustomobject]@{ Category = $Category; Path = $canon; Kind = 'Directory'; SizeOrCount = $childCount })
            } elseif ($item -is [System.IO.FileInfo]) {
                [void]$items.Add([pscustomobject]@{ Category = $Category; Path = $canon; Kind = 'File'; SizeOrCount = [int64]$item.Length })
            }
        } catch { }
    }

    $chromiumRoots = @(
        (Join-PathSegments -Segments @($localApp, 'Google', 'Chrome', 'User Data')),
        (Join-PathSegments -Segments @($localApp, 'Google', 'Chrome Beta', 'User Data')),
        (Join-PathSegments -Segments @($localApp, 'Google', 'Chrome Dev', 'User Data')),
        (Join-PathSegments -Segments @($localApp, 'Google', 'Chrome SxS', 'User Data')),
        (Join-PathSegments -Segments @($localApp, 'Microsoft', 'Edge', 'User Data')),
        (Join-PathSegments -Segments @($localApp, 'Microsoft', 'Edge Beta', 'User Data')),
        (Join-PathSegments -Segments @($localApp, 'Microsoft', 'Edge Dev', 'User Data')),
        (Join-PathSegments -Segments @($localApp, 'Microsoft', 'Edge SxS', 'User Data')),
        (Join-PathSegments -Segments @($localApp, 'BraveSoftware', 'Brave-Browser', 'User Data')),
        (Join-PathSegments -Segments @($localApp, 'Vivaldi', 'User Data')),
        (Join-PathSegments -Segments @($localApp, 'Chromium', 'User Data'))
    )
    foreach ($cr in $chromiumRoots) {
        if (-not (Test-Path -LiteralPath $cr)) { continue }
        & $addCandidate (Join-Path -Path $cr -ChildPath 'Local State') 'BrowserLocalState'
        try {
            $di = New-Object System.IO.DirectoryInfo($cr)
            foreach ($prof in $di.EnumerateDirectories()) {
                if (Test-IsReparsePoint -Entry $prof) { continue }
                if ($prof.Name -ieq 'Default' -or $prof.Name -like 'Profile *') {
                    foreach ($rel in @('Login Data', 'Bookmarks', 'History', 'Extensions', 'IndexedDB', 'Local Storage', 'Network\Cookies', 'Service Worker\Database')) {
                        & $addCandidate (Join-Path -Path $prof.FullName -ChildPath $rel) 'BrowserProfileData'
                    }
                }
            }
        } catch { }
    }

    foreach ($ffRoot in @(
        (Join-PathSegments -Segments @($roamingApp, 'Mozilla', 'Firefox', 'Profiles')),
        (Join-PathSegments -Segments @($roamingApp, 'Waterfox', 'Profiles')),
        (Join-PathSegments -Segments @($roamingApp, 'zen', 'Profiles')),
        (Join-PathSegments -Segments @($roamingApp, 'LibreWolf', 'Profiles'))
    )) {
        if (-not (Test-Path -LiteralPath $ffRoot)) { continue }
        try {
            $fdi = New-Object System.IO.DirectoryInfo($ffRoot)
            foreach ($prof in $fdi.EnumerateDirectories()) {
                if (Test-IsReparsePoint -Entry $prof) { continue }
                foreach ($rel in @('places.sqlite', 'logins.json', 'key4.db', 'cert9.db')) {
                    & $addCandidate (Join-Path -Path $prof.FullName -ChildPath $rel) 'FirefoxProfileData'
                }
            }
        } catch { }
    }

    foreach ($pair in @(
        @((Join-PathSegments -Segments @($roamingApp, 'Code', 'User', 'settings.json')), 'EditorSettings'),
        @((Join-PathSegments -Segments @($roamingApp, 'Cursor', 'User', 'settings.json')), 'EditorSettings'),
        @((Join-PathSegments -Segments @($roamingApp, 'Windsurf', 'User', 'settings.json')), 'EditorSettings'),
        @((Join-PathSegments -Segments @($roamingApp, 'Antigravity', 'User', 'settings.json')), 'EditorSettings'),
        @((Join-PathSegments -Segments @($roamingApp, 'Antigravity IDE', 'User', 'settings.json')), 'EditorSettings'),
        @((Join-PathSegments -Segments @($roamingApp, 'Opera Software', 'Opera Stable', 'Bookmarks')), 'OperaProfile'),
        @((Join-PathSegments -Segments @($roamingApp, 'Opera Software', 'Opera GX Stable', 'Bookmarks')), 'OperaProfile'),
        @((Join-PathSegments -Segments @($roamingApp, 'Telegram Desktop', 'tdata', 'key_datas')), 'TelegramAuth'),
        @((Join-PathSegments -Segments @($roamingApp, 'Zoom', 'bin')), 'ZoomBinaries'),
        @((Join-PathSegments -Segments @($localApp, 'CapCut', 'Apps')), 'CapCutBinaries'),
        @((Join-PathSegments -Segments @($localApp, 'CapCut', 'User Data', 'Projects')), 'CapCutProjects'),
        @((Join-PathSegments -Segments @($userProf, '.cache', 'chroma', 'onnx_models')), 'LocalAiModels'),
        @((Join-PathSegments -Segments @($userProf, '.cache', 'huggingface')), 'LocalAiModels'),
        @((Join-PathSegments -Segments @($userProf, '.ollama', 'models')), 'LocalAiModels'),
        @((Join-PathSegments -Segments @($userProf, '.claude-mem')), 'AgentMemory'),
        @((Join-PathSegments -Segments @($userProf, '.bun', 'bin')), 'DevRuntime'),
        @((Join-PathSegments -Segments @($userProf, '.gemini', 'config')), 'AgentConfig'),
        @((Join-PathSegments -Segments @($userProf, '.claude', 'plugins')), 'AgentConfig'),
        @((Join-PathSegments -Segments @($userProf, '.ssh')), 'UserCredentials')
    )) {
        & $addCandidate $pair[0] $pair[1]
    }

    $pwRoot = Join-Path -Path $localApp -ChildPath 'ms-playwright'
    if (Test-Path -LiteralPath $pwRoot) {
        try {
            $pwDi = New-Object System.IO.DirectoryInfo($pwRoot)
            foreach ($pat in @('chromium*', 'firefox*', 'webkit*')) {
                foreach ($sub in $pwDi.EnumerateDirectories($pat)) {
                    & $addCandidate $sub.FullName 'PlaywrightBrowser'
                }
            }
        } catch { }
    }

    $pkgsRoot = Join-Path -Path $localApp -ChildPath 'Packages'
    if (Test-Path -LiteralPath $pkgsRoot) {
        try {
            $pDi = New-Object System.IO.DirectoryInfo($pkgsRoot)
            foreach ($pkg in $pDi.EnumerateDirectories('*WhatsApp*')) {
                & $addCandidate (Join-Path -Path $pkg.FullName -ChildPath 'LocalState') 'WhatsAppLocalState'
            }
        } catch { }
    }

    return @($items.ToArray())
}

function Test-ProtectedPathIntegrity {
    param([object[]]$BeforeSnapshot)

    if (@($BeforeSnapshot).Count -eq 0) {
        return [pscustomobject]@{
            Status = 'PASS_NONE_PRESENT'; CheckedCount = 0; IntactCount = 0; MissingCount = 0; MissingItems = @()
        }
    }

    $intact = 0
    $missing = New-Object 'System.Collections.Generic.List[object]'
    foreach ($entry in $BeforeSnapshot) {
        if (-not (Test-Path -LiteralPath $entry.Path)) {
            [void]$missing.Add([pscustomobject]@{ Category = $entry.Category; Path = $entry.Path; Kind = $entry.Kind; Reason = 'Path missing after cleanup' })
            continue
        }
        if ($entry.Kind -eq 'File' -and $entry.SizeOrCount -gt 0) {
            try {
                $fi = New-Object System.IO.FileInfo($entry.Path)
                if ($fi.Length -eq 0) {
                    [void]$missing.Add([pscustomobject]@{ Category = $entry.Category; Path = $entry.Path; Kind = $entry.Kind; Reason = 'Protected file truncated to 0 bytes' })
                    continue
                }
            } catch { }
        }
        $intact++
    }

    return [pscustomobject]@{
        Status       = if ($missing.Count -eq 0) { 'PASS' } else { 'FAIL' }
        CheckedCount = $BeforeSnapshot.Count
        IntactCount  = $intact
        MissingCount = $missing.Count
        MissingItems = @($missing.ToArray())
    }
}

#endregion

#region Admin Updater Script Generator

function Write-AdminUpdaterCleanupScript {
    param([string]$OutputPath)

    if ([string]::IsNullOrWhiteSpace($OutputPath)) { return $null }
    if ($OutputPath.IndexOf('*') -ge 0 -or $OutputPath.IndexOf('?') -ge 0) {
        throw 'GenerateAdminUpdaterScript path must not contain wildcard characters.'
    }

    $resolved = $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($OutputPath.Trim())
    if ($resolved.StartsWith('\\', [System.StringComparison]::Ordinal)) {
        throw ('GenerateAdminUpdaterScript does not allow UNC/network output paths: {0}' -f $resolved)
    }
    $canonOut = Get-CanonicalPath -Path $resolved

    if (-not $canonOut.EndsWith('.ps1', [System.StringComparison]::OrdinalIgnoreCase)) {
        throw ('GenerateAdminUpdaterScript output path must end with .ps1: {0}' -f $canonOut)
    }

    $sysRoot = Get-CanonicalPath -Path $env:SystemRoot
    if ($canonOut.StartsWith(($sysRoot + '\'), [System.StringComparison]::OrdinalIgnoreCase) -or
        $canonOut -match '(?i)^[A-Za-z]:\\Program Files( \(x86\))?\\' -or
        $canonOut -match '(?i)(^|\\)System Volume Information(\\|$)') {
        throw ('Refusing to write generated script into protected system directory: {0}' -f $canonOut)
    }

    $parentDir = [System.IO.Path]::GetDirectoryName($canonOut)
    if ([string]::IsNullOrWhiteSpace($parentDir) -or -not (Test-Path -LiteralPath $parentDir)) {
        throw ('Parent directory for GenerateAdminUpdaterScript does not exist: {0}' -f $parentDir)
    }
    if ((Test-PathHasReparseAncestor -FullPath $parentDir) -or (Test-PathHasReparseAncestor -FullPath $canonOut)) {
        throw ('Refusing to write generated script through an NTFS ReparsePoint: {0}' -f $canonOut)
    }

    $scriptContent = @'
#Requires -Version 5.1
#Requires -RunAsAdministrator
<#
.SYNOPSIS
    Elevated allowlist-only cleaner for non-Windows Program Files browser updater caches.
.DESCRIPTION
    Generated by invoke-safe-cleanup.ps1. Defaults to -Mode DryRun.
    Strictly restricted to exact allowlisted browser updater download/CRX cache subpaths:
      - Google\GoogleUpdater\crx_cache
      - Google\Update\Download
      - Microsoft\EdgeUpdate\Download
      - BraveSoftware\Update\Download
    NEVER touches C:\Windows, browser binaries, user profiles, or NTFS ReparsePoints.
.PARAMETER Mode
    DryRun (default, read-only preview) or Execute (deletes allowlisted cache contents).
#>
[CmdletBinding()]
param(
    [ValidateSet('DryRun', 'Execute')]
    [string]$Mode = 'DryRun'
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

function ConvertTo-ExtendedPathLocal {
    param([string]$Path)
    if ($Path.Length -ge 248 -and $Path -match '^[A-Za-z]:\\' -and -not $Path.StartsWith('\\?\', [System.StringComparison]::Ordinal)) {
        return '\\?\' + $Path
    }
    return $Path
}

function Get-CanonicalPathLocal {
    param([string]$Path)
    $full = [System.IO.Path]::GetFullPath($Path.Trim())
    if ($full.Length -gt 3 -and $full.EndsWith('\', [System.StringComparison]::Ordinal)) {
        $full = $full.TrimEnd('\')
    }
    return $full
}

function Test-PathHasReparseAncestorLocal {
    param([string]$FullPath)
    $current = Get-CanonicalPathLocal -Path $FullPath
    while (-not [string]::IsNullOrEmpty($current) -and $current -notmatch '^[A-Za-z]:\\?$') {
        $ext = ConvertTo-ExtendedPathLocal -Path $current
        if ([System.IO.Directory]::Exists($ext) -or [System.IO.File]::Exists($ext)) {
            try {
                $attrs = [System.IO.File]::GetAttributes($ext)
                if (($attrs -band [System.IO.FileAttributes]::ReparsePoint) -ne 0) { return $true }
            } catch { return $true }
        }
        $parent = [System.IO.Path]::GetDirectoryName($current)
        if ([string]::IsNullOrEmpty($parent) -or $parent -ieq $current) { break }
        $current = $parent
    }
    return $false
}

# Servicing & updater safety preflight (read-only)
$servicingActive = (@(Get-Process -Name TiWorker,TrustedInstaller,MoUsoCoreWorker,wuauclt,UsoClient,dism,dismhost,SetupHost,msiexec -ErrorAction SilentlyContinue).Count -gt 0)
$rebootPending = (Test-Path -LiteralPath (Join-Path $env:SystemRoot 'WinSxS\pending.xml')) -or
                 (Test-Path -LiteralPath (Join-Path $env:SystemRoot 'WinSxS\reboot.xml')) -or
                 (Test-Path -LiteralPath 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Component Based Servicing\RebootPending') -or
                 (Test-Path -LiteralPath 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\WindowsUpdate\Auto Update\RebootRequired')
if ($Mode -eq 'Execute' -and ($servicingActive -or $rebootPending)) {
    Write-Warning 'Active Windows servicing or pending Windows Update reboot detected. Finish updates and reboot before running elevated cleanup.'
    exit 1
}
$activeUpdaters = @(Get-Process -Name GoogleUpdate,updater,MicrosoftEdgeUpdate,BraveUpdate -ErrorAction SilentlyContinue)
if ($activeUpdaters.Count -gt 0) {
    Write-Warning ('Browser updater process(es) active: ' + (($activeUpdaters | Select-Object -ExpandProperty ProcessName -Unique) -join ', ') + ' (locked files will be skipped safely).')
}

$sysRootLocal = Get-CanonicalPathLocal -Path $env:SystemRoot
$allowedRoots = New-Object 'System.Collections.Generic.List[string]'
$seenRoots = New-Object 'System.Collections.Generic.HashSet[string]' ([System.StringComparer]::OrdinalIgnoreCase)
$rels = @(
    'Google\GoogleUpdater\crx_cache',
    'Google\Update\Download',
    'Microsoft\EdgeUpdate\Download',
    'BraveSoftware\Update\Download'
)
foreach ($pfRoot in @([System.Environment]::GetEnvironmentVariable('ProgramFiles(x86)'), [System.Environment]::GetEnvironmentVariable('ProgramFiles'))) {
    if ([string]::IsNullOrWhiteSpace($pfRoot)) { continue }
    foreach ($rel in $rels) {
        $cand = Get-CanonicalPathLocal -Path (Join-Path -Path $pfRoot -ChildPath $rel)
        if ($cand.StartsWith(($sysRootLocal + '\'), [System.StringComparison]::OrdinalIgnoreCase)) { continue }
        if ($seenRoots.Add($cand)) { [void]$allowedRoots.Add($cand) }
    }
}

$sysDrive = $env:SystemDrive
$beforeDisk = Get-CimInstance -ClassName Win32_LogicalDisk -Filter ("DriveType=3 AND DeviceID='{0}'" -f $sysDrive)
$beforeFreeBytes = if ($null -ne $beforeDisk -and $null -ne $beforeDisk.FreeSpace) { [int64]$beforeDisk.FreeSpace } else { [int64]0 }

Write-Output '========================================================================'
Write-Output (' ADMIN BROWSER UPDATER CACHE CLEANER | Mode={0}' -f $Mode)
Write-Output '========================================================================'

$results = New-Object 'System.Collections.Generic.List[object]'
$totalFreed = [int64]0
$totalLocked = [int64]0

foreach ($target in $allowedRoots) {
    if (-not (Test-Path -LiteralPath $target)) { continue }
    if (Test-PathHasReparseAncestorLocal -FullPath $target) {
        [void]$results.Add([pscustomobject]@{ Path = $target; Status = 'Refused_ReparsePoint'; FreedMB = 0.0; LockedMB = 0.0 })
        continue
    }

    $freed = [int64]0
    $locked = [int64]0
    $stack = New-Object 'System.Collections.Generic.Stack[System.IO.DirectoryInfo]'
    $dirs = New-Object 'System.Collections.Generic.List[string]'
    $stack.Push((New-Object System.IO.DirectoryInfo((ConvertTo-ExtendedPathLocal -Path $target))))

    while ($stack.Count -gt 0) {
        $di = $stack.Pop()
        $entries = $null
        try { $entries = $di.EnumerateFileSystemInfos() } catch { continue }
        try {
            $enum = $entries.GetEnumerator()
            while ($true) {
                $hasNext = $false
                try { $hasNext = $enum.MoveNext() } catch { break }
                if (-not $hasNext) { break }
                $entry = $enum.Current
                if ($null -eq $entry) { continue }
                if (($entry.Attributes -band [System.IO.FileAttributes]::ReparsePoint) -ne 0) { continue }

                $cleanFull = $entry.FullName
                if ($cleanFull.StartsWith('\\?\', [System.StringComparison]::Ordinal)) { $cleanFull = $cleanFull.Substring(4) }
                $full = Get-CanonicalPathLocal -Path $cleanFull
                if (-not $full.StartsWith(($target + '\'), [System.StringComparison]::OrdinalIgnoreCase)) { continue }

                if ($entry -is [System.IO.DirectoryInfo]) {
                    [void]$dirs.Add($full)
                    try { $stack.Push((New-Object System.IO.DirectoryInfo((ConvertTo-ExtendedPathLocal -Path $full)))) } catch { }
                } elseif ($entry -is [System.IO.FileInfo]) {
                    $len = [int64]0
                    try { $len = [int64]$entry.Length } catch { }
                    if ($Mode -eq 'DryRun') {
                        $freed += $len
                    } else {
                        $extFile = ConvertTo-ExtendedPathLocal -Path $full
                        try {
                            if (($entry.Attributes -band [System.IO.FileAttributes]::ReadOnly) -ne 0) {
                                [System.IO.File]::SetAttributes($extFile, ($entry.Attributes -band (-bnot [System.IO.FileAttributes]::ReadOnly)))
                            }
                            [System.IO.File]::Delete($extFile)
                            $freed += $len
                        } catch {
                            $locked += $len
                        }
                    }
                }
            }
            if ($null -ne $enum) { $enum.Dispose() }
        } catch { }
    }

    if ($Mode -eq 'Execute') {
        for ($i = ($dirs.Count - 1); $i -ge 0; $i--) {
            try {
                $extD = ConvertTo-ExtendedPathLocal -Path $dirs[$i]
                $dAttrs = [System.IO.File]::GetAttributes($extD)
                if (($dAttrs -band [System.IO.FileAttributes]::ReadOnly) -ne 0) {
                    [System.IO.File]::SetAttributes($extD, ($dAttrs -band (-bnot [System.IO.FileAttributes]::ReadOnly)))
                }
                [System.IO.Directory]::Delete($extD, $false)
            } catch { }
        }
    }

    $totalFreed += $freed
    $totalLocked += $locked
    [void]$results.Add([pscustomobject]@{
        Path     = $target
        Status   = if ($Mode -eq 'DryRun') { 'DryRun' } else { 'Cleaned' }
        FreedMB  = [math]::Round(($freed / 1MB), 2)
        LockedMB = [math]::Round(($locked / 1MB), 2)
    })
}

$afterDisk = Get-CimInstance -ClassName Win32_LogicalDisk -Filter ("DriveType=3 AND DeviceID='{0}'" -f $sysDrive)
$afterFreeBytes = if ($null -ne $afterDisk -and $null -ne $afterDisk.FreeSpace) { [int64]$afterDisk.FreeSpace } else { [int64]0 }

if ($results.Count -eq 0) {
    Write-Output 'No allowlisted browser updater cache directories found.'
} else {
    ($results.ToArray() | Format-Table -AutoSize | Out-String).TrimEnd()
}

$verb = if ($Mode -eq 'DryRun') { 'Planned' } else { 'Freed' }
Write-Output ('Total {0} MB: {1} | Locked/Skipped MB: {2}' -f $verb, [math]::Round(($totalFreed / 1MB), 2), [math]::Round(($totalLocked / 1MB), 2))
Write-Output ('Drive {0} Free Space: Before={1} GB | After={2} GB | Delta={3} MB' -f $sysDrive, [math]::Round(($beforeFreeBytes / 1GB), 2), [math]::Round(($afterFreeBytes / 1GB), 2), [math]::Round((($afterFreeBytes - $beforeFreeBytes) / 1MB), 2))
'@

    [System.IO.File]::WriteAllText($canonOut, $scriptContent, (New-Object System.Text.UTF8Encoding($false)))
    return [pscustomobject]@{
        Path           = $canonOut
        PreviewCommand = ('powershell.exe -NoProfile -ExecutionPolicy Bypass -File "{0}" -Mode DryRun' -f $canonOut)
        ExecuteCommand = ('powershell.exe -NoProfile -ExecutionPolicy Bypass -File "{0}" -Mode Execute' -f $canonOut)
    }
}

#endregion

#region Allowlist Discovery (Mirrors audit-windows-storage.ps1)

function New-CleanTarget {
    param(
        [string]$GroupId,
        [string]$Label,
        [string]$Path,
        [bool]$UseAgeFilter = $false,
        [bool]$AdminAllowlist = $false
    )
    return [pscustomobject]@{
        GroupId        = $GroupId
        Label          = $Label
        Path           = $Path
        UseAgeFilter   = $UseAgeFilter
        AdminAllowlist = $AdminAllowlist
    }
}

function Find-WebView2CacheTargets {
    param([string]$SearchRoot, [string]$GroupId, [string]$LabelPrefix, [int]$MaxDepth = 5, [switch]$ServiceWorkerOnly)
    $found = New-Object 'System.Collections.Generic.List[object]'
    if ([string]::IsNullOrWhiteSpace($SearchRoot) -or -not (Test-Path -LiteralPath $SearchRoot)) { return @() }
    if (Test-PathHasReparseAncestor -FullPath $SearchRoot) { return @() }

    $cacheSubdirs = @('Cache', 'Code Cache', 'GPUCache', 'DawnCache', 'DawnGraphiteCache', 'DawnWebGPUCache', 'Media Cache', 'Shared Dictionary')
    $skipDirNames = @('LocalState', 'IndexedDB', 'Local Storage', 'Session Storage', 'Sessions', 'Extensions', 'Service Worker', 'Cookies', 'Network', '.git')
    $stack = New-Object 'System.Collections.Generic.Stack[object]'
    try { $stack.Push(@((New-Object System.IO.DirectoryInfo((ConvertTo-ExtendedPath -Path $SearchRoot))), 0)) } catch { return @() }

    while ($stack.Count -gt 0) {
        $frame = $stack.Pop()
        $di = [System.IO.DirectoryInfo]$frame[0]
        $depth = [int]$frame[1]

        if ($di.Name -ieq 'EBWebView') {
            $ebClean = $di.FullName
            if ($ebClean.StartsWith('\\?\', [System.StringComparison]::Ordinal)) { $ebClean = $ebClean.Substring(4) }
            $profileDirs = New-Object 'System.Collections.Generic.List[string]'
            $def = Join-Path -Path $ebClean -ChildPath 'Default'
            if (Test-Path -LiteralPath $def) { [void]$profileDirs.Add($def) }
            try {
                foreach ($sub in $di.EnumerateDirectories('Profile *')) {
                    if (-not (Test-IsReparsePoint -Entry $sub)) {
                        $subClean = $sub.FullName
                        if ($subClean.StartsWith('\\?\', [System.StringComparison]::Ordinal)) { $subClean = $subClean.Substring(4) }
                        [void]$profileDirs.Add($subClean)
                    }
                }
            } catch { }
            foreach ($pDir in $profileDirs) {
                if ($ServiceWorkerOnly) {
                    foreach ($swSub in @('CacheStorage', 'ScriptCache')) {
                        $swPath = Join-PathSegments -Segments @($pDir, 'Service Worker', $swSub)
                        if (Test-Path -LiteralPath $swPath) {
                            [void]$found.Add((New-CleanTarget -GroupId 'G6_OptionalServiceWorker' -Label ($LabelPrefix + ':EBWebView:ServiceWorker:' + $swSub) -Path $swPath))
                        }
                    }
                } else {
                    foreach ($cSub in $cacheSubdirs) {
                        $cPath = Join-Path -Path $pDir -ChildPath $cSub
                        if (Test-Path -LiteralPath $cPath) {
                            [void]$found.Add((New-CleanTarget -GroupId $GroupId -Label ($LabelPrefix + ':EBWebView:' + $cSub) -Path $cPath))
                        }
                    }
                }
            }
            continue
        }

        if ($depth -ge $MaxDepth) { continue }
        try {
            foreach ($child in $di.EnumerateDirectories()) {
                if (Test-IsReparsePoint -Entry $child) { continue }
                if ($skipDirNames -contains $child.Name) { continue }
                $stack.Push(@($child, ($depth + 1)))
            }
        } catch { }
    }
    return @($found.ToArray())
}

function Get-DirectAllowlistTargetsForGroup {
    param([string]$GroupId)

    $list = New-Object 'System.Collections.Generic.List[object]'
    $localApp = $env:LOCALAPPDATA
    $roamingApp = $env:APPDATA
    $userProf = $env:USERPROFILE

    switch ($GroupId) {
        'G1_Browsers' {
            $chromiumBrowsers = @(
                @{ Name = 'Chrome';       Root = (Join-PathSegments -Segments @($localApp, 'Google', 'Chrome', 'User Data')) },
                @{ Name = 'ChromeBeta';   Root = (Join-PathSegments -Segments @($localApp, 'Google', 'Chrome Beta', 'User Data')) },
                @{ Name = 'ChromeDev';    Root = (Join-PathSegments -Segments @($localApp, 'Google', 'Chrome Dev', 'User Data')) },
                @{ Name = 'ChromeCanary'; Root = (Join-PathSegments -Segments @($localApp, 'Google', 'Chrome SxS', 'User Data')) },
                @{ Name = 'Edge';         Root = (Join-PathSegments -Segments @($localApp, 'Microsoft', 'Edge', 'User Data')) },
                @{ Name = 'EdgeBeta';     Root = (Join-PathSegments -Segments @($localApp, 'Microsoft', 'Edge Beta', 'User Data')) },
                @{ Name = 'EdgeDev';      Root = (Join-PathSegments -Segments @($localApp, 'Microsoft', 'Edge Dev', 'User Data')) },
                @{ Name = 'EdgeCanary';   Root = (Join-PathSegments -Segments @($localApp, 'Microsoft', 'Edge SxS', 'User Data')) },
                @{ Name = 'Brave';        Root = (Join-PathSegments -Segments @($localApp, 'BraveSoftware', 'Brave-Browser', 'User Data')) },
                @{ Name = 'Vivaldi';      Root = (Join-PathSegments -Segments @($localApp, 'Vivaldi', 'User Data')) },
                @{ Name = 'Chromium';     Root = (Join-PathSegments -Segments @($localApp, 'Chromium', 'User Data')) },
                @{ Name = 'Opera';        Root = (Join-PathSegments -Segments @($localApp, 'Opera Software', 'Opera Stable')) },
                @{ Name = 'OperaGX';      Root = (Join-PathSegments -Segments @($localApp, 'Opera Software', 'Opera GX Stable')) }
            )
            $rootCaches = @('GrShaderCache', 'ShaderCache', 'GraphiteDawnCache', 'Crashpad\reports', 'BrowserMetrics')
            $profCaches = @('Cache', 'Code Cache', 'GPUCache', 'DawnCache', 'DawnGraphiteCache', 'DawnWebGPUCache', 'Media Cache', 'Shared Dictionary')

            $pkgsArcRoot = Join-Path -Path $localApp -ChildPath 'Packages'
            if ((Test-Path -LiteralPath $pkgsArcRoot) -and -not (Test-PathHasReparseAncestor -FullPath $pkgsArcRoot)) {
                try {
                    $arcPdi = New-Object System.IO.DirectoryInfo((ConvertTo-ExtendedPath -Path $pkgsArcRoot))
                    foreach ($arcPkg in $arcPdi.EnumerateDirectories('TheBrowserCompany.Arc_*')) {
                        if (Test-IsReparsePoint -Entry $arcPkg) { continue }
                        $arcUd = Join-PathSegments -Segments @($arcPkg.FullName, 'LocalCache', 'Local', 'Arc', 'User Data')
                        if (Test-Path -LiteralPath $arcUd) {
                            $chromiumBrowsers += @{ Name = 'Arc'; Root = $arcUd }
                        }
                    }
                } catch { }
            }

            foreach ($b in $chromiumBrowsers) {
                if (-not (Test-Path -LiteralPath $b.Root)) { continue }
                if (Test-PathHasReparseAncestor -FullPath $b.Root) { continue }
                foreach ($rc in ($rootCaches + $profCaches)) {
                    $p = Join-Path -Path $b.Root -ChildPath $rc
                    if (Test-Path -LiteralPath $p) {
                        [void]$list.Add((New-CleanTarget -GroupId 'G1_Browsers' -Label ($b.Name + ':' + $rc) -Path $p))
                    }
                }
                try {
                    $rdi = New-Object System.IO.DirectoryInfo((ConvertTo-ExtendedPath -Path $b.Root))
                    foreach ($sub in $rdi.EnumerateDirectories()) {
                        if (Test-IsReparsePoint -Entry $sub) { continue }
                        if ($sub.Name -ieq 'Default' -or $sub.Name -ieq 'Guest Profile' -or $sub.Name -ieq 'System Profile' -or $sub.Name -like 'Profile *') {
                            foreach ($pc in $profCaches) {
                                $p = Join-Path -Path $sub.FullName -ChildPath $pc
                                if (Test-Path -LiteralPath $p) {
                                    [void]$list.Add((New-CleanTarget -GroupId 'G1_Browsers' -Label ($b.Name + ':' + $sub.Name + ':' + $pc) -Path $p))
                                }
                            }
                        }
                    }
                } catch { }
            }

            foreach ($g in @(
                @{ Name = 'Firefox';   Root = (Join-PathSegments -Segments @($localApp, 'Mozilla', 'Firefox', 'Profiles')) },
                @{ Name = 'Waterfox';  Root = (Join-PathSegments -Segments @($localApp, 'Waterfox', 'Profiles')) },
                @{ Name = 'Zen';       Root = (Join-PathSegments -Segments @($localApp, 'zen', 'Profiles')) },
                @{ Name = 'LibreWolf'; Root = (Join-PathSegments -Segments @($localApp, 'LibreWolf', 'Profiles')) }
            )) {
                if (-not (Test-Path -LiteralPath $g.Root)) { continue }
                if (Test-PathHasReparseAncestor -FullPath $g.Root) { continue }
                try {
                    $gdi = New-Object System.IO.DirectoryInfo((ConvertTo-ExtendedPath -Path $g.Root))
                    foreach ($prof in $gdi.EnumerateDirectories()) {
                        if (Test-IsReparsePoint -Entry $prof) { continue }
                        foreach ($gc in @('cache2', 'startupCache', 'jumpListCache', 'thumbnails', 'shader-cache')) {
                            $p = Join-Path -Path $prof.FullName -ChildPath $gc
                            if (Test-Path -LiteralPath $p) {
                                [void]$list.Add((New-CleanTarget -GroupId 'G1_Browsers' -Label ($g.Name + ':' + $prof.Name + ':' + $gc) -Path $p))
                            }
                        }
                    }
                } catch { }
            }
        }

        'G2_TempAndLogs' {
            [void]$list.Add((New-CleanTarget -GroupId 'G2_TempAndLogs' -Label 'LocalAppData:Temp' -Path (Join-Path -Path $localApp -ChildPath 'Temp') -UseAgeFilter $true))
            $normSysRoot = Get-CanonicalPath -Path $env:SystemRoot
            foreach ($envName in @('TEMP', 'TMP')) {
                $envTemp = [System.Environment]::GetEnvironmentVariable($envName)
                if (-not [string]::IsNullOrWhiteSpace($envTemp)) {
                    $normT = Get-CanonicalPath -Path $envTemp
                    if (-not $normT.Equals($normSysRoot, [System.StringComparison]::OrdinalIgnoreCase) -and
                        -not $normT.StartsWith(($normSysRoot + '\'), [System.StringComparison]::OrdinalIgnoreCase)) {
                        [void]$list.Add((New-CleanTarget -GroupId 'G2_TempAndLogs' -Label ('Env:' + $envName) -Path $envTemp -UseAgeFilter $true))
                    }
                }
            }
            foreach ($item in @(
                @{ Label = 'User:CrashDumps';   Path = (Join-Path -Path $localApp -ChildPath 'CrashDumps'); Age = $false },
                @{ Label = 'WER:ReportArchive'; Path = (Join-PathSegments -Segments @($localApp, 'Microsoft', 'Windows', 'WER', 'ReportArchive')); Age = $false },
                @{ Label = 'WER:ReportQueue';   Path = (Join-PathSegments -Segments @($localApp, 'Microsoft', 'Windows', 'WER', 'ReportQueue')); Age = $false },
                @{ Label = 'SquirrelTemp';      Path = (Join-Path -Path $localApp -ChildPath 'SquirrelTemp'); Age = $true }
            )) {
                if (Test-Path -LiteralPath $item.Path) {
                    [void]$list.Add((New-CleanTarget -GroupId 'G2_TempAndLogs' -Label $item.Label -Path $item.Path -UseAgeFilter $item.Age))
                }
            }
            $pkgsRoot = Join-Path -Path $localApp -ChildPath 'Packages'
            if ((Test-Path -LiteralPath $pkgsRoot) -and -not (Test-PathHasReparseAncestor -FullPath $pkgsRoot)) {
                try {
                    $pdi = New-Object System.IO.DirectoryInfo((ConvertTo-ExtendedPath -Path $pkgsRoot))
                    foreach ($pkg in $pdi.EnumerateDirectories()) {
                        if (Test-IsReparsePoint -Entry $pkg) { continue }
                        $ts = Join-Path -Path $pkg.FullName -ChildPath 'TempState'
                        if (Test-Path -LiteralPath $ts) {
                            [void]$list.Add((New-CleanTarget -GroupId 'G2_TempAndLogs' -Label ('UWP:TempState:' + $pkg.Name) -Path $ts -UseAgeFilter $true))
                        }
                    }
                } catch { }
            }
        }

        'G3_AppWebViewAndElectron' {
            $electronStd = @('Cache', 'Code Cache', 'GPUCache', 'DawnCache', 'DawnGraphiteCache', 'DawnWebGPUCache', 'Crashpad\reports')
            $editorStd = @('Cache', 'Code Cache', 'GPUCache', 'DawnCache', 'DawnGraphiteCache', 'DawnWebGPUCache', 'CachedData', 'CachedExtensionVSIXs', 'Crashpad\reports', 'logs')
            foreach ($app in @(
                @{ Name = 'VSCode';         Root = (Join-Path -Path $roamingApp -ChildPath 'Code');            Subs = $editorStd },
                @{ Name = 'VSCodeInsiders'; Root = (Join-Path -Path $roamingApp -ChildPath 'Code - Insiders'); Subs = $editorStd },
                @{ Name = 'Cursor';         Root = (Join-Path -Path $roamingApp -ChildPath 'Cursor');          Subs = $editorStd },
                @{ Name = 'Windsurf';       Root = (Join-Path -Path $roamingApp -ChildPath 'Windsurf');        Subs = $editorStd },
                @{ Name = 'Antigravity';    Root = (Join-Path -Path $roamingApp -ChildPath 'Antigravity');     Subs = $editorStd },
                @{ Name = 'AntigravityIDE'; Root = (Join-Path -Path $roamingApp -ChildPath 'Antigravity IDE'); Subs = $editorStd },
                @{ Name = 'AntigravityCli'; Root = (Join-PathSegments -Segments @($userProf, '.gemini', 'antigravity')); Subs = @('cache') },
                @{ Name = 'Zoom';           Root = (Join-Path -Path $roamingApp -ChildPath 'Zoom');            Subs = @('logs') },
                @{ Name = 'Telegram';       Root = (Join-PathSegments -Segments @($roamingApp, 'Telegram Desktop', 'tdata', 'user_data')); Subs = @('cache', 'media_cache') },
                @{ Name = 'BattleNet';      Root = (Join-Path -Path $localApp   -ChildPath 'Battle.net');      Subs = @('Cache', 'BrowserCache', 'Logs') },
                @{ Name = 'Discord';        Root = (Join-Path -Path $roamingApp -ChildPath 'discord');         Subs = $electronStd },
                @{ Name = 'DiscordPTB';     Root = (Join-Path -Path $roamingApp -ChildPath 'discordptb');      Subs = $electronStd },
                @{ Name = 'DiscordCanary';  Root = (Join-Path -Path $roamingApp -ChildPath 'discordcanary');   Subs = $electronStd },
                @{ Name = 'Slack';          Root = (Join-Path -Path $roamingApp -ChildPath 'Slack');           Subs = ($electronStd + @('logs')) },
                @{ Name = 'TeamsClassic';   Root = (Join-PathSegments -Segments @($roamingApp, 'Microsoft', 'Teams')); Subs = @('Cache', 'Code Cache', 'GPUCache', 'blob_storage', 'tmp') },
                @{ Name = 'NewOutlookLogs'; Root = (Join-PathSegments -Segments @($localApp, 'Microsoft', 'Olk')); Subs = @('Logs') },
                @{ Name = 'GeminiTmp';      Root = (Join-PathSegments -Segments @($userProf, '.gemini'));      Subs = @('tmp') },
                @{ Name = 'ClaudeDebug';    Root = (Join-PathSegments -Segments @($userProf, '.claude'));      Subs = @('debug') },
                @{ Name = 'Notion';         Root = (Join-Path -Path $roamingApp -ChildPath 'Notion');          Subs = $electronStd },
                @{ Name = 'Obsidian';       Root = (Join-Path -Path $roamingApp -ChildPath 'obsidian');        Subs = $electronStd },
                @{ Name = 'Figma';          Root = (Join-Path -Path $roamingApp -ChildPath 'Figma');           Subs = $electronStd },
                @{ Name = 'Postman';        Root = (Join-Path -Path $roamingApp -ChildPath 'Postman');         Subs = $electronStd },
                @{ Name = 'ClaudeDesktop';  Root = (Join-Path -Path $roamingApp -ChildPath 'Claude');          Subs = $electronStd },
                @{ Name = 'Spotify';        Root = (Join-Path -Path $localApp   -ChildPath 'Spotify');         Subs = @('Data', 'Browser\Cache', 'Browser\Code Cache', 'Browser\GPUCache') },
                @{ Name = 'SteamWebCache';  Root = (Join-PathSegments -Segments @($localApp, 'Steam', 'htmlcache')); Subs = @('Cache', 'Code Cache', 'GPUCache') }
            )) {
                if (-not (Test-Path -LiteralPath $app.Root)) { continue }
                if (Test-PathHasReparseAncestor -FullPath $app.Root) { continue }
                foreach ($sub in $app.Subs) {
                    $p = Join-Path -Path $app.Root -ChildPath $sub
                    if (Test-Path -LiteralPath $p) {
                        $useAge = ($app.Name -eq 'GeminiTmp' -or $app.Name -eq 'ClaudeDebug')
                        [void]$list.Add((New-CleanTarget -GroupId 'G3_AppWebViewAndElectron' -Label ($app.Name + ':' + $sub) -Path $p -UseAgeFilter $useAge))
                    }
                }
            }

            $jbRoot = Join-Path -Path $localApp -ChildPath 'JetBrains'
            if ((Test-Path -LiteralPath $jbRoot) -and -not (Test-PathHasReparseAncestor -FullPath $jbRoot)) {
                try {
                    $jbDi = New-Object System.IO.DirectoryInfo((ConvertTo-ExtendedPath -Path $jbRoot))
                    foreach ($prod in $jbDi.EnumerateDirectories()) {
                        if (Test-IsReparsePoint -Entry $prod) { continue }
                        if ($prod.Name -ieq 'Toolbox') { continue }
                        foreach ($sub in @('log', 'tmp')) {
                            $p = Join-Path -Path $prod.FullName -ChildPath $sub
                            if (Test-Path -LiteralPath $p) {
                                [void]$list.Add((New-CleanTarget -GroupId 'G3_AppWebViewAndElectron' -Label ('JetBrains:' + $prod.Name + ':' + $sub) -Path $p -UseAgeFilter $true))
                            }
                        }
                    }
                } catch { }
            }

            $pkgsSlackRoot = Join-Path -Path $localApp -ChildPath 'Packages'
            if ((Test-Path -LiteralPath $pkgsSlackRoot) -and -not (Test-PathHasReparseAncestor -FullPath $pkgsSlackRoot)) {
                try {
                    $sPdi = New-Object System.IO.DirectoryInfo((ConvertTo-ExtendedPath -Path $pkgsSlackRoot))
                    foreach ($spkg in $sPdi.EnumerateDirectories('*Slack*')) {
                        if (Test-IsReparsePoint -Entry $spkg) { continue }
                        $sr = Join-PathSegments -Segments @($spkg.FullName, 'LocalCache', 'Roaming', 'Slack')
                        if (Test-Path -LiteralPath $sr) {
                            foreach ($sub in ($electronStd + @('logs'))) {
                                $p = Join-Path -Path $sr -ChildPath $sub
                                if (Test-Path -LiteralPath $p) {
                                    [void]$list.Add((New-CleanTarget -GroupId 'G3_AppWebViewAndElectron' -Label ('SlackMSIX:' + $sub) -Path $p))
                                }
                            }
                        }
                    }
                } catch { }
            }

            $epicSaved = Join-PathSegments -Segments @($localApp, 'EpicGamesLauncher', 'Saved')
            if ((Test-Path -LiteralPath $epicSaved) -and -not (Test-PathHasReparseAncestor -FullPath $epicSaved)) {
                try {
                    $edi = New-Object System.IO.DirectoryInfo((ConvertTo-ExtendedPath -Path $epicSaved))
                    foreach ($wc in $edi.EnumerateDirectories('webcache*')) {
                        if (Test-IsReparsePoint -Entry $wc) { continue }
                        foreach ($sub in @('Cache', 'Code Cache', 'GPUCache')) {
                            $p = Join-Path -Path $wc.FullName -ChildPath $sub
                            if (Test-Path -LiteralPath $p) {
                                [void]$list.Add((New-CleanTarget -GroupId 'G3_AppWebViewAndElectron' -Label ('Epic:' + $wc.Name + ':' + $sub) -Path $p))
                            }
                        }
                    }
                } catch { }
            }

            $pkgsRoot = Join-Path -Path $localApp -ChildPath 'Packages'
            if ((Test-Path -LiteralPath $pkgsRoot) -and -not (Test-PathHasReparseAncestor -FullPath $pkgsRoot)) {
                try {
                    $pdi = New-Object System.IO.DirectoryInfo((ConvertTo-ExtendedPath -Path $pkgsRoot))
                    foreach ($pkg in $pdi.EnumerateDirectories()) {
                        if (Test-IsReparsePoint -Entry $pkg) { continue }
                        $lc = Join-Path -Path $pkg.FullName -ChildPath 'LocalCache'
                        if (Test-Path -LiteralPath $lc) {
                            foreach ($t in @(Find-WebView2CacheTargets -SearchRoot $lc -GroupId 'G3_AppWebViewAndElectron' -LabelPrefix ('UWP:' + $pkg.Name) -MaxDepth 5)) {
                                [void]$list.Add($t)
                            }
                        }
                    }
                } catch { }
            }

            foreach ($wvExtra in @(
                @{ Prefix = 'NewOutlook'; Root = (Join-PathSegments -Segments @($localApp, 'Microsoft', 'Olk')) },
                @{ Prefix = 'ZoomWV2';    Root = (Join-PathSegments -Segments @($roamingApp, 'Zoom', 'data', 'WebView2')) },
                @{ Prefix = 'OfficeWef';  Root = (Join-PathSegments -Segments @($localApp, 'Microsoft', 'Office', '16.0', 'Wef')) },
                @{ Prefix = 'OneDrive';   Root = (Join-PathSegments -Segments @($localApp, 'Microsoft', 'OneDrive')) }
            )) {
                if (Test-Path -LiteralPath $wvExtra.Root) {
                    foreach ($t in @(Find-WebView2CacheTargets -SearchRoot $wvExtra.Root -GroupId 'G3_AppWebViewAndElectron' -LabelPrefix $wvExtra.Prefix -MaxDepth 4)) {
                        [void]$list.Add($t)
                    }
                }
            }
        }

        'G4_CreativeAndGpuUser' {
            $localLow = Join-PathSegments -Segments @($userProf, 'AppData', 'LocalLow')
            foreach ($item in @(
                @{ Label = 'GPU:D3DSCache';              Path = (Join-Path -Path $localApp -ChildPath 'D3DSCache') },
                @{ Label = 'GPU:DirectXShaderCache';     Path = (Join-PathSegments -Segments @($localApp, 'Microsoft', 'DirectX Shader Cache')) },
                @{ Label = 'GPU:NVIDIA:DXCache';         Path = (Join-PathSegments -Segments @($localApp, 'NVIDIA', 'DXCache')) },
                @{ Label = 'GPU:NVIDIA:GLCache';         Path = (Join-PathSegments -Segments @($localApp, 'NVIDIA', 'GLCache')) },
                @{ Label = 'GPU:NVIDIA:NV_Cache';        Path = (Join-PathSegments -Segments @($localApp, 'NVIDIA Corporation', 'NV_Cache')) },
                @{ Label = 'GPU:NVIDIA:AppCefCache';     Path = (Join-PathSegments -Segments @($localApp, 'NVIDIA Corporation', 'NVIDIA App', 'CefCache')) },
                @{ Label = 'GPU:NVIDIA:GFECefCache';     Path = (Join-PathSegments -Segments @($localApp, 'NVIDIA Corporation', 'NVIDIA GeForce Experience', 'CefCache')) },
                @{ Label = 'GPU:NVIDIA:LocalLowDXCache'; Path = (Join-PathSegments -Segments @($localLow, 'NVIDIA', 'PerDriverVersion', 'DXCache')) },
                @{ Label = 'GPU:NVIDIA:ComputeCache';    Path = (Join-PathSegments -Segments @($roamingApp, 'NVIDIA', 'ComputeCache')) },
                @{ Label = 'GPU:AMD:DxCache';            Path = (Join-PathSegments -Segments @($localApp, 'AMD', 'DxCache')) },
                @{ Label = 'GPU:AMD:DxcCache';           Path = (Join-PathSegments -Segments @($localApp, 'AMD', 'DxcCache')) },
                @{ Label = 'GPU:AMD:GLCache';            Path = (Join-PathSegments -Segments @($localApp, 'AMD', 'GLCache')) },
                @{ Label = 'GPU:AMD:VkCache';            Path = (Join-PathSegments -Segments @($localApp, 'AMD', 'VkCache')) },
                @{ Label = 'GPU:Intel:ShaderCache';      Path = (Join-PathSegments -Segments @($localApp, 'Intel', 'ShaderCache')) },
                @{ Label = 'GPU:Intel:LocalLowShader';   Path = (Join-PathSegments -Segments @($localLow, 'Intel', 'ShaderCache')) },
                @{ Label = 'CapCut:Cache';               Path = (Join-PathSegments -Segments @($localApp, 'CapCut', 'User Data', 'Cache')) },
                @{ Label = 'CapCut:TTNetNetlog';         Path = (Join-PathSegments -Segments @($localApp, 'CapCut', 'User Data', 'TTNet', 'netlog')) },
                @{ Label = 'CapCut:Logs';                Path = (Join-PathSegments -Segments @($localApp, 'CapCut', 'User Data', 'Log')) },
                @{ Label = 'CapCut:Crash';               Path = (Join-PathSegments -Segments @($localApp, 'CapCut', 'User Data', 'Crash')) },
                @{ Label = 'Adobe:MediaCacheFiles';      Path = (Join-PathSegments -Segments @($roamingApp, 'Adobe', 'Common', 'Media Cache Files')) },
                @{ Label = 'Adobe:MediaCache';           Path = (Join-PathSegments -Segments @($roamingApp, 'Adobe', 'Common', 'Media Cache')) },
                @{ Label = 'Adobe:PeakFiles';            Path = (Join-PathSegments -Segments @($roamingApp, 'Adobe', 'Common', 'Peak Files')) },
                @{ Label = 'Adobe:CameraRawCache';       Path = (Join-PathSegments -Segments @($localApp, 'Adobe', 'CameraRaw', 'Cache')) },
                @{ Label = 'Adobe:CameraRawCache2';      Path = (Join-PathSegments -Segments @($localApp, 'Adobe', 'CameraRaw', 'Cache2')) },
                @{ Label = 'Adobe:LocalLogs';            Path = (Join-PathSegments -Segments @($localApp, 'Adobe', 'Logs')) },
                @{ Label = 'Adobe:RoamingLogs';          Path = (Join-PathSegments -Segments @($roamingApp, 'Adobe', 'Logs')) },
                @{ Label = 'Adobe:Dunamis';              Path = (Join-Path -Path $roamingApp -ChildPath 'com.adobe.dunamis') },
                @{ Label = 'ASUS:ArmouryCrateLogs';      Path = (Join-PathSegments -Segments @($localApp, 'ASUS', 'Armoury Crate', 'Logs')) },
                @{ Label = 'DaVinciResolve:Logs';        Path = (Join-PathSegments -Segments @($roamingApp, 'Blackmagic Design', 'DaVinci Resolve', 'Support', 'logs')) },
                @{ Label = 'Blender:Cache';              Path = (Join-PathSegments -Segments @($localApp, 'Blender Foundation', 'Blender', 'Cache')) },
                @{ Label = 'OBS:Logs';                   Path = (Join-PathSegments -Segments @($roamingApp, 'obs-studio', 'logs')) },
                @{ Label = 'OBS:Crashes';                Path = (Join-PathSegments -Segments @($roamingApp, 'obs-studio', 'crashes')) }
            )) {
                if (Test-Path -LiteralPath $item.Path) {
                    [void]$list.Add((New-CleanTarget -GroupId 'G4_CreativeAndGpuUser' -Label $item.Label -Path $item.Path))
                }
            }
        }

        'G5_DevPackageCaches' {
            # Direct safe non-hardlinked dev caches ONLY (uv/pnpm/npm/go handled by command-backed phase)
            foreach ($item in @(
                @{ Label = 'pip:cache';         Path = (Join-PathSegments -Segments @($localApp, 'pip', 'cache')) },
                @{ Label = 'bun:install-cache'; Path = (Join-PathSegments -Segments @($userProf, '.bun', 'install', 'cache')) },
                @{ Label = 'yarn:cache';        Path = (Join-PathSegments -Segments @($localApp, 'Yarn', 'Cache')) },
                @{ Label = 'nuget:v3-cache';    Path = (Join-PathSegments -Segments @($localApp, 'NuGet', 'v3-cache')) },
                @{ Label = 'nuget:plugins';     Path = (Join-PathSegments -Segments @($localApp, 'NuGet', 'plugins-cache')) },
                @{ Label = 'composer:files';    Path = (Join-PathSegments -Segments @($localApp, 'Composer', 'files')) },
                @{ Label = 'composer:repo';     Path = (Join-PathSegments -Segments @($localApp, 'Composer', 'repo')) },
                @{ Label = 'typescript:cache';  Path = (Join-Path -Path $localApp -ChildPath 'TypeScript') },
                @{ Label = 'node-gyp:cache';    Path = (Join-PathSegments -Segments @($localApp, 'node-gyp', 'Cache')) },
                @{ Label = 'cargo:crate-cache';      Path = (Join-PathSegments -Segments @($userProf, '.cargo', 'registry', 'cache')) },
                @{ Label = 'electron:cache';         Path = (Join-PathSegments -Segments @($localApp, 'electron', 'Cache')) },
                @{ Label = 'electron-builder:cache'; Path = (Join-PathSegments -Segments @($localApp, 'electron-builder', 'Cache')) }
            )) {
                if (Test-Path -LiteralPath $item.Path) {
                    [void]$list.Add((New-CleanTarget -GroupId 'G5_DevPackageCaches' -Label $item.Label -Path $item.Path))
                }
            }

            # MCP Browser Profiles: target ONLY Chromium pure cache subdirs (never profile root / Local State / Cookies!)
            $mcpCacheSubs = @('Cache', 'Code Cache', 'GPUCache', 'DawnCache', 'DawnGraphiteCache', 'DawnWebGPUCache', 'GrShaderCache', 'ShaderCache', 'GraphiteDawnCache', 'BrowserMetrics', 'Shared Dictionary')
            foreach ($mcpRootSpec in @(
                @{ Prefix = 'mcp:chrome-devtools'; Root = (Join-PathSegments -Segments @($userProf, '.cache', 'chrome-devtools-mcp')) },
                @{ Prefix = 'mcp:ms-playwright';   Root = (Join-Path -Path $localApp -ChildPath 'ms-playwright-mcp') }
            )) {
                if (-not (Test-Path -LiteralPath $mcpRootSpec.Root) -or (Test-PathHasReparseAncestor -FullPath $mcpRootSpec.Root)) { continue }
                $mcpProfileDirs = New-Object 'System.Collections.Generic.List[string]'
                [void]$mcpProfileDirs.Add($mcpRootSpec.Root)
                try {
                    $mDi = New-Object System.IO.DirectoryInfo((ConvertTo-ExtendedPath -Path $mcpRootSpec.Root))
                    foreach ($sub in $mDi.EnumerateDirectories()) {
                        if (Test-IsReparsePoint -Entry $sub) { continue }
                        [void]$mcpProfileDirs.Add($sub.FullName)
                        $defSub = Join-Path -Path $sub.FullName -ChildPath 'Default'
                        if (Test-Path -LiteralPath $defSub) { [void]$mcpProfileDirs.Add($defSub) }
                    }
                } catch { }
                foreach ($mpd in $mcpProfileDirs) {
                    foreach ($mc in $mcpCacheSubs) {
                        $cp = Join-Path -Path $mpd -ChildPath $mc
                        if (Test-Path -LiteralPath $cp) {
                            [void]$list.Add((New-CleanTarget -GroupId 'G5_DevPackageCaches' -Label ($mcpRootSpec.Prefix + ':' + $mc) -Path $cp))
                        }
                    }
                }
            }
        }

        'G6_OptionalServiceWorker' {
            $swBrowsers = @(
                @{ Name = 'Chrome';       Root = (Join-PathSegments -Segments @($localApp, 'Google', 'Chrome', 'User Data')) },
                @{ Name = 'ChromeBeta';   Root = (Join-PathSegments -Segments @($localApp, 'Google', 'Chrome Beta', 'User Data')) },
                @{ Name = 'ChromeDev';    Root = (Join-PathSegments -Segments @($localApp, 'Google', 'Chrome Dev', 'User Data')) },
                @{ Name = 'ChromeCanary'; Root = (Join-PathSegments -Segments @($localApp, 'Google', 'Chrome SxS', 'User Data')) },
                @{ Name = 'Edge';         Root = (Join-PathSegments -Segments @($localApp, 'Microsoft', 'Edge', 'User Data')) },
                @{ Name = 'EdgeBeta';     Root = (Join-PathSegments -Segments @($localApp, 'Microsoft', 'Edge Beta', 'User Data')) },
                @{ Name = 'EdgeDev';      Root = (Join-PathSegments -Segments @($localApp, 'Microsoft', 'Edge Dev', 'User Data')) },
                @{ Name = 'EdgeCanary';   Root = (Join-PathSegments -Segments @($localApp, 'Microsoft', 'Edge SxS', 'User Data')) },
                @{ Name = 'Brave';        Root = (Join-PathSegments -Segments @($localApp, 'BraveSoftware', 'Brave-Browser', 'User Data')) },
                @{ Name = 'Vivaldi';      Root = (Join-PathSegments -Segments @($localApp, 'Vivaldi', 'User Data')) },
                @{ Name = 'Chromium';     Root = (Join-PathSegments -Segments @($localApp, 'Chromium', 'User Data')) },
                @{ Name = 'Opera';        Root = (Join-PathSegments -Segments @($localApp, 'Opera Software', 'Opera Stable')) },
                @{ Name = 'OperaGX';      Root = (Join-PathSegments -Segments @($localApp, 'Opera Software', 'Opera GX Stable')) }
            )
            $pkgsSwRoot = Join-Path -Path $localApp -ChildPath 'Packages'
            if ((Test-Path -LiteralPath $pkgsSwRoot) -and -not (Test-PathHasReparseAncestor -FullPath $pkgsSwRoot)) {
                try {
                    $arcSwDi = New-Object System.IO.DirectoryInfo((ConvertTo-ExtendedPath -Path $pkgsSwRoot))
                    foreach ($arcPkg in $arcSwDi.EnumerateDirectories('TheBrowserCompany.Arc_*')) {
                        if (Test-IsReparsePoint -Entry $arcPkg) { continue }
                        $arcUd = Join-PathSegments -Segments @($arcPkg.FullName, 'LocalCache', 'Local', 'Arc', 'User Data')
                        if (Test-Path -LiteralPath $arcUd) { $swBrowsers += @{ Name = 'Arc'; Root = $arcUd } }
                    }
                } catch { }
            }

            foreach ($b in $swBrowsers) {
                if (-not (Test-Path -LiteralPath $b.Root)) { continue }
                if (Test-PathHasReparseAncestor -FullPath $b.Root) { continue }
                foreach ($swSub in @('CacheStorage', 'ScriptCache')) {
                    $rootSw = Join-PathSegments -Segments @($b.Root, 'Service Worker', $swSub)
                    if (Test-Path -LiteralPath $rootSw) {
                        [void]$list.Add((New-CleanTarget -GroupId 'G6_OptionalServiceWorker' -Label ($b.Name + ':ServiceWorker:' + $swSub) -Path $rootSw))
                    }
                }
                try {
                    $rdi = New-Object System.IO.DirectoryInfo((ConvertTo-ExtendedPath -Path $b.Root))
                    foreach ($sub in $rdi.EnumerateDirectories()) {
                        if (Test-IsReparsePoint -Entry $sub) { continue }
                        if ($sub.Name -ieq 'Default' -or $sub.Name -ieq 'Guest Profile' -or $sub.Name -ieq 'System Profile' -or $sub.Name -like 'Profile *') {
                            foreach ($swSub in @('CacheStorage', 'ScriptCache')) {
                                $swCache = Join-PathSegments -Segments @($sub.FullName, 'Service Worker', $swSub)
                                if (Test-Path -LiteralPath $swCache) {
                                    [void]$list.Add((New-CleanTarget -GroupId 'G6_OptionalServiceWorker' -Label ($b.Name + ':' + $sub.Name + ':ServiceWorker:' + $swSub) -Path $swCache))
                                }
                            }
                        }
                    }
                } catch { }
            }

            # WebView2 Service Worker CacheStorage & ScriptCache (WhatsApp, Teams, New Outlook, etc. - never Database!)
            if ((Test-Path -LiteralPath $pkgsSwRoot) -and -not (Test-PathHasReparseAncestor -FullPath $pkgsSwRoot)) {
                try {
                    $pdiSw = New-Object System.IO.DirectoryInfo((ConvertTo-ExtendedPath -Path $pkgsSwRoot))
                    foreach ($pkg in $pdiSw.EnumerateDirectories()) {
                        if (Test-IsReparsePoint -Entry $pkg) { continue }
                        $lc = Join-Path -Path $pkg.FullName -ChildPath 'LocalCache'
                        if (Test-Path -LiteralPath $lc) {
                            foreach ($t in @(Find-WebView2CacheTargets -SearchRoot $lc -GroupId 'G6_OptionalServiceWorker' -LabelPrefix ('UWP:' + $pkg.Name) -MaxDepth 5 -ServiceWorkerOnly)) {
                                [void]$list.Add($t)
                            }
                        }
                    }
                } catch { }
            }
            foreach ($wvSw in @(
                @{ Prefix = 'NewOutlook'; Root = (Join-PathSegments -Segments @($localApp, 'Microsoft', 'Olk')) },
                @{ Prefix = 'ZoomWV2';    Root = (Join-PathSegments -Segments @($roamingApp, 'Zoom', 'data', 'WebView2')) }
            )) {
                if (Test-Path -LiteralPath $wvSw.Root) {
                    foreach ($t in @(Find-WebView2CacheTargets -SearchRoot $wvSw.Root -GroupId 'G6_OptionalServiceWorker' -LabelPrefix $wvSw.Prefix -MaxDepth 4 -ServiceWorkerOnly)) {
                        [void]$list.Add($t)
                    }
                }
            }
        }

        'G7_AdminBrowserUpdaters' {
            foreach ($ap in @(Get-AllowedAdminUpdaterPaths)) {
                if (Test-Path -LiteralPath $ap) {
                    [void]$list.Add((New-CleanTarget -GroupId 'G7_AdminBrowserUpdaters' -Label ('AdminUpdater:' + [System.IO.Path]::GetFileName($ap)) -Path $ap -AdminAllowlist $true))
                }
            }
        }
    }

    # Deduplicate exact & overlapping paths within the group
    $sorted = @($list.ToArray() | ForEach-Object {
        $c = Get-CanonicalPath -Path $_.Path
        [pscustomobject]@{
            Canonical = $c; Length = $c.Length; GroupId = $_.GroupId; Label = $_.Label
            UseAgeFilter = $_.UseAgeFilter; AdminAllowlist = $_.AdminAllowlist
        }
    } | Sort-Object -Property Length, Canonical)

    $accepted = New-Object 'System.Collections.Generic.List[object]'
    $seenRoots = New-Object 'System.Collections.Generic.List[string]'
    foreach ($item in $sorted) {
        $overlap = $false
        foreach ($s in $seenRoots) {
            if ($item.Canonical.Equals($s, [System.StringComparison]::OrdinalIgnoreCase) -or
                $item.Canonical.StartsWith(($s + '\'), [System.StringComparison]::OrdinalIgnoreCase)) {
                $overlap = $true; break
            }
        }
        if (-not $overlap) {
            [void]$seenRoots.Add($item.Canonical)
            [void]$accepted.Add($item)
        }
    }

    return @($accepted.ToArray())
}

function Get-DevCommandSpecs {
    $localApp = $env:LOCALAPPDATA
    $roamingApp = $env:APPDATA
    $uvDir = [System.Environment]::GetEnvironmentVariable('UV_CACHE_DIR')
    if ([string]::IsNullOrWhiteSpace($uvDir)) { $uvDir = Join-PathSegments -Segments @($localApp, 'uv', 'cache') }
    $goDir = [System.Environment]::GetEnvironmentVariable('GOCACHE')
    if ([string]::IsNullOrWhiteSpace($goDir)) { $goDir = Join-Path -Path $localApp -ChildPath 'go-build' }

    $pnpmDirs = New-Object 'System.Collections.Generic.List[string]'
    $pnpmHome = [System.Environment]::GetEnvironmentVariable('PNPM_HOME')
    if (-not [string]::IsNullOrWhiteSpace($pnpmHome)) { [void]$pnpmDirs.Add((Join-Path -Path $pnpmHome -ChildPath 'store')) }
    [void]$pnpmDirs.Add((Join-PathSegments -Segments @($localApp, 'pnpm', 'store')))
    [void]$pnpmDirs.Add((Join-Path -Path $localApp -ChildPath 'pnpm-store'))

    return @(
        [pscustomobject]@{
            Tool = 'uv'; Args = @('cache', 'prune'); AllowDirectFallback = $false
            TrackedDirs = @($uvDir)
            Note = 'Official hardlink-safe prune (retains entries linked by active venvs).'
        },
        [pscustomobject]@{
            Tool = 'pnpm'; Args = @('store', 'prune'); AllowDirectFallback = $false
            TrackedDirs = @($pnpmDirs.ToArray())
            Note = 'Official hardlink-safe store prune (retains packages linked by active projects).'
        },
        [pscustomobject]@{
            Tool = 'npm'; Args = @('cache', 'clean', '--force'); AllowDirectFallback = $true
            TrackedDirs = @((Join-Path -Path $localApp -ChildPath 'npm-cache'), (Join-Path -Path $roamingApp -ChildPath 'npm-cache'))
            Note = 'Official npm cache clean (falls back to safe folder delete only if npm CLI absent).'
        },
        [pscustomobject]@{
            Tool = 'go'; Args = @('clean', '-cache'); AllowDirectFallback = $true
            TrackedDirs = @($goDir)
            Note = 'Official Go build cache clean (falls back to safe folder delete only if go CLI absent).'
        }
    )
}

#endregion

#region Main Cleanup Orchestration

$isAdmin = Test-IsAdmin
$userSid = [System.Security.Principal.WindowsIdentity]::GetCurrent().User.Value
$cutoffUtc = [datetime]::UtcNow.AddHours(-$TempMinAgeHours)
$pendingRenameExclusions = Get-PendingFileRenameExclusions
$generatedAdminInfo = $null

if (-not [string]::IsNullOrWhiteSpace($GenerateAdminUpdaterScript)) {
    $generatedAdminInfo = Write-AdminUpdaterCleanupScript -OutputPath $GenerateAdminUpdaterScript
}

# 1. Capture BEFORE fixed-drive free space and BEFORE protected-path snapshot
$beforeDrives = @(Get-FixedDriveSnapshot)
$beforeProtected = @(Get-ProtectedPathSnapshot)

# Preserve deterministic group execution order, supporting both PS array and CLI -File comma-joined string
$orderedCanonicalGroups = @(
    'G1_Browsers', 'G2_TempAndLogs', 'G3_AppWebViewAndElectron',
    'G4_CreativeAndGpuUser', 'G5_DevPackageCaches', 'G6_OptionalServiceWorker',
    'G7_AdminBrowserUpdaters', 'RecycleBin'
)
$normalizedGroupTokens = New-Object 'System.Collections.Generic.List[string]'
foreach ($rawG in @($Groups)) {
    if ([string]::IsNullOrWhiteSpace($rawG)) { continue }
    foreach ($tok in ($rawG -split ',')) {
        $t = $tok.Trim()
        if ([string]::IsNullOrEmpty($t)) { continue }
        if ($orderedCanonicalGroups -notcontains $t) {
            throw ('Invalid group name "{0}". Allowed values: {1}' -f $t, ($orderedCanonicalGroups -join ', '))
        }
        [void]$normalizedGroupTokens.Add($t)
    }
}
if ($normalizedGroupTokens.Count -eq 0) {
    throw ('No valid group specified. Allowed values: {0}' -f ($orderedCanonicalGroups -join ', '))
}
$selectedGroups = @($orderedCanonicalGroups | Where-Object { $normalizedGroupTokens -contains $_ })

$groupReports = New-Object 'System.Collections.Generic.List[object]'
$totalFreedBytes = [int64]0
$totalLockedBytes = [int64]0
$totalRetainedBytes = [int64]0
$totalRecentBytes = [int64]0
$totalGuardRefusals = 0

foreach ($grp in $selectedGroups) {
    $gFreed = [int64]0
    $gLocked = [int64]0
    $gRetained = [int64]0
    $gRecent = [int64]0
    $gReparse = [int64]0
    $gGuardRefusals = 0
    $gNotes = New-Object 'System.Collections.Generic.List[string]'
    $gActions = New-Object 'System.Collections.Generic.List[object]'
    $gStatus = if ($Mode -eq 'DryRun') { 'DryRun' } else { 'Completed' }

    if ($grp -eq 'G7_AdminBrowserUpdaters' -and -not $isAdmin) {
        $gStatus = 'RequiresElevation'
        [void]$gNotes.Add('Not running elevated. Re-run with -GenerateAdminUpdaterScript <Path> to create an auditable elevated updater cache script.')
        [void]$groupReports.Add([pscustomobject]@{
            GroupId = $grp; Status = $gStatus; FreedMB = 0.0; LockedOrSkippedMB = 0.0
            RetainedActiveMB = 0.0; SkippedRecentMB = 0.0; SkippedReparsePoints = [int64]0; GuardRefusalCount = 0
            Notes = @($gNotes.ToArray()); Actions = @()
        })
        continue
    }

    if ($grp -eq 'RecycleBin') {
        foreach ($drv in $beforeDrives) {
            $rbRoot = Join-PathSegments -Segments @($drv.Drive, '$Recycle.Bin')
            $rbPath = if ($drv.FileSystem -ieq 'NTFS') { Join-Path -Path $rbRoot -ChildPath $userSid } else { $rbRoot }
            $beforeRb = Measure-DirectorySafe -RootPath $rbPath -IgnoreTopLevelDesktopIni
            $gReparse += $beforeRb.SkippedReparsePoints
            if ($beforeRb.TotalBytes -eq 0 -and $beforeRb.FileCount -eq 0) { continue }

            if ($Mode -eq 'DryRun') {
                $gFreed += $beforeRb.TotalBytes
                [void]$gActions.Add([pscustomobject]@{
                    Target = ($drv.Drive + ' RecycleBin'); Strategy = 'Clear-RecycleBin'; Status = 'DryRun'
                    FreedMB = ConvertTo-RoundedMB -Bytes $beforeRb.TotalBytes; LockedMB = 0.0
                })
            } else {
                $letter = $drv.Drive.TrimEnd(':')
                try {
                    Clear-RecycleBin -DriveLetter $letter -Force -ErrorAction Stop
                    $afterRb = Measure-DirectorySafe -RootPath $rbPath -IgnoreTopLevelDesktopIni
                    $delta = [math]::Max([int64]0, ($beforeRb.TotalBytes - $afterRb.TotalBytes))
                    $gFreed += $delta
                    $gLocked += $afterRb.TotalBytes
                    [void]$gActions.Add([pscustomobject]@{
                        Target = ($drv.Drive + ' RecycleBin'); Strategy = 'Clear-RecycleBin'; Status = 'Cleaned'
                        FreedMB = ConvertTo-RoundedMB -Bytes $delta; LockedMB = ConvertTo-RoundedMB -Bytes $afterRb.TotalBytes
                    })
                } catch {
                    $gLocked += $beforeRb.TotalBytes
                    [void]$gNotes.Add(('RecycleBin clear failed on {0}: {1}' -f $drv.Drive, $_.Exception.Message))
                    [void]$gActions.Add([pscustomobject]@{
                        Target = ($drv.Drive + ' RecycleBin'); Strategy = 'Clear-RecycleBin'; Status = 'Failed'
                        FreedMB = 0.0; LockedMB = ConvertTo-RoundedMB -Bytes $beforeRb.TotalBytes
                    })
                }
            }
        }
    } else {
        # Special Phase for G5_DevPackageCaches: Official Safe Prune Commands (once per tool)
        if ($grp -eq 'G5_DevPackageCaches') {
            foreach ($spec in @(Get-DevCommandSpecs)) {
                $existingDirs = New-Object 'System.Collections.Generic.List[string]'
                $seenToolDirs = New-Object 'System.Collections.Generic.HashSet[string]' ([System.StringComparer]::OrdinalIgnoreCase)
                foreach ($td in $spec.TrackedDirs) {
                    if ([string]::IsNullOrWhiteSpace($td) -or -not (Test-Path -LiteralPath $td)) { continue }
                    try {
                        $validDir = Assert-SafeTargetPath -Path $td
                        if ($seenToolDirs.Add($validDir)) { [void]$existingDirs.Add($validDir) }
                    } catch [System.Security.SecurityException] {
                        $gGuardRefusals++
                        [void]$gNotes.Add($_.Exception.Message)
                    }
                }
                if ($existingDirs.Count -eq 0) { continue }

                $beforeToolBytes = [int64]0
                foreach ($ed in $existingDirs) {
                    $m = Measure-DirectorySafe -RootPath $ed
                    $beforeToolBytes += $m.TotalBytes
                    $gReparse += $m.SkippedReparsePoints
                }
                if ($beforeToolBytes -eq 0) { continue }

                $cmdDisplay = $spec.Tool + ' ' + ($spec.Args -join ' ')
                $hasCli = (-not [string]::IsNullOrWhiteSpace((Resolve-ToolExecutable -ToolName $spec.Tool)))

                if ($Mode -eq 'DryRun') {
                    if ($hasCli -or $spec.AllowDirectFallback) {
                        $gFreed += $beforeToolBytes
                        $strat = if ($hasCli) { 'Command: ' + $cmdDisplay } else { 'DirectSafeDeleteFallback' }
                        [void]$gActions.Add([pscustomobject]@{
                            Target = $spec.Tool; Strategy = $strat; Status = 'DryRun'
                            FreedMB = ConvertTo-RoundedMB -Bytes $beforeToolBytes; LockedMB = 0.0
                        })
                        if ($hasCli -and -not $spec.AllowDirectFallback) {
                            [void]$gNotes.Add(('{0}: {1}' -f $spec.Tool, $spec.Note))
                        }
                    } else {
                        $gLocked += $beforeToolBytes
                        [void]$gNotes.Add(('{0}: CLI not found; blind deletion disabled to protect hardlinked projects.' -f $spec.Tool))
                        [void]$gActions.Add([pscustomobject]@{
                            Target = $spec.Tool; Strategy = ('Command: ' + $cmdDisplay); Status = 'Skipped_ToolNotFound_HardlinkProtected'
                            FreedMB = 0.0; LockedMB = ConvertTo-RoundedMB -Bytes $beforeToolBytes
                        })
                    }
                } else {
                    if ($hasCli) {
                        $res = Invoke-SafePruneCommand -ToolName $spec.Tool -Arguments $spec.Args -TimeoutSeconds $CommandTimeoutSeconds
                        $afterToolBytes = [int64]0
                        foreach ($ed in $existingDirs) {
                            $mAfter = Measure-DirectorySafe -RootPath $ed
                            $afterToolBytes += $mAfter.TotalBytes
                        }
                        $freed = [math]::Max([int64]0, ($beforeToolBytes - $afterToolBytes))
                        $gFreed += $freed
                        $st = if ($res.TimedOut) { 'TimedOut' } elseif ($res.ExitCode -eq 0) { 'Pruned' } else { ('ExitCode_' + $res.ExitCode) }
                        $retainedForAction = [int64]0
                        $lockedForAction = [int64]0
                        if ($res.ExitCode -eq 0 -and -not $res.TimedOut -and -not $spec.AllowDirectFallback) {
                            # Healthy retained hardlinked cache entries (NOT locked/failed!)
                            $gRetained += $afterToolBytes
                            $retainedForAction = $afterToolBytes
                            if ($afterToolBytes -gt 0) {
                                [void]$gNotes.Add(('{0}: {1} MB retained as active hardlinked cache entries.' -f $cmdDisplay, (ConvertTo-RoundedMB -Bytes $afterToolBytes)))
                            }
                        } else {
                            $gLocked += $afterToolBytes
                            $lockedForAction = $afterToolBytes
                        }
                        if ($res.ExitCode -ne 0 -and -not [string]::IsNullOrWhiteSpace($res.StdErr)) {
                            $errSnippet = if ($res.StdErr.Length -gt 180) { $res.StdErr.Substring(0, 180) } else { $res.StdErr }
                            [void]$gNotes.Add(('{0} stderr: {1}' -f $cmdDisplay, $errSnippet))
                        }
                        [void]$gActions.Add([pscustomobject]@{
                            Target = $spec.Tool; Strategy = ('Command: ' + $cmdDisplay); Status = $st
                            FreedMB = ConvertTo-RoundedMB -Bytes $freed; LockedMB = ConvertTo-RoundedMB -Bytes $lockedForAction
                            RetainedActiveMB = ConvertTo-RoundedMB -Bytes $retainedForAction
                        })
                    } elseif ($spec.AllowDirectFallback) {
                        foreach ($ed in $existingDirs) {
                            $cr = Clear-SafeDirectoryContents -RootPath $ed -Mode 'Execute'
                            $gFreed += $cr.FreedBytes
                            $gLocked += $cr.LockedOrSkippedBytes
                            $gReparse += $cr.SkippedReparsePoints
                            $gGuardRefusals += $cr.GuardRefusalCount
                            foreach ($gr in $cr.GuardRefusals) { [void]$gNotes.Add($gr) }
                            [void]$gActions.Add([pscustomobject]@{
                                Target = $ed; Strategy = 'DirectSafeDeleteFallback'; Status = 'Cleaned'
                                FreedMB = ConvertTo-RoundedMB -Bytes $cr.FreedBytes; LockedMB = ConvertTo-RoundedMB -Bytes $cr.LockedOrSkippedBytes
                            })
                        }
                    } else {
                        $gLocked += $beforeToolBytes
                        [void]$gNotes.Add(('{0}: CLI not found; blind deletion disabled to protect hardlinked projects.' -f $spec.Tool))
                        [void]$gActions.Add([pscustomobject]@{
                            Target = $spec.Tool; Strategy = ('Command: ' + $cmdDisplay); Status = 'Skipped_ToolNotFound_HardlinkProtected'
                            FreedMB = 0.0; LockedMB = ConvertTo-RoundedMB -Bytes $beforeToolBytes
                        })
                    }
                }
            }
        }

        # Direct Allowlisted Directory Targets
        $targets = @(Get-DirectAllowlistTargetsForGroup -GroupId $grp)
        foreach ($t in $targets) {
            $tCutoff = if ($t.UseAgeFilter) { $cutoffUtc } else { $null }
            try {
                $cr = Clear-SafeDirectoryContents -RootPath $t.Canonical -Mode $Mode -CutoffUtc $tCutoff -AllowAdminUpdaterSubpaths:$t.AdminAllowlist -PendingRenameExclusions $pendingRenameExclusions
                $gFreed += $cr.FreedBytes
                $gLocked += $cr.LockedOrSkippedBytes
                $gRecent += $cr.SkippedRecentBytes
                $gReparse += $cr.SkippedReparsePoints
                $gGuardRefusals += $cr.GuardRefusalCount
                foreach ($gr in $cr.GuardRefusals) { [void]$gNotes.Add($gr) }

                if ($cr.FreedBytes -gt 0 -or $cr.LockedOrSkippedBytes -gt 0 -or $cr.SkippedRecentBytes -gt 0 -or $cr.GuardRefusalCount -gt 0) {
                    [void]$gActions.Add([pscustomobject]@{
                        Target   = $cr.Path
                        Strategy = if ($t.UseAgeFilter) { ('DirectSafeDelete(>=' + $TempMinAgeHours + 'h)') } else { 'DirectSafeDelete' }
                        Status   = if ($Mode -eq 'DryRun') { 'DryRun' } else { 'Cleaned' }
                        FreedMB  = ConvertTo-RoundedMB -Bytes $cr.FreedBytes
                        LockedMB = ConvertTo-RoundedMB -Bytes $cr.LockedOrSkippedBytes
                    })
                }
            } catch [System.Security.SecurityException] {
                $gGuardRefusals++
                [void]$gNotes.Add($_.Exception.Message)
                [void]$gActions.Add([pscustomobject]@{
                    Target = $t.Canonical; Strategy = 'ZeroTouchGuard'; Status = 'RefusedByGuard'
                    FreedMB = 0.0; LockedMB = 0.0
                })
            }
        }
    }

    $totalFreedBytes += $gFreed
    $totalLockedBytes += $gLocked
    $totalRetainedBytes += $gRetained
    $totalRecentBytes += $gRecent
    $totalGuardRefusals += $gGuardRefusals

    [void]$groupReports.Add([pscustomobject]@{
        GroupId              = $grp
        Status               = $gStatus
        FreedMB              = ConvertTo-RoundedMB -Bytes $gFreed
        LockedOrSkippedMB    = ConvertTo-RoundedMB -Bytes $gLocked
        RetainedActiveMB     = ConvertTo-RoundedMB -Bytes $gRetained
        SkippedRecentMB      = ConvertTo-RoundedMB -Bytes $gRecent
        SkippedReparsePoints = $gReparse
        GuardRefusalCount    = $gGuardRefusals
        Notes                = @($gNotes.ToArray())
        Actions              = @($gActions.ToArray())
    })
}

# 2. Capture AFTER fixed-drive free space and compute per-drive deltas
$afterDrives = @(Get-FixedDriveSnapshot)
$driveDeltas = New-Object 'System.Collections.Generic.List[object]'
$totalDriveDeltaBytes = [int64]0

foreach ($bd in $beforeDrives) {
    $ad = $null
    foreach ($cand in $afterDrives) {
        if ($cand.Drive -ieq $bd.Drive) { $ad = $cand; break }
    }
    $afterFree = if ($null -ne $ad) { $ad.FreeBytes } else { $bd.FreeBytes }
    $deltaBytes = $afterFree - $bd.FreeBytes
    $totalDriveDeltaBytes += $deltaBytes
    $afterPct = if ($bd.TotalBytes -gt 0) { [math]::Round((($afterFree / [double]$bd.TotalBytes) * 100.0), 2) } else { 0.0 }

    [void]$driveDeltas.Add([pscustomobject]@{
        Drive            = $bd.Drive
        VolumeName       = $bd.VolumeName
        TotalGB          = ConvertTo-RoundedGB -Bytes $bd.TotalBytes
        BeforeFreeGB     = ConvertTo-RoundedGB -Bytes $bd.FreeBytes
        AfterFreeGB      = ConvertTo-RoundedGB -Bytes $afterFree
        DeltaFreeMB      = ConvertTo-RoundedMB -Bytes $deltaBytes
        AfterFreePercent = $afterPct
    })
}

# 3. Post-Cleanup Protected-Path Integrity Check
$integrity = Test-ProtectedPathIntegrity -BeforeSnapshot $beforeProtected

$result = [pscustomobject]@{
    SchemaVersion          = '1.0'
    TimestampUtc           = [datetime]::UtcNow.ToString('o')
    Mode                   = $Mode
    IsAdmin                = $isAdmin
    TempMinAgeHours        = $TempMinAgeHours
    RequestedGroups        = @($selectedGroups)
    GeneratedAdminScript   = $generatedAdminInfo
    DriveComparison        = @($driveDeltas.ToArray())
    Groups                 = @($groupReports.ToArray())
    Summary                = [pscustomobject]@{
        ReportedFreedOrPlannedMB = ConvertTo-RoundedMB -Bytes $totalFreedBytes
        LockedOrSkippedMB        = ConvertTo-RoundedMB -Bytes $totalLockedBytes
        RetainedActiveHardlinkMB = ConvertTo-RoundedMB -Bytes $totalRetainedBytes
        SkippedRecentTempMB      = ConvertTo-RoundedMB -Bytes $totalRecentBytes
        TotalFixedDrivesDeltaMB  = ConvertTo-RoundedMB -Bytes $totalDriveDeltaBytes
        GuardRefusalCount        = $totalGuardRefusals
    }
    ProtectedPathIntegrity = $integrity
}

if ($OutputFormat -eq 'Json') {
    ConvertTo-Json -InputObject $result -Depth 10
} else {
    Write-Output '========================================================================'
    Write-Output (' WINDOWS SAFE CLEANUP | Mode={0} | Admin={1} | TempMinAgeHours={2}' -f $Mode, $isAdmin, $TempMinAgeHours)
    Write-Output '========================================================================'
    if ($Mode -eq 'DryRun') {
        Write-Output '[DRY RUN] Simulation only. ZERO files or folders were deleted.'
    }
    if ($null -ne $generatedAdminInfo) {
        Write-Output ''
        Write-Output ('Generated Admin Updater Script : ' + $generatedAdminInfo.Path)
        Write-Output ('  Preview (Admin PS)           : ' + $generatedAdminInfo.PreviewCommand)
        Write-Output ('  Execute (Admin PS)           : ' + $generatedAdminInfo.ExecuteCommand)
    }

    Write-Output ''
    Write-Output '--- FIXED DRIVE FREE SPACE (BEFORE vs AFTER) ---'
    ($result.DriveComparison | Select-Object Drive, VolumeName, TotalGB, BeforeFreeGB, AfterFreeGB, DeltaFreeMB, AfterFreePercent | Format-Table -AutoSize | Out-String).TrimEnd()

    Write-Output ''
    Write-Output '--- PER-GROUP RESULTS ---'
    ($result.Groups | Select-Object GroupId, Status, FreedMB, LockedOrSkippedMB, RetainedActiveMB, SkippedRecentMB, SkippedReparsePoints, GuardRefusalCount | Format-Table -AutoSize | Out-String).TrimEnd()

    $allNotes = New-Object 'System.Collections.Generic.List[string]'
    foreach ($gRep in $result.Groups) {
        if (@($gRep.Notes).Count -gt 0) {
            $shown = 0
            foreach ($n in $gRep.Notes) {
                if ($shown -lt 8) { [void]$allNotes.Add(('[{0}] {1}' -f $gRep.GroupId, $n)) }
                $shown++
            }
            if ($shown -gt 8) {
                [void]$allNotes.Add(('[{0}] ... and {1} more notes (use -OutputFormat Json for full list).' -f $gRep.GroupId, ($shown - 8)))
            }
        }
        foreach ($act in @($gRep.Actions)) {
            if ($act.Status -like 'ExitCode_*' -or $act.Status -eq 'Failed' -or $act.Status -eq 'TimedOut' -or $act.Status -eq 'RefusedByGuard') {
                [void]$allNotes.Add(('[{0}] Action {1}: {2} ({3})' -f $gRep.GroupId, $act.Status, $act.Target, $act.Strategy))
            }
        }
    }
    if ($allNotes.Count -gt 0) {
        Write-Output ''
        Write-Output '--- GROUP NOTES / GUARD REFUSALS ---'
        foreach ($line in $allNotes) { Write-Output ('  ' + $line) }
    }

    Write-Output ''
    $freedLabel = if ($Mode -eq 'DryRun') { 'Total Planned Reclaimable MB' } else { 'Total Reported Freed MB' }
    Write-Output ('{0,-34} : {1} MB' -f $freedLabel, $result.Summary.ReportedFreedOrPlannedMB)
    Write-Output ('{0,-34} : {1} MB' -f 'Total Locked/Skipped MB', $result.Summary.LockedOrSkippedMB)
    Write-Output ('{0,-34} : {1} MB' -f 'Retained Active Hardlink MB', $result.Summary.RetainedActiveHardlinkMB)
    Write-Output ('{0,-34} : {1} MB' -f 'Total Deferred Recent Temp MB', $result.Summary.SkippedRecentTempMB)
    Write-Output ('{0,-34} : {1} MB' -f 'Total Fixed Drives Free Delta MB', $result.Summary.TotalFixedDrivesDeltaMB)
    Write-Output ('{0,-34} : {1}' -f 'Zero-Touch Guard Refusals', $result.Summary.GuardRefusalCount)

    Write-Output ''
    Write-Output '--- POST-CLEANUP PROTECTED-PATH INTEGRITY CHECK ---'
    Write-Output ('Status={0} | Checked={1} | Intact={2} | MissingOrDamaged={3}' -f $integrity.Status, $integrity.CheckedCount, $integrity.IntactCount, $integrity.MissingCount)
    if ($integrity.MissingCount -gt 0) {
        ($integrity.MissingItems | Format-Table -AutoSize | Out-String).TrimEnd()
    }
}

if ($integrity.Status -eq 'FAIL') {
    exit 2
}
#endregion