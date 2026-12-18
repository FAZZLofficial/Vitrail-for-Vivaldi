# Downloads and installs a newer, verified release. The URL handler supplies no user arguments.
param(
    [string[]]$AppRoot,
    [string]$InstallDir = $PSScriptRoot,
    [switch]$Interactive,
    [switch]$Automatic,
    [ValidateSet('enable','disable')] [string]$SetAutomatic
)
$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'vitrail-roots.ps1')
$repo = 'FAZZLofficial/Vitrail-for-Vivaldi'
$versionPattern = '\d{1,9}\.\d{1,9}\.\d{1,9}'
$de = (Get-UICulture).TwoLetterISOLanguageName -eq 'de'
$locked = $false
$work = $null
$recover = $false
$mutex = [Threading.Mutex]::new($false, 'Local\Vitrail.Install')
$headers = @{ Accept = 'application/vnd.github+json' }

function Read-Version($path) {
    if ([IO.File]::ReadAllText($path) -notmatch ('\bVERSION\s*=\s*"(' + $versionPattern + ')"')) {
        throw 'Vitrail version is missing.'
    }
    [version]$Matches[1]
}

# A box of a hidden process can open behind the browser; an owner that is always on top keeps it in sight.
function Show-Box($message, $buttons = 'OK', $icon = 'None') {
    $owner = New-Object Windows.Forms.Form -Property @{ TopMost = $true }
    try { [Windows.Forms.MessageBox]::Show($owner, $message, 'Vitrail', $buttons, $icon, 'Button2') } finally { $owner.Dispose() }
}

function Show-Result($english, $german) {
    if ($Interactive) {
        $message = if ($de) { $german } else { $english }
        [void](Show-Box $message)
    } else { Write-Output $english }
}

