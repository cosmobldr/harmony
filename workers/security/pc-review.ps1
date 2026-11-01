# Read-only inventory of a limited set of Windows Security and registry sources.
# Never executes registry contents, starts a scan, changes settings, or removes anything.
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [System.Text.UTF8Encoding]::new($false)
$sections = @{}
function Read-Section($name, $read) {
    try { $sections[$name] = @{ ok = $true; items = @(& $read) } }
    catch { $sections[$name] = @{ ok = $false; items = @() } }
}
Read-Section 'protection' {
    $s = Get-MpComputerStatus -ErrorAction Stop
    if ($null -eq $s -or $null -eq $s.AntivirusEnabled -or $null -eq $s.RealTimeProtectionEnabled) { throw 'Status unavailable' }
    [pscustomobject]@{ antivirus = [bool]$s.AntivirusEnabled; realtime = [bool]$s.RealTimeProtectionEnabled; quickScan = if ($s.QuickScanEndTime) { $s.QuickScanEndTime.ToUniversalTime().ToString('o') } else { $null } }
}
Read-Section 'detections' {
    Get-MpThreatDetection -ErrorAction Stop | Select-Object -First 501 | ForEach-Object {
        [pscustomobject]@{ id = [string]$_.ThreatID; actionSucceeded = if ($null -eq $_.ActionSuccess) { $null } else { [bool]$_.ActionSuccess }; time = if ($_.InitialDetectionTime) { $_.InitialDetectionTime.ToUniversalTime().ToString('o') } else { $null } }
    }
}
Read-Section 'startup' {
    foreach ($path in @('HKCU:\Software\Microsoft\Windows\CurrentVersion\Run','HKLM:\Software\Microsoft\Windows\CurrentVersion\Run','HKLM:\Software\WOW6432Node\Microsoft\Windows\CurrentVersion\Run')) {
        if (Test-Path -LiteralPath $path) {
            $key = Get-Item -LiteralPath $path -ErrorAction Stop
            foreach ($name in $key.GetValueNames()) {
                # The value is hashed for change detection; command lines may contain private data.
                $value = [string]$key.GetValue($name, '', [Microsoft.Win32.RegistryValueOptions]::DoNotExpandEnvironmentNames)
                $hash = [System.Security.Cryptography.SHA256]::Create()
                try { $digest = ([BitConverter]::ToString($hash.ComputeHash([Text.Encoding]::UTF8.GetBytes($value)))).Replace('-','').ToLowerInvariant() } finally { $hash.Dispose() }
                [pscustomobject]@{ location = $path; name = $name; fingerprint = $digest }
            }
        }
    }
}
Read-Section 'applications' {
    foreach ($path in @('HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall','HKLM:\Software\Microsoft\Windows\CurrentVersion\Uninstall','HKLM:\Software\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall')) {
        if (Test-Path -LiteralPath $path) {
            foreach ($key in @(Get-ChildItem -LiteralPath $path -ErrorAction Stop)) {
                $name = [string]$key.GetValue('DisplayName')
                if ($name) { [pscustomobject]@{ location = $path; key = $key.PSChildName; name = $name; publisher = [string]$key.GetValue('Publisher'); version = [string]$key.GetValue('DisplayVersion') } }
            }
        }
    }
}
@{ version = 1; sections = $sections } | ConvertTo-Json -Depth 6 -Compress
