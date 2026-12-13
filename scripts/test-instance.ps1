# Starts or stops an isolated Vivaldi with its own profile and a debug port. Never touches the normal one.
param(
    [ValidateSet("start", "stop", "restart")] [string]$Action = "restart",
    [string]$Profile = "$env:TEMP\vk-test-profile",
    [int]$Port = 9333
)

function Stop-TestInstance {
    # only processes whose command line carries the test profile
    $mine = Get-CimInstance Win32_Process -Filter "Name='vivaldi.exe'" | Where-Object { $_.CommandLine -and $_.CommandLine.Contains($Profile) }
    if (-not $mine) { return }
    $mine | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
    Start-Sleep -Seconds 2
}

function Start-TestInstance {
    Start-Process "$env:LOCALAPPDATA\Vivaldi\Application\vivaldi.exe" -ArgumentList "--user-data-dir=`"$Profile`"", "--remote-debugging-port=$Port", "--no-first-run", "--no-default-browser-check", "--disable-background-timer-throttling", "--disable-renderer-backgrounding", "--disable-backgrounding-occluded-windows"
    foreach ($i in 1..30) {
        Start-Sleep -Milliseconds 500
        try {
            if ((Invoke-RestMethod "http://127.0.0.1:$Port/json/list") | Where-Object url -like "*window.html") { Start-Sleep -Seconds 3; "test instance up"; return }
        } catch {}
    }
    "test instance did not come up"
}

if ($Action -ne "start") { Stop-TestInstance }
if ($Action -ne "stop") { Start-TestInstance }
