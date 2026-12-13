#Requires -Version 5.1
<#
.SYNOPSIS
    100% Read-Only Multi-Drive Windows 10/11 Forensic Storage Auditor.
.DESCRIPTION
    Auto-discovers all fixed local drives (DriveType=3), OS version, RAM/pagefile status,
    Windows Update and servicing lock status, running apps holding cache locks, Recycle Bin
    usage, exact per-group reclaimable MB across strict allowlisted cleanup groups (G1-G7),
    and a read-only ReviewOnly_LargeFolders scan on non-system drives.
    NEVER creates, modifies, or deletes a single byte on disk or in the registry.
.PARAMETER OutputFormat
    Table (default, human-readable) or Json (UTF-8 clean structured JSON).
.PARAMETER MinLargeDirGB
    Minimum directory size in GB for non-system drive ReviewOnly_LargeFolders (default: 1.0).
.PARAMETER TempMinAgeHours
    Age threshold in hours splitting eligible vs active recent Temp files (default: 2.0).
.PARAMETER MaxLargeDirsPerDrive
    Maximum ReviewOnly_LargeFolders entries returned per non-system drive (default: 25).
.PARAMETER LargeDirMaxDepth
    Maximum directory depth (1-3) aggregated during non-system drive scan (default: 2).
.PARAMETER SkipLargeFolderScan
    Skips non-system drive ReviewOnly_LargeFolders scan for faster cache-only audits.
