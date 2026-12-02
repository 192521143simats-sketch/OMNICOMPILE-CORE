param([Parameter(Mandatory=$true)][string]$TransportUrl)
$ErrorActionPreference='Stop'
if (([uri]$TransportUrl).DnsSafeHost -notlike '*.ts.net') { return }
$service=Get-Service -Name Tailscale -ErrorAction SilentlyContinue
if (!$service) { throw 'The configured public transport requires the Tailscale Windows service. Open or repair the existing Tailscale installation before starting public access.' }
$configuration=Get-CimInstance Win32_Service -Filter "Name='Tailscale'"
$command=[string]$configuration.PathName
$binary=if ($command -match '^"([^"]+)"') { $Matches[1] } elseif ($command -match '^(.+?\.exe)(?:\s|$)') { $Matches[1] } else { '' }
if (!$binary -or !(Test-Path -LiteralPath $binary -PathType Leaf)) {
    throw "Tailscale service executable is missing: $binary. Correct the Windows service executable path in Administrator PowerShell; do not reinstall or reset the application database."
}
if ($service.Status -ne 'Running') {
    Write-Host 'Starting the existing Tailscale Windows service...'
    try { Start-Service -Name Tailscale -ErrorAction Stop }
    catch { throw 'Windows could not start Tailscale. In Administrator PowerShell run Start-Service Tailscale; if that fails, inspect its service executable path. Local application data is preserved.' }
    $deadline=[DateTime]::UtcNow.AddSeconds(20)
    do {
        $service=Get-Service -Name Tailscale
        if ($service.Status -eq 'Running') { break }
        Start-Sleep -Milliseconds 250
    } while ([DateTime]::UtcNow -lt $deadline)
    if ($service.Status -ne 'Running') { throw 'Tailscale did not reach Running within 20 seconds. Inspect the Windows service before retrying public startup.' }
}
