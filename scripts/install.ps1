# Hooks Vitrail into every installed Vivaldi version. Safe to run again and again:
# the scheduled task does exactly that after Vivaldi updates itself.
param(
    [string]$AppRoot = "$env:LOCALAPPDATA\Vivaldi\Application",
    [string]$InstallDir = "$env:USERPROFILE\VivaldiKit",
    [switch]$NoTask,
    [switch]$ActivateTheme,   # switch Vivaldi to the Vitrail theme
    [switch]$KeepTheme,       # only add the Vitrail theme to the list
    [switch]$Quiet
)
$ErrorActionPreference = "Stop"
$utf8 = New-Object Text.UTF8Encoding $false
$mark = "<!-- vivaldikit -->"
$AppRoot = [IO.Path]::GetFullPath($AppRoot)
$InstallDir = [IO.Path]::GetFullPath($InstallDir)
$mutex = [Threading.Mutex]::new($false, 'Local\Vitrail.Install')
$locked = $false
try {
    try { $locked = $mutex.WaitOne(30000) } catch [Threading.AbandonedMutexException] { $locked = $true }
    if (-not $locked) { throw 'Another Vitrail installation is in progress.' }

function Write-Info($text) { if (-not $Quiet) { $text } }

# Puts $tags in front of $anchor. An already hooked file is rebuilt from its backup, so new tags arrive too.
function Add-Hook($file, $anchor, $tags, $version) {
    $html = [IO.File]::ReadAllText($file)
    if ($html.Contains($mark)) {
        if (-not (Test-Path "$file.vk-orig")) { return }
        $html = [IO.File]::ReadAllText("$file.vk-orig")
    } else {
        Copy-Item $file "$file.vk-orig" -Force
    }
    if (-not $html.Contains($anchor)) { Write-Warning "${version}: $file has no '$anchor', skipped"; return }
    $block = (@($mark) + $tags) -join "`n"
    [IO.File]::WriteAllText($file, $html.Replace($anchor, "$block`n$anchor"), $utf8)
    Write-Info "${version}: hooked $(Split-Path $file -Leaf)"
}

$mod = Join-Path $PSScriptRoot "mod"                       # installed copy
if (-not (Test-Path $mod)) { $mod = Join-Path $PSScriptRoot "..\mod" }   # project folder
if (-not (Test-Path $mod)) { throw "mod folder not found next to $PSScriptRoot" }

# Keep an own copy so the task does not depend on the project folder.
if ([IO.Path]::GetFullPath($PSScriptRoot) -ne [IO.Path]::GetFullPath($InstallDir)) {
    New-Item -ItemType Directory -Force "$InstallDir\mod" | Out-Null
    Copy-Item "$mod\*" "$InstallDir\mod" -Force
    Copy-Item "$PSScriptRoot\install.ps1", "$PSScriptRoot\uninstall.ps1", "$PSScriptRoot\update.ps1" $InstallDir -Force
}

# The Vitrail theme: ask once per manual run. The mod reads the answer at the next Vivaldi start.
if (-not ($ActivateTheme -or $KeepTheme -or $Quiet) -and [Environment]::UserInteractive) {
    $answer = Read-Host "Activate the Vitrail theme? / Vitrail-Theme aktivieren? [Y/n]"
    if ($answer -match '^\s*n') { $KeepTheme = $true } else { $ActivateTheme = $true }
}
New-Item -ItemType Directory -Force $InstallDir | Out-Null
$choice = Join-Path $InstallDir "theme.json"
if ($ActivateTheme -or $KeepTheme) {
    $json = @{ run = [guid]::NewGuid().ToString(); activate = [bool]$ActivateTheme } | ConvertTo-Json -Compress
    [IO.File]::WriteAllText($choice, $json, $utf8)
}

$found = 0
foreach ($version in Get-ChildItem $AppRoot -Directory) {
    $ui = Join-Path $version.FullName "resources\vivaldi"
    $window = Join-Path $ui "window.html"
    if (-not (Test-Path $window)) { continue }
    $found++
    New-Item -ItemType Directory -Force "$ui\vivaldikit" | Out-Null
    Copy-Item "$mod\*" "$ui\vivaldikit" -Force
    $autoEnabled = (-not (Test-Path -LiteralPath (Join-Path $InstallDir 'no-update'))).ToString().ToLowerInvariant()
    [IO.File]::WriteAllText("$ui\vivaldikit\auto-update.json", ('{"enabled":' + $autoEnabled + '}'))
    if (Test-Path $choice) { Copy-Item $choice "$ui\vivaldikit\theme.json" -Force }
    else { [IO.File]::WriteAllText("$ui\vivaldikit\theme.json", '{"run":null}', $utf8) }

    $tags = @('<link rel="stylesheet" href="vivaldikit/vivaldikit.css" />') +
        ("core", "lang", "tabs", "page", "start", "menu", "dropdown", "downloads", "glide", "updates", "settings", "theme" | ForEach-Object { "<script src=`"vivaldikit/$_.js`"></script>" })
    Add-Hook $window "</body>" $tags $version.Name
    # main.html runs Vivaldi's own code; our hook has to be there before it.
    Add-Hook (Join-Path $ui "main.html") '<script src="background-common-bundle.js">' @('<script src="vivaldikit/main.js"></script>') $version.Name
}
if (-not $found) { throw "no Vivaldi version found under $AppRoot" }

if (-not $NoTask) {
    # URL handlers registered under the former name (FazzlKit, up to 1.3.0)
    foreach ($old in 'update', 'auto-enable', 'auto-disable') {
        $key = "HKCU:\Software\Classes\fazzlkit-$old"
        if (Test-Path -LiteralPath $key) { Remove-Item -LiteralPath $key -Recurse -Force }
    }
    $protocol = 'HKCU:\Software\Classes\vitrail-update'
    $command = "$protocol\shell\open\command"
    New-Item -Path $command -Force | Out-Null
    Set-Item -Path $protocol -Value 'URL:Vitrail update'
    New-ItemProperty -Path $protocol -Name 'URL Protocol' -Value '' -PropertyType String -Force | Out-Null
    # Deliberately omit %1: URLs cannot supply a path, command, or arguments.
    Set-Item -Path $command -Value ('"{0}\System32\WindowsPowerShell\v1.0\powershell.exe" -NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File "{1}\update.ps1" -AppRoot "{2}" -Interactive' -f $env:SystemRoot, $InstallDir, $AppRoot.TrimEnd('\'))
    foreach ($mode in 'enable', 'disable') {
        $key = "HKCU:\Software\Classes\vitrail-auto-$mode"
        New-Item -Path "$key\shell\open\command" -Force | Out-Null
        Set-Item -Path $key -Value "URL:Vitrail automatic updates"
        New-ItemProperty -Path $key -Name 'URL Protocol' -Value '' -PropertyType String -Force | Out-Null
        Set-Item -Path "$key\shell\open\command" -Value ('"{0}\System32\WindowsPowerShell\v1.0\powershell.exe" -NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File "{1}\update.ps1" -AppRoot "{2}" -SetAutomatic {3}' -f $env:SystemRoot, $InstallDir, $AppRoot.TrimEnd('\'), $mode)
    }
    $action = New-ScheduledTaskAction -Execute "$env:SystemRoot\System32\conhost.exe" `
        -Argument "--headless powershell.exe -NoProfile -ExecutionPolicy Bypass -File `"$InstallDir\install.ps1`" -Quiet"
    $updateAction = New-ScheduledTaskAction -Execute "$env:SystemRoot\System32\conhost.exe" `
        -Argument "--headless powershell.exe -NoProfile -ExecutionPolicy Bypass -File `"$InstallDir\update.ps1`" -AppRoot `"$AppRoot`" -Automatic"
    $logon = New-ScheduledTaskTrigger -AtLogOn -User "$env:USERDOMAIN\$env:USERNAME"
    $hourly = New-ScheduledTaskTrigger -Once -At (Get-Date).Date -RepetitionInterval (New-TimeSpan -Hours 1)
    $settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -StartWhenAvailable
    Register-ScheduledTask -TaskName "VivaldiKit Repatch" -Action $updateAction, $action -Trigger $logon, $hourly -Settings $settings -Force | Out-Null
    Write-Info "task 'VivaldiKit Repatch' registered"
}
Write-Info "Done. Restart Vivaldi (or open a new window) to see Vitrail."
} finally {
    if ($locked) { $mutex.ReleaseMutex() }
    $mutex.Dispose()
}