#>
[CmdletBinding()]
param(
    [ValidateSet('Table', 'Json')]
    [string]$OutputFormat = 'Table',

    [ValidateRange(0.1, 10000)]
    [double]$MinLargeDirGB = 1.0,

    [ValidateRange(0.25, 720)]
    [double]$TempMinAgeHours = 2.0,

    [ValidateRange(1, 200)]
    [int]$MaxLargeDirsPerDrive = 25,

    [ValidateRange(1, 3)]
    [int]$LargeDirMaxDepth = 2,

    [switch]$SkipLargeFolderScan
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

try {
    $utf8NoBom = New-Object System.Text.UTF8Encoding($false)
    $OutputEncoding = $utf8NoBom
    [Console]::OutputEncoding = $utf8NoBom
} catch {
    # Ignore console encoding changes in restricted/non-interactive hosts.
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
            if ($seg -match '^[A-Za-z]:$') {
                $result = $seg + '\'
            } else {
                $result = $seg
            }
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

    # Expand 8.3 short path segments (e.g. JOHNDO~1) without Add-Type/PInvoke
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
        } catch {
            # Retain GetFullPath result if ACL blocks parent enumeration
        }
    }

    if ($normalized.Length -gt 3 -and $normalized.EndsWith('\', [System.StringComparison]::Ordinal)) {
        $normalized = $normalized.TrimEnd('\')
    }
    return $normalized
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

function Get-RegistryValueSafe {
    param(
        [string]$LiteralPath,
        [string]$Name
    )
    if (-not (Test-Path -LiteralPath $LiteralPath)) { return $null }
    try {
        $item = Get-ItemProperty -LiteralPath $LiteralPath -Name $Name -ErrorAction SilentlyContinue
        if ($null -eq $item) { return $null }
        $prop = $item.PSObject.Properties[$Name]
        if ($null -eq $prop) { return $null }
        return $prop.Value
    } catch {
        return $null
    }
}

function Get-PendingFileRenameExclusions {
    $set = New-Object 'System.Collections.Generic.HashSet[string]' ([System.StringComparer]::OrdinalIgnoreCase)
    $smKey = 'HKLM:\SYSTEM\CurrentControlSet\Control\Session Manager'
    if (-not (Test-Path -LiteralPath $smKey)) { return $set }
    foreach ($propName in @('PendingFileRenameOperations', 'PendingFileRenameOperations2')) {
        $rawList = Get-RegistryValueSafe -LiteralPath $smKey -Name $propName
        if ($null -eq $rawList) { continue }
        foreach ($raw in @($rawList)) {
            if ([string]::IsNullOrWhiteSpace($raw)) { continue }
            $clean = ([string]$raw).Trim()
            if ($clean.StartsWith('!\??\', [System.StringComparison]::Ordinal)) { $clean = $clean.Substring(5) }
            elseif ($clean.StartsWith('\??\', [System.StringComparison]::Ordinal)) { $clean = $clean.Substring(4) }
            if ($clean -match '^[A-Za-z]:\\') {
                try { [void]$set.Add((Get-CanonicalPath -Path $clean)) } catch { }
            }
        }
    }
    return $set
}

function Measure-DirectorySafe {
    param(
        [string]$RootPath,
        [Nullable[datetime]]$CutoffUtc = $null,
        [switch]$IgnoreTopLevelDesktopIni,
        [System.Collections.Generic.HashSet[string]]$PendingRenameExclusions = $null
    )

    $totalBytes = [int64]0
    $eligibleBytes = [int64]0
    $deferredBytes = [int64]0
    $fileCount = [int64]0
    $eligibleFiles = [int64]0
    $deferredFiles = [int64]0
    $skippedReparse = [int64]0
    $accessDenied = [int64]0

    if ([string]::IsNullOrWhiteSpace($RootPath)) {
        return [pscustomobject]@{
            Exists = $false; ReparseBlocked = $false; TotalBytes = [int64]0; EligibleBytes = [int64]0
            DeferredRecentBytes = [int64]0; FileCount = [int64]0; EligibleFileCount = [int64]0
            DeferredRecentFileCount = [int64]0; SkippedReparsePoints = [int64]0
            AccessDeniedCount = [int64]0; Error = 'Empty path'
        }
    }

    $canonicalRoot = Get-CanonicalPath -Path $RootPath
    $extRoot = ConvertTo-ExtendedPath -Path $canonicalRoot
    if (-not [System.IO.Directory]::Exists($extRoot)) {
        return [pscustomobject]@{
            Exists = $false; ReparseBlocked = $false; TotalBytes = [int64]0; EligibleBytes = [int64]0
            DeferredRecentBytes = [int64]0; FileCount = [int64]0; EligibleFileCount = [int64]0
            DeferredRecentFileCount = [int64]0; SkippedReparsePoints = [int64]0
            AccessDeniedCount = [int64]0; Error = $null
        }
    }

    if (Test-PathHasReparseAncestor -FullPath $canonicalRoot) {
        return [pscustomobject]@{
            Exists = $true; ReparseBlocked = $true; TotalBytes = [int64]0; EligibleBytes = [int64]0
            DeferredRecentBytes = [int64]0; FileCount = [int64]0; EligibleFileCount = [int64]0
            DeferredRecentFileCount = [int64]0; SkippedReparsePoints = [int64]1
            AccessDeniedCount = [int64]0; Error = 'Target or ancestor is an NTFS ReparsePoint; skipped'
        }
    }

    $stack = New-Object 'System.Collections.Generic.Stack[object]'
    try {
        $rootInfo = New-Object System.IO.DirectoryInfo($extRoot)
        $stack.Push(@($rootInfo, $true))
    } catch {
        return [pscustomobject]@{
            Exists = $true; ReparseBlocked = $false; TotalBytes = [int64]0; EligibleBytes = [int64]0
            DeferredRecentBytes = [int64]0; FileCount = [int64]0; EligibleFileCount = [int64]0
            DeferredRecentFileCount = [int64]0; SkippedReparsePoints = [int64]0
            AccessDeniedCount = [int64]1; Error = $_.Exception.Message
        }
    }

    while ($stack.Count -gt 0) {
        $frame = $stack.Pop()
        $dirInfo = [System.IO.DirectoryInfo]$frame[0]
        $isTopLevel = [bool]$frame[1]

        $entries = $null
        try {
            $entries = $dirInfo.EnumerateFileSystemInfos()
        } catch [System.UnauthorizedAccessException] {
            $accessDenied++; continue
        } catch [System.IO.PathTooLongException] {
            $accessDenied++; continue
        } catch [System.IO.DirectoryNotFoundException] {
            continue
        } catch [System.IO.IOException] {
            $accessDenied++; continue
        }

        try {
            $enumerator = $entries.GetEnumerator()
            while ($true) {
                $hasNext = $false
                try {
                    $hasNext = $enumerator.MoveNext()
                } catch {
                    $accessDenied++; break
                }
                if (-not $hasNext) { break }

                $entry = $enumerator.Current
                if ($null -eq $entry) { continue }

                if (Test-IsReparsePoint -Entry $entry) {
                    $skippedReparse++
                    continue
                }

                if ($entry -is [System.IO.DirectoryInfo]) {
                    $cleanSub = $entry.FullName
                    if ($cleanSub.StartsWith('\\?\', [System.StringComparison]::Ordinal)) {
                        $cleanSub = $cleanSub.Substring(4)
                    }
                    if ($null -ne $CutoffUtc -and $entry.Name -like '_MEI*') {
                        $meiCut = [datetime]::UtcNow.AddHours(-24)
                        try {
                            if (($entry.LastWriteTimeUtc -gt $meiCut) -or ($entry.CreationTimeUtc -gt $meiCut)) { continue }
                        } catch { continue }
                    }
                    if ($null -ne $PendingRenameExclusions -and $PendingRenameExclusions.Contains($cleanSub)) { continue }
                    try {
                        $subDi = New-Object System.IO.DirectoryInfo((ConvertTo-ExtendedPath -Path $cleanSub))
                        $stack.Push(@($subDi, $false))
                    } catch {
                        $accessDenied++
                    }
                } elseif ($entry -is [System.IO.FileInfo]) {
                    if ($IgnoreTopLevelDesktopIni -and $isTopLevel -and $entry.Name -ieq 'desktop.ini') {
                        continue
                    }
                    $cleanFile = $entry.FullName
                    if ($cleanFile.StartsWith('\\?\', [System.StringComparison]::Ordinal)) {
                        $cleanFile = $cleanFile.Substring(4)
                    }
                    try {
                        $len = [int64]$entry.Length
                        $totalBytes += $len
                        $fileCount++
                        if ($null -ne $PendingRenameExclusions -and $PendingRenameExclusions.Contains($cleanFile)) {
                            $deferredBytes += $len
                            $deferredFiles++
                            continue
                        }
                        if ($null -ne $CutoffUtc) {
                            $cutoffVal = [datetime]$CutoffUtc
                            if (($entry.LastWriteTimeUtc -le $cutoffVal) -and ($entry.CreationTimeUtc -le $cutoffVal)) {
                                $eligibleBytes += $len
                                $eligibleFiles++
                            } else {
                                $deferredBytes += $len
                                $deferredFiles++
                            }
                        } else {
                            $eligibleBytes += $len
                            $eligibleFiles++
                        }
                    } catch [System.IO.FileNotFoundException] {
                        # File removed concurrently
                    } catch {
                        $accessDenied++
                    }
                }
            }
            if ($null -ne $enumerator) { $enumerator.Dispose() }
        } catch {
            $accessDenied++
        }
    }

    return [pscustomobject]@{
        Exists                  = $true
        ReparseBlocked          = $false
        TotalBytes              = $totalBytes
        EligibleBytes           = $eligibleBytes
        DeferredRecentBytes     = $deferredBytes
        FileCount               = $fileCount
        EligibleFileCount       = $eligibleFiles
        DeferredRecentFileCount = $deferredFiles
        SkippedReparsePoints    = $skippedReparse
        AccessDeniedCount       = $accessDenied
        Error                   = $null
    }
}

#endregion

#region System Collectors (100% Read-Only)

function Get-SystemContext {
    $os = Get-CimInstance -ClassName Win32_OperatingSystem
    $cvKey = 'HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion'
    $displayVersion = Get-RegistryValueSafe -LiteralPath $cvKey -Name 'DisplayVersion'
    if ([string]::IsNullOrEmpty($displayVersion)) {
        $displayVersion = Get-RegistryValueSafe -LiteralPath $cvKey -Name 'ReleaseId'
    }
    $ubr = Get-RegistryValueSafe -LiteralPath $cvKey -Name 'UBR'
    $fullBuild = [string]$os.BuildNumber
    if ($null -ne $ubr) {
        $fullBuild = ('{0}.{1}' -f $os.BuildNumber, $ubr)
    }

    $identity = [System.Security.Principal.WindowsIdentity]::GetCurrent()
    $principal = New-Object System.Security.Principal.WindowsPrincipal($identity)
    $isAdmin = $principal.IsInRole([System.Security.Principal.WindowsBuiltInRole]::Administrator)

    $lastBootIso = $null
    if ($null -ne $os.LastBootUpTime) {
        $lastBootIso = ([datetime]$os.LastBootUpTime).ToUniversalTime().ToString('o')
    }

    $psHostEdition = 'Desktop'
    if ($PSVersionTable.ContainsKey('PSEdition')) {
        $psHostEdition = [string]$PSVersionTable.PSEdition
    }

    return [pscustomobject]@{
        TimestampUtc      = [datetime]::UtcNow.ToString('o')
        ComputerName      = $env:COMPUTERNAME
        UserName          = $env:USERNAME
        UserSid           = $identity.User.Value
        IsAdmin           = $isAdmin
        OSCaption         = [string]$os.Caption
        OSVersion         = [string]$os.Version
        DisplayVersion    = if ($null -eq $displayVersion) { '' } else { [string]$displayVersion }
        FullBuild         = $fullBuild
        OSArchitecture    = [string]$os.OSArchitecture
        SystemDrive       = $env:SystemDrive
        SystemRoot        = $env:SystemRoot
        LastBootUtc       = $lastBootIso
        PowerShellVersion = $PSVersionTable.PSVersion.ToString()
        PowerShellEdition = $psHostEdition
    }
}

function Get-FixedDriveInventory {
    $disks = @(Get-CimInstance -ClassName Win32_LogicalDisk -Filter 'DriveType=3' | Sort-Object -Property DeviceID)
    $results = New-Object 'System.Collections.Generic.List[object]'
    foreach ($d in $disks) {
        $size = if ($null -ne $d.Size) { [int64]$d.Size } else { [int64]0 }
        $free = if ($null -ne $d.FreeSpace) { [int64]$d.FreeSpace } else { [int64]0 }
        $used = [math]::Max([int64]0, ($size - $free))
        $freePct = if ($size -gt 0) { [math]::Round((($free / [double]$size) * 100.0), 2) } else { 0.0 }

        [void]$results.Add([pscustomobject]@{
            Drive         = [string]$d.DeviceID
            VolumeName    = if ([string]::IsNullOrEmpty($d.VolumeName)) { '' } else { [string]$d.VolumeName }
            FileSystem    = if ([string]::IsNullOrEmpty($d.FileSystem)) { '' } else { [string]$d.FileSystem }
            TotalGB       = ConvertTo-RoundedGB -Bytes $size
            UsedGB        = ConvertTo-RoundedGB -Bytes $used
            FreeGB        = ConvertTo-RoundedGB -Bytes $free
            FreePercent   = $freePct
            FreeBytes     = $free
            TotalBytes    = $size
            IsSystemDrive = ($d.DeviceID -ieq $env:SystemDrive)
        })
    }
    return @($results.ToArray())
}

function Get-MemoryAndPagefileStatus {
    $os = Get-CimInstance -ClassName Win32_OperatingSystem
    $cs = Get-CimInstance -ClassName Win32_ComputerSystem
    $pfUsages = @(Get-CimInstance -ClassName Win32_PageFileUsage -ErrorAction SilentlyContinue)
    $pfSettings = @(Get-CimInstance -ClassName Win32_PageFileSetting -ErrorAction SilentlyContinue)

    $totalRamBytes = [int64]0
    if ($null -ne $cs.TotalPhysicalMemory) {
        $totalRamBytes = [int64]$cs.TotalPhysicalMemory
    } elseif ($null -ne $os.TotalVisibleMemorySize) {
        $totalRamBytes = [int64]$os.TotalVisibleMemorySize * 1024
    }
    $freeRamBytes = if ($null -ne $os.FreePhysicalMemory) { [int64]$os.FreePhysicalMemory * 1024 } else { [int64]0 }

    $pagefiles = New-Object 'System.Collections.Generic.List[object]'
    $totalPfAllocatedMB = [int64]0
    foreach ($pf in $pfUsages) {
        $allocMB = if ($null -ne $pf.AllocatedBaseSize) { [int64]$pf.AllocatedBaseSize } else { [int64]0 }
        $currMB = if ($null -ne $pf.CurrentUsage) { [int64]$pf.CurrentUsage } else { [int64]0 }
        $peakMB = if ($null -ne $pf.PeakUsage) { [int64]$pf.PeakUsage } else { [int64]0 }
        $totalPfAllocatedMB += $allocMB

        $matchingSetting = $null
        foreach ($st in $pfSettings) {
            if ($st.Name -ieq $pf.Name) { $matchingSetting = $st; break }
        }
        [void]$pagefiles.Add([pscustomobject]@{
            Path           = [string]$pf.Name
            AllocatedMB    = $allocMB
            CurrentUsageMB = $currMB
            PeakUsageMB    = $peakMB
            InitialSizeMB  = if ($null -ne $matchingSetting) { $matchingSetting.InitialSize } else { $null }
            MaximumSizeMB  = if ($null -ne $matchingSetting) { $matchingSetting.MaximumSize } else { $null }
            TempPageFile   = [bool]$pf.TempPageFile
        })
    }

    $hiberBytes = [int64]0
    try {
        $hInfo = New-Object System.IO.FileInfo((Join-PathSegments -Segments @($env:SystemDrive, 'hiberfil.sys')))
        if ($hInfo.Exists) { $hiberBytes = [int64]$hInfo.Length }
    } catch { }

    $swapBytes = [int64]0
    try {
        $sInfo = New-Object System.IO.FileInfo((Join-PathSegments -Segments @($env:SystemDrive, 'swapfile.sys')))
        if ($sInfo.Exists) { $swapBytes = [int64]$sInfo.Length }
    } catch { }

    return [pscustomobject]@{
        TotalRamGB               = ConvertTo-RoundedGB -Bytes $totalRamBytes
        FreeRamGB                = ConvertTo-RoundedGB -Bytes $freeRamBytes
        AutomaticManagedPagefile = [bool]$cs.AutomaticManagedPagefile
        TotalPagefileAllocatedGB = [math]::Round(($totalPfAllocatedMB / 1024.0), 2)
        Pagefiles                = @($pagefiles.ToArray())
        HiberfilGB               = ConvertTo-RoundedGB -Bytes $hiberBytes
        SwapfileGB               = ConvertTo-RoundedGB -Bytes $swapBytes
    }
}

function Get-ServicingLockStatus {
    $servicingProcNames = @('TiWorker', 'TrustedInstaller', 'MoUsoCoreWorker', 'wuauclt', 'UsoClient', 'dism', 'dismhost', 'SetupHost', 'msiexec')
    $activeProcs = New-Object 'System.Collections.Generic.List[object]'
    foreach ($p in @(Get-Process -ErrorAction SilentlyContinue)) {
        if ($servicingProcNames -contains $p.ProcessName) {
            [void]$activeProcs.Add([pscustomobject]@{ Name = $p.ProcessName; Id = $p.Id })
        }
    }

    $services = New-Object 'System.Collections.Generic.List[object]'
    try {
        foreach ($s in @(Get-CimInstance -ClassName Win32_Service -Filter "Name='TrustedInstaller' OR Name='wuauserv'" -ErrorAction SilentlyContinue)) {
            [void]$services.Add([pscustomobject]@{
                Name      = [string]$s.Name
                State     = [string]$s.State
                StartMode = [string]$s.StartMode
            })
        }
    } catch { }

    $pendingFiles = New-Object 'System.Collections.Generic.List[string]'
    foreach ($rel in @('WinSxS\pending.xml', 'WinSxS\reboot.xml', 'WinSxS\cleanup.xml')) {
        $fp = Join-PathSegments -Segments @($env:SystemRoot, $rel)
        if (Test-Path -LiteralPath $fp) { [void]$pendingFiles.Add($fp) }
    }

    $rebootFlags = New-Object 'System.Collections.Generic.List[string]'
    $rebootKeys = @(
        @{ Label = 'CBS_RebootPending';    Path = 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Component Based Servicing\RebootPending' },
        @{ Label = 'CBS_RebootInProgress'; Path = 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Component Based Servicing\RebootInProgress' },
        @{ Label = 'CBS_PackagesPending';  Path = 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Component Based Servicing\PackagesPending' },
        @{ Label = 'WU_RebootRequired';    Path = 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\WindowsUpdate\Auto Update\RebootRequired' }
    )
    foreach ($rk in $rebootKeys) {
        if (Test-Path -LiteralPath $rk.Path) { [void]$rebootFlags.Add($rk.Label) }
    }

    $pfroCount = 0
    foreach ($pfroName in @('PendingFileRenameOperations', 'PendingFileRenameOperations2')) {
        $pfroRaw = Get-RegistryValueSafe -LiteralPath 'HKLM:\SYSTEM\CurrentControlSet\Control\Session Manager' -Name $pfroName
        if ($null -ne $pfroRaw) {
            $pfroCount += @($pfroRaw | Where-Object { -not [string]::IsNullOrWhiteSpace($_) }).Count
        }
    }
    $hasPfro = ($pfroCount -gt 0)

    $tiRunning = $false
    foreach ($s in $services) {
        if ($s.Name -ieq 'TrustedInstaller' -and $s.State -ieq 'Running') { $tiRunning = $true }
    }
    $servicingActive = ($activeProcs.Count -gt 0) -or $tiRunning
    $rebootPending = ($pendingFiles.Count -gt 0) -or ($rebootFlags.Count -gt 0)

    $advisory = 'Clear: no active Windows servicing or pending reboot detected.'
    if ($servicingActive -and $rebootPending) {
        $advisory = 'Active Windows servicing and pending reboot detected. Reboot after updates finish; WinSxS/Windows files are never touched.'
    } elseif ($servicingActive) {
        $advisory = 'Active Windows servicing or installer running. Temp age guard protects active installer files.'
    } elseif ($rebootPending) {
        $advisory = 'Pending Windows Update/CBS reboot detected. Rebooting clears pending servicing locks cleanly.'
    } elseif ($hasPfro) {
        $advisory = 'Clear: no Windows Update reboot pending (ordinary PendingFileRenameOperations paths are automatically excluded from Temp cleanup).'
    }

    return [pscustomobject]@{
        ServicingActive        = $servicingActive
        RebootPending          = $rebootPending
        HasPendingFileRenames  = $hasPfro
        ActiveProcesses        = @($activeProcs.ToArray())
        Services               = @($services.ToArray())
        PendingFiles           = @($pendingFiles.ToArray())
        PendingRegistryFlags   = @($rebootFlags.ToArray())
        PendingFileRenameCount = $pfroCount
        Advisory               = $advisory
    }
}

function Get-RunningCacheLockHolders {
    $lockMap = @{
        'chrome'             = @('G1_Browsers', 'G6_OptionalServiceWorker', 'G7_AdminBrowserUpdaters')
        'msedge'             = @('G1_Browsers', 'G6_OptionalServiceWorker', 'G7_AdminBrowserUpdaters')
        'brave'              = @('G1_Browsers', 'G6_OptionalServiceWorker', 'G7_AdminBrowserUpdaters')
        'firefox'            = @('G1_Browsers')
        'opera'              = @('G1_Browsers', 'G6_OptionalServiceWorker')
        'vivaldi'            = @('G1_Browsers', 'G6_OptionalServiceWorker')
        'waterfox'           = @('G1_Browsers')
        'zen'                = @('G1_Browsers')
        'librewolf'          = @('G1_Browsers')
        'arc'                = @('G1_Browsers', 'G6_OptionalServiceWorker')
        'googleupdate'       = @('G7_AdminBrowserUpdaters')
        'updater'            = @('G7_AdminBrowserUpdaters')
        'microsoftedgeupdate'= @('G7_AdminBrowserUpdaters')
        'braveupdate'        = @('G7_AdminBrowserUpdaters')
        'msedgewebview2'     = @('G3_AppWebViewAndElectron', 'G6_OptionalServiceWorker')
        'olk'                = @('G3_AppWebViewAndElectron', 'G6_OptionalServiceWorker')
        'outlook'            = @('G3_AppWebViewAndElectron')
        'zoom'               = @('G3_AppWebViewAndElectron')
        'telegram'           = @('G3_AppWebViewAndElectron')
        'battle.net'         = @('G3_AppWebViewAndElectron')
        'whatsapp'           = @('G3_AppWebViewAndElectron', 'G2_TempAndLogs')
        'whatsapp.root'      = @('G3_AppWebViewAndElectron', 'G2_TempAndLogs')
        'discord'            = @('G3_AppWebViewAndElectron')
        'slack'              = @('G3_AppWebViewAndElectron')
        'teams'              = @('G3_AppWebViewAndElectron')
        'ms-teams'           = @('G3_AppWebViewAndElectron')
        'code'               = @('G3_AppWebViewAndElectron')
        'code - insiders'    = @('G3_AppWebViewAndElectron')
        'cursor'             = @('G3_AppWebViewAndElectron')
        'windsurf'           = @('G3_AppWebViewAndElectron')
        'antigravity'        = @('G3_AppWebViewAndElectron')
        'notion'             = @('G3_AppWebViewAndElectron')
        'obsidian'           = @('G3_AppWebViewAndElectron')
        'spotify'            = @('G3_AppWebViewAndElectron')
        'figma'              = @('G3_AppWebViewAndElectron')
        'postman'            = @('G3_AppWebViewAndElectron')
        'claude'             = @('G3_AppWebViewAndElectron')
        'steam'              = @('G3_AppWebViewAndElectron')
        'epicgameslauncher'  = @('G3_AppWebViewAndElectron')
        'capcut'             = @('G4_CreativeAndGpuUser')
        'jianyingpro'        = @('G4_CreativeAndGpuUser')
        'adobe premiere pro' = @('G4_CreativeAndGpuUser')
        'afterfx'            = @('G4_CreativeAndGpuUser')
        'photoshop'          = @('G4_CreativeAndGpuUser')
        'resolve'            = @('G4_CreativeAndGpuUser')
        'blender'            = @('G4_CreativeAndGpuUser')
        'obs64'              = @('G4_CreativeAndGpuUser')
        'uv'                 = @('G5_DevPackageCaches')
        'bun'                = @('G5_DevPackageCaches')
        'node'               = @('G5_DevPackageCaches')
        'npm'                = @('G5_DevPackageCaches')
        'pnpm'               = @('G5_DevPackageCaches')
        'yarn'               = @('G5_DevPackageCaches')
        'go'                 = @('G5_DevPackageCaches')
        'pip'                = @('G5_DevPackageCaches')
        'python'             = @('G5_DevPackageCaches')
        'cargo'              = @('G5_DevPackageCaches')
        'rustc'              = @('G5_DevPackageCaches')
        'dotnet'             = @('G5_DevPackageCaches')
        'composer'           = @('G5_DevPackageCaches')
        'msiexec'            = @('G2_TempAndLogs')
        'winget'             = @('G2_TempAndLogs')
    }

    $grouped = @{}
    foreach ($p in @(Get-Process -ErrorAction SilentlyContinue)) {
        $key = $p.ProcessName.ToLowerInvariant()
        if (-not $lockMap.ContainsKey($key)) { continue }
        if (-not $grouped.ContainsKey($key)) {
            $grouped[$key] = [ordered]@{
                ProcessName     = $p.ProcessName
                InstanceCount   = 0
                WorkingSetBytes = [int64]0
                AffectedGroups  = @($lockMap[$key])
            }
        }
        $grouped[$key].InstanceCount++
        try {
            if ($null -ne $p.WorkingSet64) {
                $grouped[$key].WorkingSetBytes += [int64]$p.WorkingSet64
            }
        } catch { }
    }

    $list = New-Object 'System.Collections.Generic.List[object]'
    foreach ($k in ($grouped.Keys | Sort-Object)) {
        $g = $grouped[$k]
        [void]$list.Add([pscustomobject]@{
            ProcessName    = $g.ProcessName
            InstanceCount  = $g.InstanceCount
            WorkingSetMB   = ConvertTo-RoundedMB -Bytes $g.WorkingSetBytes
            AffectedGroups = @($g.AffectedGroups)
        })
    }
    return @($list.ToArray() | Sort-Object -Property WorkingSetMB -Descending)
}

function Get-RecycleBinStatus {
    param(
        [object[]]$Drives,
        [string]$UserSid
    )

    $perDrive = New-Object 'System.Collections.Generic.List[object]'
    $totalBytes = [int64]0
    $totalItems = [int64]0

    foreach ($drv in $Drives) {
        $rbRoot = Join-PathSegments -Segments @($drv.Drive, '$Recycle.Bin')
        $targetPath = if ($drv.FileSystem -ieq 'NTFS') {
            Join-Path -Path $rbRoot -ChildPath $UserSid
        } else {
            $rbRoot
        }

        $measured = Measure-DirectorySafe -RootPath $targetPath -IgnoreTopLevelDesktopIni
        $logicalItems = [int64]0
        if ($measured.Exists -and -not $measured.ReparseBlocked) {
            try {
                $di = New-Object System.IO.DirectoryInfo((ConvertTo-ExtendedPath -Path $targetPath))
                foreach ($entry in $di.EnumerateFileSystemInfos()) {
                    if ($entry.Name -ieq 'desktop.ini') { continue }
                    if ($drv.FileSystem -ieq 'NTFS') {
                        if ($entry.Name.StartsWith('$I', [System.StringComparison]::OrdinalIgnoreCase)) {
                            $logicalItems++
                        }
                    } else {
                        $logicalItems++
                    }
                }
                if ($logicalItems -eq 0 -and $measured.FileCount -gt 0) {
                    $logicalItems = $measured.FileCount
                }
            } catch {
                $logicalItems = $measured.FileCount
            }
        }

        $totalBytes += $measured.TotalBytes
        $totalItems += $logicalItems

        [void]$perDrive.Add([pscustomobject]@{
            Drive                = $drv.Drive
            Path                 = $targetPath
            Exists               = $measured.Exists
            ItemCount            = $logicalItems
            SizeMB               = ConvertTo-RoundedMB -Bytes $measured.TotalBytes
            SkippedReparsePoints = $measured.SkippedReparsePoints
            AccessDeniedCount    = $measured.AccessDeniedCount
        })
    }

    return [pscustomobject]@{
        TotalItems = $totalItems
        TotalMB    = ConvertTo-RoundedMB -Bytes $totalBytes
        TotalBytes = $totalBytes
        PerDrive   = @($perDrive.ToArray())
    }
}

#endregion

#region Canonical Allowlist Catalog Discovery

function New-TargetSpec {
    param(
        [string]$GroupId,
        [string]$Label,
        [string]$Path,
        [bool]$UseAgeFilter = $false,
        [string]$Strategy = 'DirectSafeDelete'
    )
    return [pscustomobject]@{
        GroupId      = $GroupId
        Label        = $Label
        Path         = $Path
        UseAgeFilter = $UseAgeFilter
        Strategy     = $Strategy
    }
}

function Find-WebView2CacheTargets {
    param(
        [string]$SearchRoot,
        [string]$GroupId,
        [string]$LabelPrefix,
        [int]$MaxDepth = 5
    )

    $found = New-Object 'System.Collections.Generic.List[object]'
    if ([string]::IsNullOrWhiteSpace($SearchRoot) -or -not (Test-Path -LiteralPath $SearchRoot)) { return @() }
    if (Test-PathHasReparseAncestor -FullPath $SearchRoot) { return @() }

    $cacheSubdirs = @('Cache', 'Code Cache', 'GPUCache', 'DawnCache', 'DawnGraphiteCache', 'DawnWebGPUCache', 'Media Cache', 'Shared Dictionary')
    $skipDirNames = @('LocalState', 'IndexedDB', 'Local Storage', 'Session Storage', 'Sessions', 'Extensions', 'Service Worker', 'Cookies', 'Network', '.git')

    $stack = New-Object 'System.Collections.Generic.Stack[object]'
    try {
        $stack.Push(@((New-Object System.IO.DirectoryInfo((ConvertTo-ExtendedPath -Path $SearchRoot))), 0))
    } catch { return @() }

    while ($stack.Count -gt 0) {
        $frame = $stack.Pop()
        $di = [System.IO.DirectoryInfo]$frame[0]
        $depth = [int]$frame[1]

        if ($di.Name -ieq 'EBWebView') {
            $ebClean = $di.FullName
            if ($ebClean.StartsWith('\\?\', [System.StringComparison]::Ordinal)) { $ebClean = $ebClean.Substring(4) }
            $profileDirs = New-Object 'System.Collections.Generic.List[string]'
            $defaultProf = Join-Path -Path $ebClean -ChildPath 'Default'
            if (Test-Path -LiteralPath $defaultProf) { [void]$profileDirs.Add($defaultProf) }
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
                foreach ($cSub in $cacheSubdirs) {
                    $cPath = Join-Path -Path $pDir -ChildPath $cSub
                    if (Test-Path -LiteralPath $cPath) {
                        [void]$found.Add((New-TargetSpec -GroupId $GroupId -Label ($LabelPrefix + ':EBWebView:' + $cSub) -Path $cPath))
                    }
                }
                foreach ($swSub in @('CacheStorage', 'ScriptCache')) {
                    $swPath = Join-PathSegments -Segments @($pDir, 'Service Worker', $swSub)
                    if (Test-Path -LiteralPath $swPath) {
                        [void]$found.Add((New-TargetSpec -GroupId 'G6_OptionalServiceWorker' -Label ($LabelPrefix + ':EBWebView:ServiceWorker:' + $swSub) -Path $swPath))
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

function Get-AllowlistCandidates {
    $candidates = New-Object 'System.Collections.Generic.List[object]'
    $localApp = $env:LOCALAPPDATA
    $roamingApp = $env:APPDATA
    $userProf = $env:USERPROFILE
    $pf86 = [System.Environment]::GetEnvironmentVariable('ProgramFiles(x86)')
    $pf64 = [System.Environment]::GetEnvironmentVariable('ProgramFiles')

    # --- G1_Browsers & G6_OptionalServiceWorker ---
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

    $browserRootCaches = @('GrShaderCache', 'ShaderCache', 'GraphiteDawnCache', 'Crashpad\reports', 'BrowserMetrics')
    $profileCacheSubdirs = @('Cache', 'Code Cache', 'GPUCache', 'DawnCache', 'DawnGraphiteCache', 'DawnWebGPUCache', 'Media Cache', 'Shared Dictionary')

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

        foreach ($rc in $browserRootCaches) {
            $p = Join-Path -Path $b.Root -ChildPath $rc
            if (Test-Path -LiteralPath $p) {
                [void]$candidates.Add((New-TargetSpec -GroupId 'G1_Browsers' -Label ($b.Name + ':' + $rc) -Path $p))
            }
        }

        foreach ($pc in $profileCacheSubdirs) {
            $directP = Join-Path -Path $b.Root -ChildPath $pc
            if (Test-Path -LiteralPath $directP) {
                [void]$candidates.Add((New-TargetSpec -GroupId 'G1_Browsers' -Label ($b.Name + ':' + $pc) -Path $directP))
            }
        }
        foreach ($swSub in @('CacheStorage', 'ScriptCache')) {
            $rootSw = Join-PathSegments -Segments @($b.Root, 'Service Worker', $swSub)
            if (Test-Path -LiteralPath $rootSw) {
                [void]$candidates.Add((New-TargetSpec -GroupId 'G6_OptionalServiceWorker' -Label ($b.Name + ':ServiceWorker:' + $swSub) -Path $rootSw))
            }
        }

        $profiles = New-Object 'System.Collections.Generic.List[System.IO.DirectoryInfo]'
        try {
            $rootDi = New-Object System.IO.DirectoryInfo((ConvertTo-ExtendedPath -Path $b.Root))
            foreach ($sub in $rootDi.EnumerateDirectories()) {
                if (Test-IsReparsePoint -Entry $sub) { continue }
                if ($sub.Name -ieq 'Default' -or $sub.Name -ieq 'Guest Profile' -or $sub.Name -ieq 'System Profile' -or $sub.Name -like 'Profile *') {
                    [void]$profiles.Add($sub)
                }
            }
        } catch { }

        foreach ($prof in $profiles) {
            foreach ($pc in $profileCacheSubdirs) {
                $p = Join-Path -Path $prof.FullName -ChildPath $pc
                if (Test-Path -LiteralPath $p) {
                    [void]$candidates.Add((New-TargetSpec -GroupId 'G1_Browsers' -Label ($b.Name + ':' + $prof.Name + ':' + $pc) -Path $p))
                }
            }
            foreach ($swSub in @('CacheStorage', 'ScriptCache')) {
                $swCache = Join-PathSegments -Segments @($prof.FullName, 'Service Worker', $swSub)
                if (Test-Path -LiteralPath $swCache) {
                    [void]$candidates.Add((New-TargetSpec -GroupId 'G6_OptionalServiceWorker' -Label ($b.Name + ':' + $prof.Name + ':ServiceWorker:' + $swSub) -Path $swCache))
                }
            }
        }
    }

    # Gecko browsers (%LOCALAPPDATA% cache subdirs ONLY; never %APPDATA% profile DBs)
    $geckoRoots = @(
        @{ Name = 'Firefox';   Root = (Join-PathSegments -Segments @($localApp, 'Mozilla', 'Firefox', 'Profiles')) },
        @{ Name = 'Waterfox';  Root = (Join-PathSegments -Segments @($localApp, 'Waterfox', 'Profiles')) },
        @{ Name = 'Zen';       Root = (Join-PathSegments -Segments @($localApp, 'zen', 'Profiles')) },
        @{ Name = 'LibreWolf'; Root = (Join-PathSegments -Segments @($localApp, 'LibreWolf', 'Profiles')) }
    )
    $geckoCaches = @('cache2', 'startupCache', 'jumpListCache', 'thumbnails', 'shader-cache')
    foreach ($g in $geckoRoots) {
        if (-not (Test-Path -LiteralPath $g.Root)) { continue }
        if (Test-PathHasReparseAncestor -FullPath $g.Root) { continue }
        try {
            $gDi = New-Object System.IO.DirectoryInfo((ConvertTo-ExtendedPath -Path $g.Root))
            foreach ($prof in $gDi.EnumerateDirectories()) {
                if (Test-IsReparsePoint -Entry $prof) { continue }
                foreach ($gc in $geckoCaches) {
                    $p = Join-Path -Path $prof.FullName -ChildPath $gc
                    if (Test-Path -LiteralPath $p) {
                        [void]$candidates.Add((New-TargetSpec -GroupId 'G1_Browsers' -Label ($g.Name + ':' + $prof.Name + ':' + $gc) -Path $p))
                    }
                }
            }
        } catch { }
    }

    # --- G2_TempAndLogs ---
    $localTemp = Join-Path -Path $localApp -ChildPath 'Temp'
    [void]$candidates.Add((New-TargetSpec -GroupId 'G2_TempAndLogs' -Label 'LocalAppData:Temp' -Path $localTemp -UseAgeFilter $true))

    $normSysRoot = Get-CanonicalPath -Path $env:SystemRoot
    foreach ($envName in @('TEMP', 'TMP')) {
        $envTemp = [System.Environment]::GetEnvironmentVariable($envName)
        if (-not [string]::IsNullOrWhiteSpace($envTemp)) {
            $normEnvTemp = Get-CanonicalPath -Path $envTemp
            if (-not $normEnvTemp.Equals($normSysRoot, [System.StringComparison]::OrdinalIgnoreCase) -and
                -not $normEnvTemp.StartsWith(($normSysRoot + '\'), [System.StringComparison]::OrdinalIgnoreCase)) {
                [void]$candidates.Add((New-TargetSpec -GroupId 'G2_TempAndLogs' -Label ('Env:' + $envName) -Path $envTemp -UseAgeFilter $true))
            }
        }
    }

    $g2Direct = @(
        @{ Label = 'User:CrashDumps';   Path = (Join-Path -Path $localApp -ChildPath 'CrashDumps'); Age = $false },
        @{ Label = 'WER:ReportArchive'; Path = (Join-PathSegments -Segments @($localApp, 'Microsoft', 'Windows', 'WER', 'ReportArchive')); Age = $false },
        @{ Label = 'WER:ReportQueue';   Path = (Join-PathSegments -Segments @($localApp, 'Microsoft', 'Windows', 'WER', 'ReportQueue')); Age = $false },
        @{ Label = 'SquirrelTemp';      Path = (Join-Path -Path $localApp -ChildPath 'SquirrelTemp'); Age = $true }
    )
    foreach ($item in $g2Direct) {
        if (Test-Path -LiteralPath $item.Path) {
            [void]$candidates.Add((New-TargetSpec -GroupId 'G2_TempAndLogs' -Label $item.Label -Path $item.Path -UseAgeFilter $item.Age))
        }
    }

    $pkgsRoot = Join-Path -Path $localApp -ChildPath 'Packages'
    if ((Test-Path -LiteralPath $pkgsRoot) -and -not (Test-PathHasReparseAncestor -FullPath $pkgsRoot)) {
        try {
            $pkgsDi = New-Object System.IO.DirectoryInfo((ConvertTo-ExtendedPath -Path $pkgsRoot))
            foreach ($pkg in $pkgsDi.EnumerateDirectories()) {
                if (Test-IsReparsePoint -Entry $pkg) { continue }
                $ts = Join-Path -Path $pkg.FullName -ChildPath 'TempState'
                if (Test-Path -LiteralPath $ts) {
                    [void]$candidates.Add((New-TargetSpec -GroupId 'G2_TempAndLogs' -Label ('UWP:TempState:' + $pkg.Name) -Path $ts -UseAgeFilter $true))
                }
            }
        } catch { }
    }

    # --- G3_AppWebViewAndElectron ---
    $electronStd = @('Cache', 'Code Cache', 'GPUCache', 'DawnCache', 'DawnGraphiteCache', 'DawnWebGPUCache', 'Crashpad\reports')
    $editorStd = @('Cache', 'Code Cache', 'GPUCache', 'DawnCache', 'DawnGraphiteCache', 'DawnWebGPUCache', 'CachedData', 'CachedExtensionVSIXs', 'Crashpad\reports', 'logs')
    $electronApps = @(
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
    )

    foreach ($app in $electronApps) {
        if (-not (Test-Path -LiteralPath $app.Root)) { continue }
        if (Test-PathHasReparseAncestor -FullPath $app.Root) { continue }
        foreach ($sub in $app.Subs) {
            $p = Join-Path -Path $app.Root -ChildPath $sub
            if (Test-Path -LiteralPath $p) {
                $useAge = ($app.Name -eq 'GeminiTmp' -or $app.Name -eq 'ClaudeDebug')
                [void]$candidates.Add((New-TargetSpec -GroupId 'G3_AppWebViewAndElectron' -Label ($app.Name + ':' + $sub) -Path $p -UseAgeFilter $useAge))
            }
        }
    }

    # JetBrains IDEs log & tmp under %LOCALAPPDATA% ONLY (never %APPDATA% options/plugins!)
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
                        [void]$candidates.Add((New-TargetSpec -GroupId 'G3_AppWebViewAndElectron' -Label ('JetBrains:' + $prod.Name + ':' + $sub) -Path $p -UseAgeFilter $true))
                    }
                }
            }
        } catch { }
    }

    # Slack MSIX Roaming caches under Packages\*Slack*\LocalCache\Roaming\Slack
    if ((Test-Path -LiteralPath $pkgsRoot) -and -not (Test-PathHasReparseAncestor -FullPath $pkgsRoot)) {
        try {
            $sPdi = New-Object System.IO.DirectoryInfo((ConvertTo-ExtendedPath -Path $pkgsRoot))
            foreach ($spkg in $sPdi.EnumerateDirectories('*Slack*')) {
                if (Test-IsReparsePoint -Entry $spkg) { continue }
                $sr = Join-PathSegments -Segments @($spkg.FullName, 'LocalCache', 'Roaming', 'Slack')
                if (Test-Path -LiteralPath $sr) {
                    foreach ($sub in ($electronStd + @('logs'))) {
                        $p = Join-Path -Path $sr -ChildPath $sub
                        if (Test-Path -LiteralPath $p) {
                            [void]$candidates.Add((New-TargetSpec -GroupId 'G3_AppWebViewAndElectron' -Label ('SlackMSIX:' + $sub) -Path $p))
                        }
                    }
                }
            }
        } catch { }
    }

    $epicSaved = Join-PathSegments -Segments @($localApp, 'EpicGamesLauncher', 'Saved')
    if ((Test-Path -LiteralPath $epicSaved) -and -not (Test-PathHasReparseAncestor -FullPath $epicSaved)) {
        try {
            $eDi = New-Object System.IO.DirectoryInfo((ConvertTo-ExtendedPath -Path $epicSaved))
            foreach ($wc in $eDi.EnumerateDirectories('webcache*')) {
                if (Test-IsReparsePoint -Entry $wc) { continue }
                foreach ($sub in @('Cache', 'Code Cache', 'GPUCache')) {
                    $p = Join-Path -Path $wc.FullName -ChildPath $sub
                    if (Test-Path -LiteralPath $p) {
                        [void]$candidates.Add((New-TargetSpec -GroupId 'G3_AppWebViewAndElectron' -Label ('Epic:' + $wc.Name + ':' + $sub) -Path $p))
                    }
                }
            }
        } catch { }
    }

    if ((Test-Path -LiteralPath $pkgsRoot) -and -not (Test-PathHasReparseAncestor -FullPath $pkgsRoot)) {
        try {
            $pkgsDi = New-Object System.IO.DirectoryInfo((ConvertTo-ExtendedPath -Path $pkgsRoot))
            foreach ($pkg in $pkgsDi.EnumerateDirectories()) {
                if (Test-IsReparsePoint -Entry $pkg) { continue }
                $lc = Join-Path -Path $pkg.FullName -ChildPath 'LocalCache'
                if (Test-Path -LiteralPath $lc) {
                    foreach ($t in @(Find-WebView2CacheTargets -SearchRoot $lc -GroupId 'G3_AppWebViewAndElectron' -LabelPrefix ('UWP:' + $pkg.Name) -MaxDepth 5)) {
                        [void]$candidates.Add($t)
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
                [void]$candidates.Add($t)
            }
        }
    }

    # --- G4_CreativeAndGpuUser ---
    $localLow = Join-PathSegments -Segments @($userProf, 'AppData', 'LocalLow')
    $g4Targets = @(
        @{ Label = 'GPU:D3DSCache';             Path = (Join-Path -Path $localApp -ChildPath 'D3DSCache') },
        @{ Label = 'GPU:DirectXShaderCache';    Path = (Join-PathSegments -Segments @($localApp, 'Microsoft', 'DirectX Shader Cache')) },
        @{ Label = 'GPU:NVIDIA:DXCache';        Path = (Join-PathSegments -Segments @($localApp, 'NVIDIA', 'DXCache')) },
        @{ Label = 'GPU:NVIDIA:GLCache';        Path = (Join-PathSegments -Segments @($localApp, 'NVIDIA', 'GLCache')) },
        @{ Label = 'GPU:NVIDIA:NV_Cache';       Path = (Join-PathSegments -Segments @($localApp, 'NVIDIA Corporation', 'NV_Cache')) },
        @{ Label = 'GPU:NVIDIA:AppCefCache';    Path = (Join-PathSegments -Segments @($localApp, 'NVIDIA Corporation', 'NVIDIA App', 'CefCache')) },
        @{ Label = 'GPU:NVIDIA:GFECefCache';    Path = (Join-PathSegments -Segments @($localApp, 'NVIDIA Corporation', 'NVIDIA GeForce Experience', 'CefCache')) },
        @{ Label = 'GPU:NVIDIA:LocalLowDXCache'; Path = (Join-PathSegments -Segments @($localLow, 'NVIDIA', 'PerDriverVersion', 'DXCache')) },
        @{ Label = 'GPU:NVIDIA:ComputeCache';   Path = (Join-PathSegments -Segments @($roamingApp, 'NVIDIA', 'ComputeCache')) },
        @{ Label = 'GPU:AMD:DxCache';           Path = (Join-PathSegments -Segments @($localApp, 'AMD', 'DxCache')) },
        @{ Label = 'GPU:AMD:DxcCache';          Path = (Join-PathSegments -Segments @($localApp, 'AMD', 'DxcCache')) },
        @{ Label = 'GPU:AMD:GLCache';           Path = (Join-PathSegments -Segments @($localApp, 'AMD', 'GLCache')) },
        @{ Label = 'GPU:AMD:VkCache';           Path = (Join-PathSegments -Segments @($localApp, 'AMD', 'VkCache')) },
        @{ Label = 'GPU:Intel:ShaderCache';     Path = (Join-PathSegments -Segments @($localApp, 'Intel', 'ShaderCache')) },
        @{ Label = 'GPU:Intel:LocalLowShader';  Path = (Join-PathSegments -Segments @($localLow, 'Intel', 'ShaderCache')) },
        @{ Label = 'CapCut:Cache';              Path = (Join-PathSegments -Segments @($localApp, 'CapCut', 'User Data', 'Cache')) },
        @{ Label = 'CapCut:TTNetNetlog';        Path = (Join-PathSegments -Segments @($localApp, 'CapCut', 'User Data', 'TTNet', 'netlog')) },
        @{ Label = 'CapCut:Logs';               Path = (Join-PathSegments -Segments @($localApp, 'CapCut', 'User Data', 'Log')) },
        @{ Label = 'CapCut:Crash';              Path = (Join-PathSegments -Segments @($localApp, 'CapCut', 'User Data', 'Crash')) },
        @{ Label = 'Adobe:MediaCacheFiles';     Path = (Join-PathSegments -Segments @($roamingApp, 'Adobe', 'Common', 'Media Cache Files')) },
        @{ Label = 'Adobe:MediaCache';          Path = (Join-PathSegments -Segments @($roamingApp, 'Adobe', 'Common', 'Media Cache')) },
        @{ Label = 'Adobe:PeakFiles';           Path = (Join-PathSegments -Segments @($roamingApp, 'Adobe', 'Common', 'Peak Files')) },
        @{ Label = 'Adobe:CameraRawCache';      Path = (Join-PathSegments -Segments @($localApp, 'Adobe', 'CameraRaw', 'Cache')) },
        @{ Label = 'Adobe:CameraRawCache2';     Path = (Join-PathSegments -Segments @($localApp, 'Adobe', 'CameraRaw', 'Cache2')) },
        @{ Label = 'Adobe:LocalLogs';           Path = (Join-PathSegments -Segments @($localApp, 'Adobe', 'Logs')) },
        @{ Label = 'Adobe:RoamingLogs';         Path = (Join-PathSegments -Segments @($roamingApp, 'Adobe', 'Logs')) },
        @{ Label = 'Adobe:Dunamis';             Path = (Join-Path -Path $roamingApp -ChildPath 'com.adobe.dunamis') },
        @{ Label = 'ASUS:ArmouryCrateLogs';     Path = (Join-PathSegments -Segments @($localApp, 'ASUS', 'Armoury Crate', 'Logs')) },
        @{ Label = 'DaVinciResolve:Logs';       Path = (Join-PathSegments -Segments @($roamingApp, 'Blackmagic Design', 'DaVinci Resolve', 'Support', 'logs')) },
        @{ Label = 'Blender:Cache';             Path = (Join-PathSegments -Segments @($localApp, 'Blender Foundation', 'Blender', 'Cache')) },
        @{ Label = 'OBS:Logs';                  Path = (Join-PathSegments -Segments @($roamingApp, 'obs-studio', 'logs')) },
        @{ Label = 'OBS:Crashes';               Path = (Join-PathSegments -Segments @($roamingApp, 'obs-studio', 'crashes')) }
    )
    foreach ($item in $g4Targets) {
        if (Test-Path -LiteralPath $item.Path) {
            [void]$candidates.Add((New-TargetSpec -GroupId 'G4_CreativeAndGpuUser' -Label $item.Label -Path $item.Path))
        }
    }

    # --- G5_DevPackageCaches ---
    $uvDir = [System.Environment]::GetEnvironmentVariable('UV_CACHE_DIR')
    if ([string]::IsNullOrWhiteSpace($uvDir)) { $uvDir = Join-PathSegments -Segments @($localApp, 'uv', 'cache') }
    $goDir = [System.Environment]::GetEnvironmentVariable('GOCACHE')
    if ([string]::IsNullOrWhiteSpace($goDir)) { $goDir = Join-Path -Path $localApp -ChildPath 'go-build' }
    $pnpmHome = [System.Environment]::GetEnvironmentVariable('PNPM_HOME')

    $g5Targets = New-Object 'System.Collections.Generic.List[object]'
    [void]$g5Targets.Add(@{ Label = 'uv:cache';          Path = $uvDir; Strategy = 'Command: uv cache prune' })
    if (-not [string]::IsNullOrWhiteSpace($pnpmHome)) {
        [void]$g5Targets.Add(@{ Label = 'pnpm:home-store'; Path = (Join-Path -Path $pnpmHome -ChildPath 'store'); Strategy = 'Command: pnpm store prune' })
    }
    [void]$g5Targets.Add(@{ Label = 'pnpm:local-store';  Path = (Join-PathSegments -Segments @($localApp, 'pnpm', 'store')); Strategy = 'Command: pnpm store prune' })
    [void]$g5Targets.Add(@{ Label = 'pnpm:legacy-store'; Path = (Join-Path -Path $localApp -ChildPath 'pnpm-store'); Strategy = 'Command: pnpm store prune' })
    [void]$g5Targets.Add(@{ Label = 'npm:local-cache';   Path = (Join-Path -Path $localApp -ChildPath 'npm-cache'); Strategy = 'Command: npm cache clean --force' })
    [void]$g5Targets.Add(@{ Label = 'npm:roaming-cache'; Path = (Join-Path -Path $roamingApp -ChildPath 'npm-cache'); Strategy = 'Command: npm cache clean --force' })
    [void]$g5Targets.Add(@{ Label = 'go:build-cache';    Path = $goDir; Strategy = 'Command: go clean -cache' })
    [void]$g5Targets.Add(@{ Label = 'pip:cache';         Path = (Join-PathSegments -Segments @($localApp, 'pip', 'cache')); Strategy = 'DirectSafeDelete' })
    [void]$g5Targets.Add(@{ Label = 'bun:install-cache'; Path = (Join-PathSegments -Segments @($userProf, '.bun', 'install', 'cache')); Strategy = 'DirectSafeDelete' })
    [void]$g5Targets.Add(@{ Label = 'yarn:cache';        Path = (Join-PathSegments -Segments @($localApp, 'Yarn', 'Cache')); Strategy = 'DirectSafeDelete' })
    [void]$g5Targets.Add(@{ Label = 'nuget:v3-cache';    Path = (Join-PathSegments -Segments @($localApp, 'NuGet', 'v3-cache')); Strategy = 'DirectSafeDelete' })
    [void]$g5Targets.Add(@{ Label = 'nuget:plugins';     Path = (Join-PathSegments -Segments @($localApp, 'NuGet', 'plugins-cache')); Strategy = 'DirectSafeDelete' })
    [void]$g5Targets.Add(@{ Label = 'composer:files';    Path = (Join-PathSegments -Segments @($localApp, 'Composer', 'files')); Strategy = 'DirectSafeDelete' })
    [void]$g5Targets.Add(@{ Label = 'composer:repo';     Path = (Join-PathSegments -Segments @($localApp, 'Composer', 'repo')); Strategy = 'DirectSafeDelete' })
    [void]$g5Targets.Add(@{ Label = 'typescript:cache';  Path = (Join-Path -Path $localApp -ChildPath 'TypeScript'); Strategy = 'DirectSafeDelete' })
    [void]$g5Targets.Add(@{ Label = 'node-gyp:cache';    Path = (Join-PathSegments -Segments @($localApp, 'node-gyp', 'Cache')); Strategy = 'DirectSafeDelete' })
    [void]$g5Targets.Add(@{ Label = 'cargo:crate-cache';      Path = (Join-PathSegments -Segments @($userProf, '.cargo', 'registry', 'cache')); Strategy = 'DirectSafeDelete' })
    [void]$g5Targets.Add(@{ Label = 'electron:cache';         Path = (Join-PathSegments -Segments @($localApp, 'electron', 'Cache')); Strategy = 'DirectSafeDelete' })
    [void]$g5Targets.Add(@{ Label = 'electron-builder:cache'; Path = (Join-PathSegments -Segments @($localApp, 'electron-builder', 'Cache')); Strategy = 'DirectSafeDelete' })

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
                    [void]$g5Targets.Add(@{ Label = ($mcpRootSpec.Prefix + ':' + $mc); Path = $cp; Strategy = 'DirectSafeDelete' })
                }
            }
        }
    }

    foreach ($item in $g5Targets) {
        if (-not [string]::IsNullOrWhiteSpace($item.Path) -and (Test-Path -LiteralPath $item.Path)) {
            [void]$candidates.Add((New-TargetSpec -GroupId 'G5_DevPackageCaches' -Label $item.Label -Path $item.Path -Strategy $item.Strategy))
        }
    }

    # --- G7_AdminBrowserUpdaters (Exact Allowlist Only) ---
    $updaterRels = @(
        @{ Label = 'GoogleUpdater:crx_cache'; Rel = 'Google\GoogleUpdater\crx_cache' },
        @{ Label = 'GoogleUpdate:Download';   Rel = 'Google\Update\Download' },
        @{ Label = 'EdgeUpdate:Download';     Rel = 'Microsoft\EdgeUpdate\Download' },
        @{ Label = 'BraveUpdate:Download';    Rel = 'BraveSoftware\Update\Download' }
    )
    foreach ($pfRoot in @($pf86, $pf64)) {
        if ([string]::IsNullOrWhiteSpace($pfRoot)) { continue }
        foreach ($ur in $updaterRels) {
            $p = Join-Path -Path $pfRoot -ChildPath $ur.Rel
            if (Test-Path -LiteralPath $p) {
                [void]$candidates.Add((New-TargetSpec -GroupId 'G7_AdminBrowserUpdaters' -Label $ur.Label -Path $p -Strategy 'AdminOnlyAllowlist'))
            }
        }
    }

    return @($candidates.ToArray())
}

function Resolve-DeduplicatedTargets {
    param([object[]]$RawTargets)

    $groupOrder = @{
        'G1_Browsers'              = 1
        'G2_TempAndLogs'           = 2
        'G3_AppWebViewAndElectron' = 3
        'G4_CreativeAndGpuUser'    = 4
        'G5_DevPackageCaches'      = 5
        'G6_OptionalServiceWorker' = 6
        'G7_AdminBrowserUpdaters'  = 7
    }

    $normalized = New-Object 'System.Collections.Generic.List[object]'
    foreach ($t in $RawTargets) {
        if ([string]::IsNullOrWhiteSpace($t.Path)) { continue }
        if (-not (Test-Path -LiteralPath $t.Path)) { continue }
        $canon = Get-CanonicalPath -Path $t.Path
        $orderVal = if ($groupOrder.ContainsKey($t.GroupId)) { $groupOrder[$t.GroupId] } else { 99 }
        [void]$normalized.Add([pscustomobject]@{
            GroupOrder   = $orderVal
            PathLength   = $canon.Length
            Canonical    = $canon
            GroupId      = $t.GroupId
            Label        = $t.Label
            UseAgeFilter = $t.UseAgeFilter
            Strategy     = $t.Strategy
        })
    }

    $sorted = @($normalized.ToArray() | Sort-Object -Property GroupOrder, PathLength, Canonical)
    $accepted = New-Object 'System.Collections.Generic.List[object]'
    $seenRoots = New-Object 'System.Collections.Generic.List[string]'
    $dedupCount = 0

    foreach ($item in $sorted) {
        $isOverlap = $false
        foreach ($seen in $seenRoots) {
            if ($item.Canonical.Equals($seen, [System.StringComparison]::OrdinalIgnoreCase) -or
                $item.Canonical.StartsWith(($seen + '\'), [System.StringComparison]::OrdinalIgnoreCase)) {
                $isOverlap = $true
                break
            }
        }
        if ($isOverlap) {
            $dedupCount++
            continue
        }
        [void]$seenRoots.Add($item.Canonical)
        [void]$accepted.Add($item)
    }

    return [pscustomobject]@{
        Targets                  = @($accepted.ToArray())
        DeduplicatedOverlapCount = $dedupCount
    }
}

#endregion

#region Non-System Drive ReviewOnly_LargeFolders Scanner

function Get-ReviewOnlyLargeFolders {
    param(
        [object[]]$Drives,
        [double]$MinGB,
        [int]$MaxDepth,
        [int]$MaxPerDrive
    )

    $minBytes = [int64]($MinGB * 1GB)
    $skipRootDirs = @('$Recycle.Bin', 'System Volume Information', 'Config.Msi', 'Recovery', '$WinREAgent')
    $allFindings = New-Object 'System.Collections.Generic.List[object]'
    $driveStats = New-Object 'System.Collections.Generic.List[object]'

    foreach ($drv in $Drives) {
        if ($drv.IsSystemDrive) { continue }
        $rootPath = $drv.Drive + '\'
        if (-not [System.IO.Directory]::Exists($rootPath)) { continue }

        $bytesMap = New-Object 'System.Collections.Generic.Dictionary[string, int64]' ([System.StringComparer]::OrdinalIgnoreCase)
        $filesMap = New-Object 'System.Collections.Generic.Dictionary[string, int64]' ([System.StringComparer]::OrdinalIgnoreCase)
        $depthMap = New-Object 'System.Collections.Generic.Dictionary[string, int]' ([System.StringComparer]::OrdinalIgnoreCase)

        $skippedReparse = [int64]0
        $accessDenied = [int64]0

        $stack = New-Object 'System.Collections.Generic.Stack[object]'
        try {
            $rootDi = New-Object System.IO.DirectoryInfo($rootPath)
            $stack.Push(@($rootDi, 0, $null, $null, $null))
        } catch { continue }

        while ($stack.Count -gt 0) {
            $frame = $stack.Pop()
            $di = [System.IO.DirectoryInfo]$frame[0]
            $depth = [int]$frame[1]
            $b1 = [string]$frame[2]
            $b2 = [string]$frame[3]
            $b3 = [string]$frame[4]

            $entries = $null
            try {
                $entries = $di.EnumerateFileSystemInfos()
            } catch {
                $accessDenied++; continue
            }

            try {
                $enum = $entries.GetEnumerator()
                while ($true) {
                    $hasNext = $false
                    try { $hasNext = $enum.MoveNext() } catch { $accessDenied++; break }
                    if (-not $hasNext) { break }

                    $entry = $enum.Current
                    if ($null -eq $entry) { continue }
                    if (Test-IsReparsePoint -Entry $entry) { $skippedReparse++; continue }

                    if ($entry -is [System.IO.DirectoryInfo]) {
                        $nextDepth = $depth + 1
                        if ($nextDepth -eq 1 -and ($skipRootDirs -contains $entry.Name)) { continue }

                        $nb1 = $b1; $nb2 = $b2; $nb3 = $b3
                        $cleanFull = $entry.FullName
                        if ($cleanFull.StartsWith('\\?\', [System.StringComparison]::Ordinal)) {
                            $cleanFull = $cleanFull.Substring(4)
                        }
                        if ($nextDepth -eq 1) {
                            $nb1 = $cleanFull
                            if (-not $depthMap.ContainsKey($nb1)) { $depthMap[$nb1] = 1; $bytesMap[$nb1] = [int64]0; $filesMap[$nb1] = [int64]0 }
                        } elseif ($nextDepth -eq 2 -and $MaxDepth -ge 2) {
                            $nb2 = $cleanFull
                            if (-not $depthMap.ContainsKey($nb2)) { $depthMap[$nb2] = 2; $bytesMap[$nb2] = [int64]0; $filesMap[$nb2] = [int64]0 }
                        } elseif ($nextDepth -eq 3 -and $MaxDepth -ge 3) {
                            $nb3 = $cleanFull
                            if (-not $depthMap.ContainsKey($nb3)) { $depthMap[$nb3] = 3; $bytesMap[$nb3] = [int64]0; $filesMap[$nb3] = [int64]0 }
                        }

                        try {
                            $subDi = New-Object System.IO.DirectoryInfo((ConvertTo-ExtendedPath -Path $cleanFull))
                            $stack.Push(@($subDi, $nextDepth, $nb1, $nb2, $nb3))
                        } catch { $accessDenied++ }
                    } elseif ($entry -is [System.IO.FileInfo]) {
                        try {
                            $len = [int64]$entry.Length
                            if (-not [string]::IsNullOrEmpty($b1)) { $bytesMap[$b1] += $len; $filesMap[$b1]++ }
                            if (-not [string]::IsNullOrEmpty($b2)) { $bytesMap[$b2] += $len; $filesMap[$b2]++ }
                            if (-not [string]::IsNullOrEmpty($b3)) { $bytesMap[$b3] += $len; $filesMap[$b3]++ }
                        } catch { $accessDenied++ }
                    }
                }
                if ($null -ne $enum) { $enum.Dispose() }
            } catch { $accessDenied++ }
        }

        $driveHits = New-Object 'System.Collections.Generic.List[object]'
        foreach ($kv in $bytesMap.GetEnumerator()) {
            if ($kv.Value -ge $minBytes) {
                [void]$driveHits.Add([pscustomobject]@{
                    Drive             = $drv.Drive
                    Path              = $kv.Key
                    Depth             = $depthMap[$kv.Key]
                    SizeGB            = ConvertTo-RoundedGB -Bytes $kv.Value
                    SizeBytes         = $kv.Value
                    FileCount         = $filesMap[$kv.Key]
                    AutoCleanEligible = $false
                    Action            = 'ReviewOnly'
                })
            }
        }

        $topHits = @($driveHits.ToArray() | Sort-Object -Property SizeBytes -Descending | Select-Object -First $MaxPerDrive)
        foreach ($h in $topHits) { [void]$allFindings.Add($h) }

        [void]$driveStats.Add([pscustomobject]@{
            Drive                = $drv.Drive
            VolumeName           = $drv.VolumeName
            MatchedDirs          = $topHits.Count
            SkippedReparsePoints = $skippedReparse
            AccessDeniedCount    = $accessDenied
        })
    }

    return [pscustomobject]@{
        MinLargeDirGB     = $MinGB
        MaxDepth          = $MaxDepth
        AutoCleanEligible = $false
        Notice            = 'Review only on non-system drives. NEVER auto-cleaned.'
        ScannedDrives     = @($driveStats.ToArray())
        Folders           = @($allFindings.ToArray())
    }
}

#endregion

function Get-ReviewOnlyProfileHogs {
    $hits = New-Object 'System.Collections.Generic.List[object]'
    $localApp = $env:LOCALAPPDATA
    $userProf = $env:USERPROFILE
    $progData = $env:ProgramData

    $specs = @(
        @{ Label = 'HuggingFace Models';    Path = (Join-PathSegments -Segments @($userProf, '.cache', 'huggingface')) },
        @{ Label = 'Ollama Models';         Path = (Join-PathSegments -Segments @($userProf, '.ollama', 'models')) },
        @{ Label = 'LMStudio Models';       Path = (Join-PathSegments -Segments @($userProf, '.lmstudio', 'models')) },
        @{ Label = 'Chroma ONNX Models';    Path = (Join-PathSegments -Segments @($userProf, '.cache', 'chroma')) },
        @{ Label = 'Playwright Browsers';   Path = (Join-Path -Path $localApp -ChildPath 'ms-playwright') },
        @{ Label = 'Docker WSL Disks';      Path = (Join-PathSegments -Segments @($localApp, 'Docker', 'wsl')) },
        @{ Label = 'Spotify Storage';       Path = (Join-PathSegments -Segments @($localApp, 'Spotify', 'Storage')) },
        @{ Label = 'NVIDIA OTA Artifacts';  Path = (Join-PathSegments -Segments @($progData, 'NVIDIA Corporation', 'NVIDIA App', 'UpdateFramework', 'ota-artifacts')) },
        @{ Label = 'NVIDIA Downloader';     Path = (Join-PathSegments -Segments @($progData, 'NVIDIA Corporation', 'Downloader')) },
        @{ Label = 'ASUS Armoury Logs';     Path = (Join-PathSegments -Segments @($progData, 'ASUS', 'ARMOURY CRATE Diagnosis')) }
    )
    foreach ($sp in $specs) {
        if (-not (Test-Path -LiteralPath $sp.Path)) { continue }
        $m = Measure-DirectorySafe -RootPath $sp.Path
        if ($m.TotalBytes -ge 100MB) {
            [void]$hits.Add([pscustomobject]@{
                Label             = $sp.Label
                SizeGB            = ConvertTo-RoundedGB -Bytes $m.TotalBytes
                SizeMB            = ConvertTo-RoundedMB -Bytes $m.TotalBytes
                Path              = (Get-CanonicalPath -Path $sp.Path)
                AutoCleanEligible = $false
                Action            = 'ReviewOnly'
            })
        }
    }
    return @($hits.ToArray() | Sort-Object -Property SizeMB -Descending)
}

#region Main Audit Execution

$sysInfo = Get-SystemContext
$drives = @(Get-FixedDriveInventory)
$memInfo = Get-MemoryAndPagefileStatus
$servicing = Get-ServicingLockStatus
$lockHolders = @(Get-RunningCacheLockHolders)
$recycleBin = Get-RecycleBinStatus -Drives $drives -UserSid $sysInfo.UserSid
$pendingRenameExclusions = Get-PendingFileRenameExclusions

$rawCandidates = @(Get-AllowlistCandidates)
$dedupResult = Resolve-DeduplicatedTargets -RawTargets $rawCandidates
$cutoffUtc = [datetime]::UtcNow.AddHours(-$TempMinAgeHours)

$groupDefs = @(
    [ordered]@{ Id = 'G1_Browsers';              Desc = 'Browser HTTP/Code/GPU/Shader caches only (no logins/cookies/history)'; RequiresAdmin = $false; OptInOnly = $false },
    [ordered]@{ Id = 'G2_TempAndLogs';           Desc = ('User Temp (>=' + $TempMinAgeHours + 'h old, skips _MEI* <24h & PFRO), CrashDumps, WER, UWP TempState'); RequiresAdmin = $false; OptInOnly = $false },
    [ordered]@{ Id = 'G3_AppWebViewAndElectron'; Desc = 'Electron, IDE & WebView2 disposable caches (no LocalState/auth/settings)'; RequiresAdmin = $false; OptInOnly = $false },
    [ordered]@{ Id = 'G4_CreativeAndGpuUser';    Desc = 'User GPU shader caches & creative scratch/logs (no projects/models)'; RequiresAdmin = $false; OptInOnly = $false },
    [ordered]@{ Id = 'G5_DevPackageCaches';      Desc = 'Dev package caches (logical upper bound: uv/pnpm prune retains active hardlinked entries)'; RequiresAdmin = $false; OptInOnly = $false },
    [ordered]@{ Id = 'G6_OptionalServiceWorker'; Desc = 'OPT-IN: Chromium & WebView2 Service Worker CacheStorage & ScriptCache only (never Database)'; RequiresAdmin = $false; OptInOnly = $true },
    [ordered]@{ Id = 'G7_AdminBrowserUpdaters';  Desc = 'ADMIN ONLY: Exact 4 Program Files browser updater download caches'; RequiresAdmin = $true;  OptInOnly = $true }
)

$groupResults = New-Object 'System.Collections.Generic.List[object]'
$safeUserTotalBytes = [int64]0
$optionalSwBytes = [int64]0
$adminUpdaterBytes = [int64]0

foreach ($gd in $groupDefs) {
    $gTargets = @($dedupResult.Targets | Where-Object { $_.GroupId -eq $gd.Id })
    $targetMetrics = New-Object 'System.Collections.Generic.List[object]'
    $gEligibleBytes = [int64]0
    $gDeferredBytes = [int64]0
    $gFiles = [int64]0
    $gReparse = [int64]0
    $gDenied = [int64]0

    foreach ($t in $gTargets) {
        $targetCutoff = if ($t.UseAgeFilter) { $cutoffUtc } else { $null }
        $pfroArg = if ($t.UseAgeFilter) { $pendingRenameExclusions } else { $null }
        $m = Measure-DirectorySafe -RootPath $t.Canonical -CutoffUtc $targetCutoff -PendingRenameExclusions $pfroArg
        $gEligibleBytes += $m.EligibleBytes
        $gDeferredBytes += $m.DeferredRecentBytes
        $gFiles += $m.EligibleFileCount
        $gReparse += $m.SkippedReparsePoints
        $gDenied += $m.AccessDeniedCount

        if ($m.TotalBytes -gt 0 -or $m.ReparseBlocked -or $m.AccessDeniedCount -gt 0) {
            [void]$targetMetrics.Add([pscustomobject]@{
                Label                = $t.Label
                Path                 = $t.Canonical
                Strategy             = $t.Strategy
                AgeFiltered          = $t.UseAgeFilter
                ReclaimableMB        = ConvertTo-RoundedMB -Bytes $m.EligibleBytes
                DeferredRecentMB     = ConvertTo-RoundedMB -Bytes $m.DeferredRecentBytes
                ReclaimableBytes     = $m.EligibleBytes
                FileCount            = $m.EligibleFileCount
                SkippedReparsePoints = $m.SkippedReparsePoints
                AccessDeniedCount    = $m.AccessDeniedCount
                ReparseBlocked       = $m.ReparseBlocked
            })
        }
    }

    if ($gd.Id -eq 'G6_OptionalServiceWorker') {
        $optionalSwBytes += $gEligibleBytes
    } elseif ($gd.Id -eq 'G7_AdminBrowserUpdaters') {
        $adminUpdaterBytes += $gEligibleBytes
    } else {
        $safeUserTotalBytes += $gEligibleBytes
    }

    $sortedTargets = @($targetMetrics.ToArray() | Sort-Object -Property ReclaimableBytes -Descending)
    $hasHardlink = ($gd.Id -eq 'G5_DevPackageCaches') -and (@($sortedTargets | Where-Object { $_.Label -like 'uv:*' -or $_.Label -like 'pnpm:*' }).Count -gt 0)
    $hlNote = if ($hasHardlink) { 'Logical upper bound: uv/pnpm stores use NTFS hardlinks; prune retains entries linked by active environments.' } else { '' }
    [void]$groupResults.Add([pscustomobject]@{
        GroupId               = $gd.Id
        Description           = $gd.Desc
        RequiresAdmin         = $gd.RequiresAdmin
        OptInOnly             = $gd.OptInOnly
        AutoCleanEligible     = (-not $gd.OptInOnly)
        ContainsHardlinkStore = $hasHardlink
        HardlinkNote          = $hlNote
        TargetCount           = $gTargets.Count
        ReclaimableMB         = ConvertTo-RoundedMB -Bytes $gEligibleBytes
        DeferredRecentMB      = ConvertTo-RoundedMB -Bytes $gDeferredBytes
        ReclaimableBytes      = $gEligibleBytes
        FileCount             = $gFiles
        SkippedReparsePoints  = $gReparse
        AccessDeniedCount     = $gDenied
        Targets               = $sortedTargets
    })
}

$reviewProfileHogs = @(Get-ReviewOnlyProfileHogs)

$reviewLarge = if ($SkipLargeFolderScan) {
    [pscustomobject]@{
        MinLargeDirGB = $MinLargeDirGB; MaxDepth = $LargeDirMaxDepth
        AutoCleanEligible = $false; Notice = 'Skipped via -SkipLargeFolderScan.'
        ScannedDrives = @(); Folders = @()
    }
} else {
    Get-ReviewOnlyLargeFolders -Drives $drives -MinGB $MinLargeDirGB -MaxDepth $LargeDirMaxDepth -MaxPerDrive $MaxLargeDirsPerDrive
}

$grandTotalBytes = $safeUserTotalBytes + $optionalSwBytes + $adminUpdaterBytes + $recycleBin.TotalBytes

$report = [pscustomobject]@{
    SchemaVersion            = '1.0'
    ReadOnly                 = $true
    TempMinAgeHours          = $TempMinAgeHours
    DeduplicatedOverlapCount = $dedupResult.DeduplicatedOverlapCount
    System                   = $sysInfo
    Drives                   = $drives
    MemoryAndPagefile        = $memInfo
    ServicingStatus          = $servicing
    RunningLockHolders       = $lockHolders
    RecycleBin               = $recycleBin
    Groups                   = @($groupResults.ToArray())
    Summary                  = [pscustomobject]@{
        DefaultSafeUserReclaimableMB = ConvertTo-RoundedMB -Bytes $safeUserTotalBytes
        OptionalServiceWorkerMB      = ConvertTo-RoundedMB -Bytes $optionalSwBytes
        AdminUpdaterReclaimableMB    = ConvertTo-RoundedMB -Bytes $adminUpdaterBytes
        RecycleBinMB                 = $recycleBin.TotalMB
        GrandTotalReclaimableMB      = ConvertTo-RoundedMB -Bytes $grandTotalBytes
    }
    ReviewOnly_LargeFolders  = $reviewLarge
    ReviewOnly_ProfileHogs   = $reviewProfileHogs
}

if ($OutputFormat -eq 'Json') {
    ConvertTo-Json -InputObject $report -Depth 10
} else {
    Write-Output '========================================================================'
    Write-Output ' WINDOWS SAFE STORAGE AUDIT (100% READ-ONLY)'
    Write-Output '========================================================================'
    Write-Output ('Host       : {0} ({1} | Build {2} | {3})' -f $sysInfo.ComputerName, $sysInfo.OSCaption, $sysInfo.FullBuild, $sysInfo.OSArchitecture)
    Write-Output ('User/Priv  : {0} | Admin={1} | PS {2} ({3})' -f $sysInfo.UserName, $sysInfo.IsAdmin, $sysInfo.PowerShellVersion, $sysInfo.PowerShellEdition)
    Write-Output ('Timestamp  : {0} | TempMinAgeHours={1} | DeduplicatedOverlaps={2}' -f $sysInfo.TimestampUtc, $TempMinAgeHours, $dedupResult.DeduplicatedOverlapCount)
    Write-Output ''

    Write-Output '--- FIXED LOCAL DRIVES ---'
    ($drives | Select-Object Drive, VolumeName, FileSystem, TotalGB, UsedGB, FreeGB, FreePercent, IsSystemDrive | Format-Table -AutoSize | Out-String).TrimEnd()

    Write-Output ''
    Write-Output '--- MEMORY & PAGEFILE (READ-ONLY) ---'
    Write-Output ('RAM: {0} GB free / {1} GB total | AutoPagefile={2} | PagefileAllocated={3} GB | Hiberfil={4} GB | Swapfile={5} GB' -f `
        $memInfo.FreeRamGB, $memInfo.TotalRamGB, $memInfo.AutomaticManagedPagefile, $memInfo.TotalPagefileAllocatedGB, $memInfo.HiberfilGB, $memInfo.SwapfileGB)
    if (@($memInfo.Pagefiles).Count -gt 0) {
        ($memInfo.Pagefiles | Select-Object Path, AllocatedMB, CurrentUsageMB, PeakUsageMB, TempPageFile | Format-Table -AutoSize | Out-String).TrimEnd()
    }

    Write-Output ''
    Write-Output '--- WINDOWS UPDATE / SERVICING LOCK STATUS (READ-ONLY) ---'
    Write-Output ('ServicingActive={0} | RebootPending={1} | PendingFileRenames={2}' -f $servicing.ServicingActive, $servicing.RebootPending, $servicing.PendingFileRenameCount)
    Write-Output ('Advisory: ' + $servicing.Advisory)
    if (@($servicing.PendingRegistryFlags).Count -gt 0) {
        Write-Output ('Flags   : ' + ($servicing.PendingRegistryFlags -join ', '))
    }

    Write-Output ''
    Write-Output '--- RUNNING APPS HOLDING CACHE LOCKS ---'
    if ($lockHolders.Count -eq 0) {
        Write-Output 'None detected.'
    } else {
        ($lockHolders | Select-Object ProcessName, InstanceCount, WorkingSetMB, @{ Name = 'AffectedGroups'; Expression = { $_.AffectedGroups -join ', ' } } | Format-Table -AutoSize | Out-String).TrimEnd()
    }

    Write-Output ''
    Write-Output '--- RECYCLE BIN (CURRENT USER) ---'
    Write-Output ('Total: {0} MB ({1} items)' -f $recycleBin.TotalMB, $recycleBin.TotalItems)
    ($recycleBin.PerDrive | Select-Object Drive, Exists, ItemCount, SizeMB, SkippedReparsePoints | Format-Table -AutoSize | Out-String).TrimEnd()

    Write-Output ''
    Write-Output '--- ALLOWLISTED RECLAIMABLE CACHE GROUPS ---'
    ($report.Groups | Select-Object GroupId, ReclaimableMB, DeferredRecentMB, FileCount, RequiresAdmin, OptInOnly, SkippedReparsePoints | Format-Table -AutoSize | Out-String).TrimEnd()

    Write-Output ''
    Write-Output ('Default Safe User Total (G1-G5) : {0} MB  (logical upper bound if uv/pnpm hardlinks present)' -f $report.Summary.DefaultSafeUserReclaimableMB)
    Write-Output ('Optional ServiceWorker (G6)     : {0} MB' -f $report.Summary.OptionalServiceWorkerMB)
    Write-Output ('Admin Browser Updaters (G7)     : {0} MB' -f $report.Summary.AdminUpdaterReclaimableMB)
    Write-Output ('Recycle Bin (Optional)          : {0} MB' -f $report.Summary.RecycleBinMB)
    Write-Output ('Grand Total Reclaimable         : {0} MB' -f $report.Summary.GrandTotalReclaimableMB)

    if ($reviewProfileHogs.Count -gt 0) {
        Write-Output ''
        Write-Output '--- REVIEW ONLY: LARGE PROFILE / AI MODEL / DOCKER / OEM ITEMS (>= 100 MB | NEVER AUTO-CLEANED) ---'
        ($reviewProfileHogs | Select-Object Label, SizeGB, Path, Action | Format-Table -AutoSize | Out-String).TrimEnd()
    }

    Write-Output ''
    Write-Output ('--- REVIEW ONLY: LARGE FOLDERS ON NON-SYSTEM DRIVES (>= {0} GB | NEVER AUTO-CLEANED) ---' -f $MinLargeDirGB)
    if (@($reviewLarge.Folders).Count -eq 0) {
        Write-Output $reviewLarge.Notice
    } else {
        ($reviewLarge.Folders | Select-Object Drive, Depth, SizeGB, FileCount, Path, Action | Format-Table -AutoSize | Out-String).TrimEnd()
    }
}
#endregion