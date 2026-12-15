# Removes Vitrail and puts Vivaldi's window.html back.
param(
    [Parameter(Position = 0, ValueFromRemainingArguments = $true)] [string[]]$AppRoot,
    [string]$InstallDir = "$env:USERPROFILE\VivaldiKit",
    [switch]$NoTask,
    [switch]$Only,           # only the folder given
    [switch]$MachineSetup    # internal: runs with administrator rights for Vivaldi installed for all users
)
$ErrorActionPreference = "Stop"
. (Join-Path $PSScriptRoot "vitrail-roots.ps1")
$mutex = [Threading.Mutex]::new($false, 'Local\Vitrail.Install')
$locked = $false
try {
    if (-not $MachineSetup) {
        try { $locked = $mutex.WaitOne(30000) } catch [Threading.AbandonedMutexException] { $locked = $true }
        if (-not $locked) { throw 'Another Vitrail installation is in progress.' }
    }

# Administrator part: the all-users task, its protected folder and the Vivaldi folders saved there.
if ($MachineSetup) {
    if (-not (Test-Administrator)) { Write-Error 'Administrator rights are needed.'; exit 3 }
    $machine = Get-MachineDir
    Unregister-ScheduledTask -TaskName 'Vitrail Repatch (all users)' -Confirm:$false -ErrorAction SilentlyContinue
    if (Test-Path "$machine\roots.json") {
        foreach ($path in (Read-PathList "$machine\roots.json")) {
            $root = Resolve-VivaldiRoot $path
            if ($root) { Uninstall-FromRoot $root }
        }
    }
    foreach ($path in $AppRoot) { $root = Resolve-VivaldiRoot $path; if ($root) { Uninstall-FromRoot $root } }
    if (Test-Path -LiteralPath $machine) { Remove-Item -LiteralPath $machine -Recurse -Force }
    return
}

if (-not $NoTask) {
    # URL handlers registered under the former name (FazzlKit, up to 1.3.0)
    foreach ($old in 'update', 'auto-enable', 'auto-disable') {
        $key = "HKCU:\Software\Classes\fazzlkit-$old"
        if (Test-Path -LiteralPath $key) { Remove-Item -LiteralPath $key -Recurse -Force }
    }
    Unregister-ScheduledTask -TaskName "VivaldiKit Repatch" -Confirm:$false -ErrorAction SilentlyContinue
    $protocol = 'HKCU:\Software\Classes\vitrail-update'
    if (Test-Path -LiteralPath $protocol) { Remove-Item -LiteralPath $protocol -Recurse -Force }
    foreach ($mode in 'enable', 'disable') {
        $key = "HKCU:\Software\Classes\vitrail-auto-$mode"
        if (Test-Path -LiteralPath $key) { Remove-Item -LiteralPath $key -Recurse -Force }
    }
}

$programFiles = @($env:ProgramFiles, ${env:ProgramFiles(x86)}, $env:ProgramW6432) | Where-Object { $_ } | ForEach-Object { $_.TrimEnd('\') + '\' }
$shared = @()
foreach ($found in @(Find-VivaldiRoots @($AppRoot | Where-Object { $_ }) $InstallDir $Only.IsPresent)) {
    $isShared = -not (Test-RootWritable $found.Path)
    foreach ($place in $programFiles) { if ($found.Path.StartsWith($place, [StringComparison]::OrdinalIgnoreCase)) { $isShared = $true } }
    if ($isShared) { $shared += $found.Path } else { Uninstall-FromRoot $found.Path }
}
if ($shared -or (Test-Path -LiteralPath (Get-MachineDir))) {
    if (Test-Administrator) { & $PSCommandPath -MachineSetup -AppRoot $shared }
    elseif ([Environment]::UserInteractive) {
        $code = Invoke-Elevated (Join-Path $PSScriptRoot 'uninstall.ps1') (@('-MachineSetup') + $shared)
        if ($code -ne 0) { Write-Warning "The administrator step did not finish (code $code). Vivaldi for all users was not changed." }
    } else { Write-Warning "Vivaldi for all users needs administrator rights: $($shared -join ', ')" }
}
if (Test-Path "$InstallDir\install.ps1") { Remove-Item $InstallDir -Recurse -Force }
"Vitrail removed. Restart Vivaldi."
} finally {
    if ($locked) { $mutex.ReleaseMutex() }
    $mutex.Dispose()
}
