# Shared by install.ps1, uninstall.ps1 and update.ps1: finds Vivaldi, tests write access, hooks the files in.
# Plain ASCII on purpose: Windows PowerShell 5.1 reads a file without BOM in the ANSI code page.

$script:VkMark = "<!-- vivaldikit -->"
$script:VkUtf8 = New-Object Text.UTF8Encoding $false

# The folder lists (roots.json) are plain JSON arrays of paths. Windows PowerShell 5.1 would hand an array over from
# a pipeline as one single item, hence the explicit loop.
function Read-PathList([string]$file) {
    if (-not (Test-Path -LiteralPath $file)) { return @() }
    try { $value = ConvertFrom-Json (Get-Content -LiteralPath $file -Raw) } catch { return @() }
    $list = @()
    foreach ($item in $value) { if ($item) { $list += [string]$item } }
    return $list
}

# One "Application" folder holds one sub folder per Vivaldi version; each has resources\vivaldi\window.html.
function Get-VivaldiVersions([string]$root) {
    Get-ChildItem -LiteralPath $root -Directory -ErrorAction SilentlyContinue |
        Where-Object { Test-Path -LiteralPath (Join-Path $_.FullName 'resources\vivaldi\window.html') }
}

function Test-VivaldiRoot([string]$root) {
    (Test-Path -LiteralPath $root -PathType Container) -and @(Get-VivaldiVersions $root).Count -gt 0
}