try {
    if ($SetAutomatic) {
        $marker = Join-Path $InstallDir 'no-update'
        if ($SetAutomatic -eq 'disable') { New-Item -ItemType File -Path $marker -Force | Out-Null }
        elseif (Test-Path -LiteralPath $marker) { Remove-Item -LiteralPath $marker -Force }
        foreach ($found in @(Find-VivaldiRoots @($AppRoot | Where-Object { $_ }) $InstallDir)) {
            foreach ($versionDir in Get-VivaldiVersions $found.Path) {
                $folder = Join-Path $versionDir.FullName 'resources\vivaldi\vivaldikit'
                try {
                    if (Test-Path -LiteralPath $folder) {
                        [IO.File]::WriteAllText((Join-Path $folder 'auto-update.json'), ('{"enabled":' + ($SetAutomatic -eq 'enable').ToString().ToLowerInvariant() + '}'))
                    }
                } catch { }   # Vivaldi for all users: needs administrator rights, left as it is
            }
        }
        return
    }
    if ($Automatic -and (Test-Path -LiteralPath (Join-Path $InstallDir 'no-update'))) { return }
    if ($Interactive) { Add-Type -AssemblyName System.Windows.Forms }
    try { $locked = $mutex.WaitOne(0) } catch [Threading.AbandonedMutexException] { $locked = $true }
    if (-not $locked) { throw 'Another Vitrail installation is in progress.' }
    $current = Read-Version (Join-Path $InstallDir 'mod\core.js')
    $release = Invoke-RestMethod "https://api.github.com/repos/$repo/releases/latest" -Headers $headers -UseBasicParsing -TimeoutSec 15 -MaximumRedirection 0
    if ($release.draft -or $release.prerelease -or $release.tag_name -notmatch ('^v(' + $versionPattern + ')$')) {
        throw 'Invalid release.'
    }
    $version = [version]$Matches[1]
    if ($version -le $current) {
        Show-Result 'Vitrail is up to date. Restart Vivaldi if you have just installed an update.' 'Vitrail ist aktuell. Starte Vivaldi neu, falls du gerade ein Update installiert hast.'
        return
    }

    $name = "Vitrail-$version.zip"
    $url = "https://github.com/$repo/releases/download/v$version/$name"
    $assets = @($release.assets | Where-Object { $_.name -ceq $name -and $_.state -eq 'uploaded' })
    if ($assets.Count -ne 1 -or $assets[0].digest -notmatch '^sha256:[a-f0-9]{64}$' -or
        $assets[0].browser_download_url -cne $url -or $assets[0].size -le 0 -or $assets[0].size -gt 100MB) {
        throw 'Invalid or missing release package.'
    }
    $asset = $assets[0]
    if ($Interactive) {
        $prompt = if ($de) { "Vitrail $version herunterladen und installieren?" } else { "Download and install Vitrail $version?" }
        $answer = Show-Box $prompt 'YesNo' 'Question'
        if ($answer -ne 'Yes') { return }
    }

    $work = Join-Path ([IO.Path]::GetTempPath()) ('vitrail-update-' + [guid]::NewGuid().ToString('N'))
    New-Item -ItemType Directory -Path $work | Out-Null
    $zip = Join-Path $work $name
    Invoke-WebRequest $url -UseBasicParsing -TimeoutSec 120 -OutFile $zip
    if ((Get-Item -LiteralPath $zip).Length -ne $asset.size -or (Get-FileHash -LiteralPath $zip).Hash -ne $asset.digest.Substring(7)) {
        throw 'Release package verification failed.'
    }
    Expand-Archive -LiteralPath $zip -DestinationPath $work
    $package = Join-Path $work "Vitrail-$version"
    if ((Read-Version (Join-Path $package 'mod\core.js')) -ne $version) { throw 'Package version does not match the release.' }

    $targets = @('mod', 'install.ps1', 'uninstall.ps1', 'update.ps1', 'vitrail-roots.ps1') | ForEach-Object { Join-Path $InstallDir $_ }
    # Vivaldi for you alone is updated here; Vivaldi for all users needs administrator rights (asked below)
    $own = @(); $shared = @()
    foreach ($found in @(Find-VivaldiRoots @($AppRoot | Where-Object { $_ }) $InstallDir)) {
        $isShared = -not (Test-RootWritable $found.Path)
        foreach ($place in @($env:ProgramFiles, ${env:ProgramFiles(x86)}, $env:ProgramW6432) | Where-Object { $_ }) {
            if ($found.Path.StartsWith($place.TrimEnd('\') + '\', [StringComparison]::OrdinalIgnoreCase)) { $isShared = $true }
        }
        if ($isShared) { $shared += $found.Path } else { $own += $found.Path }
    }
    $interfaces = @($own | ForEach-Object { Get-VivaldiVersions $_ } | ForEach-Object { Join-Path $_.FullName 'resources\vivaldi' })
    if (-not $interfaces -and -not $shared) { throw 'No Vivaldi installation found.' }
    foreach ($ui in $interfaces) {
        $targets += @('vivaldikit', 'window.html', 'window.html.vk-orig', 'main.html', 'main.html.vk-orig') |
            ForEach-Object { Join-Path $ui $_ }
    }
    $targets = @($targets | ForEach-Object { [IO.Path]::GetFullPath($_) })
    $backup = @{}
    foreach ($target in $targets) {
        if (Test-Path -LiteralPath $target) {
            $copy = Join-Path $work ('backup-' + $backup.Count)
            Copy-Item -LiteralPath $target -Destination $copy -Recurse -Force
            $backup[$target] = $copy
        }
    }

    try {
        & (Join-Path $package 'scripts\install.ps1') -AppRoot $own -InstallDir $InstallDir -NoTask -Quiet
        if ((Read-Version (Join-Path $InstallDir 'mod\core.js')) -ne $version) { throw 'Install did not update Vitrail.' }
        foreach ($ui in $interfaces) {
            $window = [IO.File]::ReadAllText((Join-Path $ui 'window.html'))
            $main = [IO.File]::ReadAllText((Join-Path $ui 'main.html'))
            if (-not $window.Contains('vivaldikit/updates.js') -or -not $main.Contains('vivaldikit/main.js') -or
                (Read-Version (Join-Path $ui 'vivaldikit\core.js')) -ne $version) { throw 'Vivaldi could not load the updated files.' }
        }
    } catch {
        $installError = $_
        foreach ($target in $targets) {
            try {
                if (Test-Path -LiteralPath $target) { Remove-Item -LiteralPath $target -Recurse -Force }
                if ($backup.ContainsKey($target)) { Copy-Item -LiteralPath $backup[$target] -Destination $target -Recurse -Force }
            } catch { $recover = $true; Write-Warning "Could not restore $target. Backup: $work" }
        }
        throw $installError
    }
    if ($shared -and $Interactive) {
        $code = Invoke-Elevated (Join-Path $InstallDir 'install.ps1') (@('-MachineSetup', '-InstallDir', $InstallDir) + $shared)
        if ($code -ne 0) { throw "Vivaldi for all users could not be updated (administrator step, code $code)." }
    }
    Show-Result "Vitrail $version was installed. Restart Vivaldi to use it." "Vitrail $version wurde installiert. Starte Vivaldi neu, um das Update zu nutzen."
} catch {
    if ($Automatic) { return }
    if (-not $Interactive) { throw }
    Show-Result "Vitrail could not update.`n$($_.Exception.Message)" "Vitrail konnte nicht aktualisiert werden.`n$($_.Exception.Message)"
    if ($recover) { Show-Result "Backup kept at $work" "Sicherung unter $work" }
} finally {
    if ($work -and -not $recover -and (Test-Path -LiteralPath $work)) { Remove-Item -LiteralPath $work -Recurse -Force }
    if ($locked) { $mutex.ReleaseMutex() }
    $mutex.Dispose()
}
