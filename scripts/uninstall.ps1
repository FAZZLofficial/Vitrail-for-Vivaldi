# Removes VivaldiKit and puts Vivaldi's window.html back.
param(
    [string]$AppRoot = "$env:LOCALAPPDATA\Vivaldi\Application",
    [string]$InstallDir = "$env:USERPROFILE\VivaldiKit",
    [switch]$NoTask
)
$ErrorActionPreference = "Stop"

if (-not $NoTask) { Unregister-ScheduledTask -TaskName "VivaldiKit Repatch" -Confirm:$false -ErrorAction SilentlyContinue }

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
"VivaldiKit removed. Restart Vivaldi."