# Turns whatever the user or the registry gave us (vivaldi.exe, the install folder, a version folder,
# a folder dropped on install.cmd) into the "Application" folder, or $null.
function Resolve-VivaldiRoot([string]$path) {
    if (-not $path) { return $null }
    try { $full = [IO.Path]::GetFullPath($path.Trim().Trim('"')) } catch { return $null }
    if (Test-Path -LiteralPath $full -PathType Leaf) { $full = Split-Path $full -Parent }
    $candidates = @($full, (Join-Path $full 'Application'))
    $up = $full
    for ($i = 0; $i -lt 4 -and $up; $i++) {
        if (Test-Path -LiteralPath (Join-Path $up 'resources\vivaldi\window.html')) { $candidates += Split-Path $up -Parent; break }
        $up = Split-Path $up -Parent
    }
    foreach ($candidate in $candidates) {
        if ($candidate -and (Test-VivaldiRoot $candidate)) { return $candidate.TrimEnd('\') }
    }
    return $null
}

# First path in a registry value such as '"C:\...\vivaldi.exe",0' or 'C:\...\setup.exe --uninstall'.
function Get-PathFromValue([string]$value) {
    if (-not $value) { return $null }
    $value = $value.Trim()
    if ($value.StartsWith('"')) { $end = $value.IndexOf('"', 1); if ($end -gt 1) { return $value.Substring(1, $end - 1) } }
    $match = [regex]::Match($value, '^.+?\.exe', 'IgnoreCase')
    if ($match.Success) { return $match.Value }
    return $value
}

# Where is Vivaldi? Every source is asked, duplicates are merged. Returns objects with Path and Source.
function Find-VivaldiRoots([string[]]$Hint, [string]$InstallDir, [bool]$OnlyHint = $false) {
    $found = [ordered]@{}
    $add = {
        param($path, $source)
        $root = Resolve-VivaldiRoot $path
        if ($root -and -not $found.Contains($root.ToLowerInvariant())) {
            $found[$root.ToLowerInvariant()] = [pscustomobject]@{ Path = $root; Source = $source }
        }
    }
    foreach ($path in $Hint) { & $add $path 'given' }
    if ($InstallDir) {
        $saved = Join-Path $InstallDir 'roots.json'
        if (Test-Path -LiteralPath $saved) {
            foreach ($path in (Read-PathList $saved)) { & $add $path 'earlier install' }
        }
    }
    if ($OnlyHint) { return @($found.Values) }   # given and remembered folders only, no search of the system
    # the registry: uninstall entries, "App Paths" and the browser list of Windows
    $hives = 'HKCU:', 'HKLM:'
    foreach ($hive in $hives) {
        foreach ($base in "$hive\Software\Microsoft\Windows\CurrentVersion\Uninstall", "$hive\Software\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall") {
            foreach ($key in @(Get-ChildItem -LiteralPath $base -ErrorAction SilentlyContinue | Where-Object { $_.PSChildName -like 'Vivaldi*' })) {
                $props = Get-ItemProperty -LiteralPath $key.PSPath -ErrorAction SilentlyContinue
                foreach ($name in 'InstallLocation', 'DisplayIcon', 'UninstallString') { & $add (Get-PathFromValue $props.$name) 'registry' }
            }
        }
        $appPath = Get-ItemProperty -LiteralPath "$hive\Software\Microsoft\Windows\CurrentVersion\App Paths\vivaldi.exe" -ErrorAction SilentlyContinue
        if ($appPath) { & $add (Get-PathFromValue $appPath.'(default)') 'registry' }
        foreach ($key in @(Get-ChildItem -LiteralPath "$hive\SOFTWARE\Clients\StartMenuInternet" -ErrorAction SilentlyContinue | Where-Object { $_.PSChildName -like 'Vivaldi*' })) {
            $command = Get-ItemProperty -LiteralPath (Join-Path $key.PSPath 'shell\open\command') -ErrorAction SilentlyContinue
            if ($command) { & $add (Get-PathFromValue $command.'(default)') 'registry' }
        }
    }
    # the usual places, for you alone and for all users
    $places = @($env:LOCALAPPDATA, $env:ProgramFiles, ${env:ProgramFiles(x86)}, $env:ProgramW6432) | Where-Object { $_ }
    foreach ($place in $places) {
        foreach ($name in 'Vivaldi', 'Vivaldi Snapshot') { & $add (Join-Path $place "$name\Application") 'usual folder' }
    }
    # a running Vivaldi shows where it really is, also a portable one
    foreach ($process in @(Get-Process -Name vivaldi, vivaldi_snapshot -ErrorAction SilentlyContinue)) {
        try { & $add $process.Path 'running Vivaldi' } catch {}
    }
    return @($found.Values)
}

# Can this account change the files Vitrail needs to change? (Vivaldi for all users lives under Program Files.)
function Test-RootWritable([string]$root) {
    foreach ($version in @(Get-VivaldiVersions $root)) {
        $probe = Join-Path $version.FullName "resources\vivaldi\.vitrail-write-test-$PID"
        try { [IO.File]::WriteAllText($probe, 'x'); Remove-Item -LiteralPath $probe -Force }
        catch { return $false }
    }
    return $true
}


# For the all-users setup (runs as SYSTEM): a folder is only trusted when neither it, nor any parent, nor the files
# that get written are reparse points (links), and nobody but SYSTEM, administrators and the installer can write there.
function Test-PathTrusted([string]$path) {
    $safeOwners = @('S-1-5-18', 'S-1-5-32-544', 'S-1-5-80-956008885-3418522649-1831038044-1853292631-2271478464')
    $unsafeWriters = @('S-1-1-0', 'S-1-5-11', 'S-1-5-32-545')   # Everyone, Authenticated Users, Users
    # the folder itself: any write. Its parents: only what could swap the folder out (delete, rename, change rights).
    $writeRights = [Security.AccessControl.FileSystemRights]'WriteData, AppendData, Delete, DeleteSubdirectoriesAndFiles, ChangePermissions, TakeOwnership'
    $swapRights = [Security.AccessControl.FileSystemRights]'Delete, DeleteSubdirectoriesAndFiles, ChangePermissions, TakeOwnership'
    $item = $path
    $isTarget = $true
    while ($item) {
        if (Test-Path -LiteralPath $item) {
            $info = Get-Item -LiteralPath $item -Force
            if ($info.Attributes -band [IO.FileAttributes]::ReparsePoint) { return $false }
            $acl = Get-Acl -LiteralPath $item
            $owner = $acl.GetOwner([Security.Principal.SecurityIdentifier]).Value
            if ($safeOwners -notcontains $owner) { return $false }
            foreach ($rule in $acl.Access) {
                if ($rule.AccessControlType -ne 'Allow') { continue }
                if ($rule.PropagationFlags -band [Security.AccessControl.PropagationFlags]::InheritOnly) { continue }   # applies only to what is inside, which carries its own entry
                try { $sid = $rule.IdentityReference.Translate([Security.Principal.SecurityIdentifier]).Value } catch { continue }
                $rights = if ($isTarget) { $writeRights } else { $swapRights }
                if (($unsafeWriters -contains $sid) -and ($rule.FileSystemRights -band $rights)) { return $false }
            }
        }
        $isTarget = $false
        $parent = Split-Path -Parent $item
        if ($parent -eq $item) { break }
        $item = $parent
    }
    return $true
}

function Test-RootTrusted([string]$root) {
    if (-not (Test-PathTrusted $root)) { return $false }
    foreach ($version in Get-VivaldiVersions $root) {
        $ui = Join-Path $version.FullName 'resources\vivaldi'
        foreach ($target in @($ui, "$ui\window.html", "$ui\main.html", "$ui\window.html.vk-orig", "$ui\main.html.vk-orig", "$ui\vivaldikit")) {
            if ((Test-Path -LiteralPath $target) -and ((Get-Item -LiteralPath $target -Force).Attributes -band [IO.FileAttributes]::ReparsePoint)) { return $false }
        }
        if (-not (Test-PathTrusted $ui)) { return $false }
    }
    return $true
}

function Test-Administrator {
    ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
}

# Puts $tags in front of $anchor. An already hooked file is rebuilt from its backup, so new tags arrive too.
function Add-Hook($file, $anchor, $tags, $version, $quiet) {
    $html = [IO.File]::ReadAllText($file)
    if ($html.Contains($script:VkMark)) {
        if (-not (Test-Path -LiteralPath "$file.vk-orig")) { return }
        $html = [IO.File]::ReadAllText("$file.vk-orig")
    } else {
        Copy-Item -LiteralPath $file -Destination "$file.vk-orig" -Force
    }
    if (-not $html.Contains($anchor)) { Write-Warning "${version}: $file has no '$anchor', skipped"; return }
    $block = (@($script:VkMark) + $tags) -join "`n"
    [IO.File]::WriteAllText($file, $html.Replace($anchor, "$block`n$anchor"), $script:VkUtf8)
    if (-not $quiet) { Write-Host "${version}: hooked $(Split-Path $file -Leaf)" }
}

# Copies the mod into every version of one Vivaldi and hooks window.html and main.html. Returns the number of versions.
function Install-IntoRoot([string]$root, [string]$mod, [string]$choice, [bool]$autoUpdate, [bool]$quiet) {
    $done = 0
    foreach ($version in @(Get-VivaldiVersions $root)) {
        $ui = Join-Path $version.FullName 'resources\vivaldi'
        New-Item -ItemType Directory -Force "$ui\vivaldikit" | Out-Null
        Copy-Item "$mod\*" "$ui\vivaldikit" -Force
        [IO.File]::WriteAllText("$ui\vivaldikit\auto-update.json", ('{"enabled":' + $autoUpdate.ToString().ToLowerInvariant() + '}'))
        if ($choice -and (Test-Path -LiteralPath $choice)) { Copy-Item -LiteralPath $choice "$ui\vivaldikit\theme.json" -Force }
        else { [IO.File]::WriteAllText("$ui\vivaldikit\theme.json", '{"run":null}', $script:VkUtf8) }
        $tags = @('<link rel="stylesheet" href="vivaldikit/vivaldikit.css" />') +
            ("core", "lang", "tabs", "page", "start", "menu", "dropdown", "downloads", "glide", "updates", "settings", "theme" | ForEach-Object { "<script src=`"vivaldikit/$_.js`"></script>" })
        Add-Hook (Join-Path $ui 'window.html') '</body>' $tags $version.Name $quiet
        # main.html runs Vivaldi's own code; our hook has to be there before it.
        Add-Hook (Join-Path $ui 'main.html') '<script src="background-common-bundle.js">' @('<script src="vivaldikit/main.js"></script>') $version.Name $quiet
        $done++
    }
    return $done
}

# Undoes Install-IntoRoot for one Vivaldi.
function Uninstall-FromRoot([string]$root) {
    foreach ($version in @(Get-VivaldiVersions $root)) {
        $ui = Join-Path $version.FullName 'resources\vivaldi'
        foreach ($file in (Join-Path $ui 'window.html'), (Join-Path $ui 'main.html')) {
            if ((Test-Path -LiteralPath "$file.vk-orig") -and [IO.File]::ReadAllText($file).Contains($script:VkMark)) {
                Move-Item -LiteralPath "$file.vk-orig" -Destination $file -Force
                Write-Host "$($version.Name): $(Split-Path $file -Leaf) restored"
            }
        }
        if (Test-Path -LiteralPath "$ui\vivaldikit") { Remove-Item -LiteralPath "$ui\vivaldikit" -Recurse -Force }
    }
}

# Runs install.ps1 or uninstall.ps1 once more with administrator rights (one Windows prompt). Returns the exit code, -1 if declined.
function Invoke-Elevated([string]$script, [string[]]$arguments) {
    $list = @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', "`"$script`"") + ($arguments | ForEach-Object { "`"$_`"" })
    try {
        $process = Start-Process -FilePath "$env:SystemRoot\System32\WindowsPowerShell\v1.0\powershell.exe" -ArgumentList $list -Verb RunAs -WindowStyle Hidden -Wait -PassThru
        return $process.ExitCode
    } catch { return -1 }   # the Windows prompt was declined
}

# Folder for the files that the all-users task runs as SYSTEM. Only administrators may change it.
function Get-MachineDir { Join-Path $env:ProgramData 'Vitrail' }

function Protect-MachineDir([string]$dir) {
    New-Item -ItemType Directory -Force $dir | Out-Null
    $acl = New-Object Security.AccessControl.DirectorySecurity
    $acl.SetAccessRuleProtection($true, $false)
    $full = [Security.AccessControl.FileSystemRights]::FullControl
    $inherit = [Security.AccessControl.InheritanceFlags]'ContainerInherit,ObjectInherit'
    $none = [Security.AccessControl.PropagationFlags]::None
    $allow = [Security.AccessControl.AccessControlType]::Allow
    foreach ($sid in 'S-1-5-18', 'S-1-5-32-544') {   # SYSTEM, Administrators
        $acl.AddAccessRule((New-Object Security.AccessControl.FileSystemAccessRule((New-Object Security.Principal.SecurityIdentifier $sid), $full, $inherit, $none, $allow)))
    }
    $read = [Security.AccessControl.FileSystemRights]'ReadAndExecute'
    $acl.AddAccessRule((New-Object Security.AccessControl.FileSystemAccessRule((New-Object Security.Principal.SecurityIdentifier 'S-1-5-32-545'), $read, $inherit, $none, $allow)))   # Users
    Set-Acl -LiteralPath $dir -AclObject $acl
}
