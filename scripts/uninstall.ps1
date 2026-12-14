# Removes Vitrail and puts Vivaldi's window.html back.
param(
    [string]$AppRoot = "$env:LOCALAPPDATA\Vivaldi\Application",
    [string]$InstallDir = "$env:USERPROFILE\VivaldiKit",
    [switch]$NoTask
)
$ErrorActionPreference = "Stop"
$mutex = [Threading.Mutex]::new($false, 'Local\Vitrail.Install')
$locked = $false
try {
    try { $locked = $mutex.WaitOne(30000) } catch [Threading.AbandonedMutexException] { $locked = $true }
    if (-not $locked) { throw 'Another Vitrail installation is in progress.' }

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

foreach ($version in Get-ChildItem $AppRoot -Directory) {
    $ui = Join-Path $version.FullName "resources\vivaldi"
    $window = Join-Path $ui "window.html"
    if (-not (Test-Path $window)) { continue }
    foreach ($file in $window, (Join-Path $ui "main.html")) {
        if ((Test-Path "$file.vk-orig") -and [IO.File]::ReadAllText($file).Contains("<!-- vivaldikit -->")) {
            Move-Item "$file.vk-orig" $file -Force
            "$($version.Name): $(Split-Path $file -Leaf) restored"
        }
    }
    if (Test-Path "$ui\vivaldikit") { Remove-Item "$ui\vivaldikit" -Recurse -Force }
}
if (Test-Path "$InstallDir\install.ps1") { Remove-Item $InstallDir -Recurse -Force }
"Vitrail removed. Restart Vivaldi."
} finally {
    if ($locked) { $mutex.ReleaseMutex() }
    $mutex.Dispose()
}
