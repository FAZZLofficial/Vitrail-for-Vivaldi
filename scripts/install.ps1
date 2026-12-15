# Hooks Vitrail into every Vivaldi it can find (also several at once). Safe to run again and again:
# the scheduled task does exactly that after Vivaldi updates itself.
#   install.cmd                      finds Vivaldi by itself
#   install.cmd "D:\Vivaldi"         or tell it where Vivaldi is (folder, vivaldi.exe or a folder dropped on install.cmd)
#   install.cmd -List                only show what was found
param(
    [Parameter(Position = 0, ValueFromRemainingArguments = $true)] [string[]]$AppRoot,
    [string]$InstallDir = "$env:USERPROFILE\VivaldiKit",
    [switch]$NoTask,
    [switch]$ActivateTheme,   # switch Vivaldi to the Vitrail theme
    [switch]$KeepTheme,       # only add the Vitrail theme to the list
    [switch]$Quiet,
    [switch]$List,            # only show where Vivaldi was found
    [switch]$Only,            # only the folder given, do not look anywhere else
    [switch]$MachineSetup,    # internal: runs with administrator rights for Vivaldi installed for all users
    [switch]$Machine          # internal: the all-users task, as SYSTEM
)
$ErrorActionPreference = "Stop"
. (Join-Path $PSScriptRoot "vitrail-roots.ps1")
$utf8 = New-Object Text.UTF8Encoding $false
$InstallDir = [IO.Path]::GetFullPath($InstallDir)
$mutex = [Threading.Mutex]::new($false, 'Local\Vitrail.Install')
$locked = $false
try {
    # the administrator step is started by a run that already holds the lock
    if (-not $MachineSetup) {
        try { $locked = $mutex.WaitOne(30000) } catch [Threading.AbandonedMutexException] { $locked = $true }
        if (-not $locked) { throw 'Another Vitrail installation is in progress.' }
    }

function Write-Info($text) { if (-not $Quiet) { $text } }

$mod = Join-Path $PSScriptRoot "mod"                       # installed copy
if (-not (Test-Path $mod)) { $mod = Join-Path $PSScriptRoot "..\mod" }   # project folder
if (-not (Test-Path $mod)) { throw "mod folder not found next to $PSScriptRoot" }

# The all-users task (SYSTEM): only the copy in the protected folder, only the folders saved there.
if ($Machine) {
    $saved = Join-Path $PSScriptRoot 'roots.json'
    if (-not (Test-Path -LiteralPath $saved)) { return }
    foreach ($path in (Read-PathList $saved)) {
        $root = Resolve-VivaldiRoot $path
        if ($root -and (Test-RootTrusted $root)) { [void](Install-IntoRoot $root $mod (Join-Path $PSScriptRoot 'theme.json') $false $true) }
    }
    return
}

# Administrator part for Vivaldi installed for all users: a protected copy that a SYSTEM task keeps in place.
if ($MachineSetup) {
    if (-not (Test-Administrator)) { Write-Error 'Administrator rights are needed.'; exit 3 }
    $machine = Get-MachineDir
    Protect-MachineDir $machine
    if (Test-Path "$machine\mod") { Remove-Item "$machine\mod" -Recurse -Force }
    New-Item -ItemType Directory -Force "$machine\mod" | Out-Null
    Copy-Item "$mod\*" "$machine\mod" -Force
    Copy-Item "$PSScriptRoot\install.ps1", "$PSScriptRoot\uninstall.ps1", "$PSScriptRoot\vitrail-roots.ps1" $machine -Force
    $theme = Join-Path $InstallDir 'theme.json'
    if (Test-Path -LiteralPath $theme) { Copy-Item -LiteralPath $theme "$machine\theme.json" -Force }
    $known = @()
    $known = Read-PathList "$machine\roots.json"
    $roots = @($known + @($AppRoot | ForEach-Object { Resolve-VivaldiRoot $_ }) | Where-Object { $_ } | Sort-Object -Unique)
    # system rights only for folders that normal users cannot change (and that contain no links)
    $roots = @($roots | Where-Object {
        $ok = Test-RootTrusted $_
        if (-not $ok) { Write-Warning "Skipped, normal users could change this folder: $_" }
        $ok
    })
    [IO.File]::WriteAllText("$machine\roots.json", (ConvertTo-Json -InputObject @($roots) -Compress), $utf8)
    foreach ($root in $roots) {
        $count = Install-IntoRoot $root "$machine\mod" "$machine\theme.json" $false $Quiet.IsPresent
        Write-Info "$root : $count version(s) hooked"
    }
    $action = New-ScheduledTaskAction -Execute "$env:SystemRoot\System32\conhost.exe" `
        -Argument "--headless powershell.exe -NoProfile -ExecutionPolicy Bypass -File `"$machine\install.ps1`" -Machine"
    $triggers = (New-ScheduledTaskTrigger -AtStartup), (New-ScheduledTaskTrigger -Once -At (Get-Date).Date -RepetitionInterval (New-TimeSpan -Hours 1))
    $principal = New-ScheduledTaskPrincipal -UserId 'SYSTEM' -LogonType ServiceAccount -RunLevel Highest
    $settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -StartWhenAvailable
    Register-ScheduledTask -TaskName 'Vitrail Repatch (all users)' -Action $action -Trigger $triggers -Principal $principal -Settings $settings -Force | Out-Null
    Write-Info "task 'Vitrail Repatch (all users)' registered"
    return
}

# Where is Vivaldi?
$given = @($AppRoot | Where-Object { $_ })
if ($Only -and -not $given) { throw 'Give the Vivaldi folder with -Only, for example: install.cmd -Only "D:\Vivaldi"' }
$roots = @(Find-VivaldiRoots $given $InstallDir $Only.IsPresent)
foreach ($path in $given) {
    if (-not (Resolve-VivaldiRoot $path)) { Write-Warning "'$path' does not look like a Vivaldi folder (it needs version folders with resources\vivaldi\window.html in them)." }
}
if (-not $roots) {
    throw "Vivaldi was not found. Install it first, or tell Vitrail where it is:  install.cmd `"D:\path\to\Vivaldi`""
}
$programFiles = @($env:ProgramFiles, ${env:ProgramFiles(x86)}, $env:ProgramW6432) | Where-Object { $_ } | ForEach-Object { $_.TrimEnd('\') + '\' }
foreach ($found in $roots) {
    $found | Add-Member -NotePropertyName Writable -NotePropertyValue (Test-RootWritable $found.Path)
    $shared = $false
    foreach ($place in $programFiles) { if ($found.Path.StartsWith($place, [StringComparison]::OrdinalIgnoreCase)) { $shared = $true } }
    $found | Add-Member -NotePropertyName AllUsers -NotePropertyValue ($shared -or -not $found.Writable)
    $kind = if ($found.AllUsers) { 'for all users, needs administrator rights' } else { 'for you' }
    Write-Info "Vivaldi found: $($found.Path)  ($($found.Source); $kind; $(@(Get-VivaldiVersions $found.Path).Count) version(s))"
}
if ($List) { return }

# Keep an own copy so the task does not depend on the project folder.
if ([IO.Path]::GetFullPath($PSScriptRoot) -ne [IO.Path]::GetFullPath($InstallDir)) {
    New-Item -ItemType Directory -Force "$InstallDir\mod" | Out-Null
    Copy-Item "$mod\*" "$InstallDir\mod" -Force
    Copy-Item "$PSScriptRoot\install.ps1", "$PSScriptRoot\uninstall.ps1", "$PSScriptRoot\update.ps1", "$PSScriptRoot\vitrail-roots.ps1" $InstallDir -Force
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
# remembered, so the scheduled task finds a Vivaldi that is not in the usual place (portable, other drive)
$remembered = @($roots | ForEach-Object { $_.Path })
$savedFile = Join-Path $InstallDir 'roots.json'
foreach ($path in (Read-PathList $savedFile)) { $remembered += Resolve-VivaldiRoot $path }
[IO.File]::WriteAllText($savedFile, (ConvertTo-Json -InputObject @($remembered | Where-Object { $_ } | Sort-Object -Unique) -Compress), $utf8)

$autoUpdate = -not (Test-Path -LiteralPath (Join-Path $InstallDir 'no-update'))
$hooked = 0
$shared = @()
foreach ($found in $roots) {
    if ($found.AllUsers) { $shared += $found.Path; continue }
    $hooked += Install-IntoRoot $found.Path $mod $choice $autoUpdate $Quiet.IsPresent
}

# Vivaldi for all users: administrator rights, asked once. Afterwards a protected copy and a SYSTEM task keep it in place.
if ($shared) {
    $ask = -not $Quiet -and -not $NoTask -and [Environment]::UserInteractive
    if ($ask) {
        $answer = Read-Host "Vivaldi is installed for all users ($($shared -join ', ')). Vitrail needs administrator rights there. Continue? [Y/n]"
        $ask = $answer -notmatch '^\s*n'
    }
    if (-not $ask) {
        if (-not $Quiet) { Write-Warning "Skipped (administrator rights needed): $($shared -join ', '). Run install.cmd again and answer yes." }
    } elseif (Test-Administrator) {
        & $PSCommandPath -MachineSetup -AppRoot $shared -InstallDir $InstallDir -Quiet:$Quiet
        $hooked += 1
    } else {
        $code = Invoke-Elevated (Join-Path $PSScriptRoot 'install.ps1') (@('-MachineSetup', '-InstallDir', $InstallDir) + $shared)
        if ($code -eq 0) { $hooked += 1; Write-Info "Vivaldi for all users: done" }
        else { Write-Warning "The administrator step did not finish (code $code). Vivaldi for all users was not changed." }
    }
}
if (-not $hooked -and -not $shared) { throw "Vitrail could not be installed into any Vivaldi found." }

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
    Set-Item -Path $command -Value ('"{0}\System32\WindowsPowerShell\v1.0\powershell.exe" -NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File "{1}\update.ps1" -Interactive' -f $env:SystemRoot, $InstallDir)
    foreach ($mode in 'enable', 'disable') {
        $key = "HKCU:\Software\Classes\vitrail-auto-$mode"
        New-Item -Path "$key\shell\open\command" -Force | Out-Null
        Set-Item -Path $key -Value "URL:Vitrail automatic updates"
        New-ItemProperty -Path $key -Name 'URL Protocol' -Value '' -PropertyType String -Force | Out-Null
        Set-Item -Path "$key\shell\open\command" -Value ('"{0}\System32\WindowsPowerShell\v1.0\powershell.exe" -NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File "{1}\update.ps1" -SetAutomatic {2}' -f $env:SystemRoot, $InstallDir, $mode)
    }
    $action = New-ScheduledTaskAction -Execute "$env:SystemRoot\System32\conhost.exe" `
        -Argument "--headless powershell.exe -NoProfile -ExecutionPolicy Bypass -File `"$InstallDir\install.ps1`" -Quiet"
    $updateAction = New-ScheduledTaskAction -Execute "$env:SystemRoot\System32\conhost.exe" `
        -Argument "--headless powershell.exe -NoProfile -ExecutionPolicy Bypass -File `"$InstallDir\update.ps1`" -Automatic"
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
