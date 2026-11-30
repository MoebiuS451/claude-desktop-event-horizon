# Renders an eh-preview.html frame to PNG with headless Edge, or times it.
# .\eh-shoot.ps1 -Name hero -Query 'shot=0&t=12'            -> shots\hero.png (software WebGL, exact)
# .\eh-shoot.ps1 -Name bench -Query 'shot=0&bench=60' -Bench -> shots\bench.png shows the timing (real GPU)
param(
  [Parameter(Mandatory)] [string] $Name,
  [string] $Query = '',
  [int] $Width = 1280,
  [int] $Height = 720,
  [switch] $Bench
)
$edge = "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
$page = ((Join-Path $PSScriptRoot 'eh-preview.html') -replace '\\', '/')
$out = Join-Path $PSScriptRoot 'shots'
New-Item -ItemType Directory -Force $out | Out-Null
$url = "file:///$page`?w=$Width&h=$Height&$Query"
$prof = Join-Path $PSScriptRoot '.edge-profile'
if ($Bench) {
  # Real GPU (ANGLE on D3D11), no virtual time: the page times itself and prints the result
  # on screen; the screenshot carries it (Edge on Windows gives no stdout to read).
  & $edge --headless=new --use-angle=d3d11 --enable-gpu --ignore-gpu-blocklist --allow-file-access-from-files `
    --user-data-dir="$prof" --hide-scrollbars --window-size="$Width,$Height" `
    --screenshot="$out\$Name.png" $url 2>&1 | Out-Null
  Get-Item "$out\$Name.png" | Select-Object Name, Length
} else {
  & $edge --headless=new --use-angle=swiftshader --enable-unsafe-swiftshader --allow-file-access-from-files `
    --user-data-dir="$prof" --hide-scrollbars --window-size="$Width,$Height" --virtual-time-budget=60000 `
    --screenshot="$out\$Name.png" $url 2>&1 | Out-Null
  Get-Item "$out\$Name.png" | Select-Object Name, Length
}
