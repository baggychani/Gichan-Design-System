param([switch]$NoBrowser)

$ErrorActionPreference = 'Stop'
$base = 'http://127.0.0.1:4174/'
$asset = 'gc-delete-button.js'
$expected = Join-Path $PSScriptRoot "dist\$asset"
$vite = Join-Path $PSScriptRoot 'node_modules\vite\bin\vite.js'

function Test-ShowroomAsset {
  try {
    $client = New-Object System.Net.WebClient
    $client.Proxy = $null
    $bytes = $client.DownloadData($base + $asset)
    $hash = [Security.Cryptography.SHA256]::Create()
    return [BitConverter]::ToString($hash.ComputeHash($bytes)).Replace('-', '') -eq (Get-FileHash -LiteralPath $expected -Algorithm SHA256).Hash
  } catch {
    return $false
  } finally {
    if ($client) { $client.Dispose() }
    if ($hash) { $hash.Dispose() }
  }
}

try {
  if (!(Test-Path -LiteralPath $expected) -or !(Test-Path -LiteralPath $vite)) {
    throw 'Run npm ci and npm run build in the project directory first.'
  }
  if (!(Test-ShowroomAsset)) {
    $node = (Get-Command node.exe).Source
    $argsList = @(('"' + $vite + '"'), 'preview', '--host', '127.0.0.1', '--port', '4174', '--strictPort')
    $server = Start-Process -FilePath $node -ArgumentList $argsList -WindowStyle Hidden -WorkingDirectory $PSScriptRoot -PassThru
    $ready = $false
    for ($i = 0; $i -lt 36; $i++) {
      Start-Sleep -Milliseconds 200
      if (Test-ShowroomAsset) { $ready = $true; break }
      if ($server.HasExited) { break }
    }
    if (!$ready) { throw 'Could not start the local showroom. Check port 4174.' }
  }
  if (!$NoBrowser) { Start-Process -FilePath $base }
} catch {
  if ($NoBrowser) { throw }
  (New-Object -ComObject WScript.Shell).Popup($_.Exception.Message, 0, 'Gichan Design System', 16) | Out-Null
  exit 1
}
