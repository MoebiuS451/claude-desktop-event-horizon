# Renders the black hole (dark and light), lays mockup.html over it for each palette
# and each glass, then tiles them into docs/mockup-palettes.png and docs/mockup-glass.png.
# .\mockups.ps1   (software WebGL in headless Edge; a few minutes)
$root = Split-Path $PSScriptRoot
$edge = "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
$shots = Join-Path $PSScriptRoot 'shots'
$prof = Join-Path $PSScriptRoot '.edge-profile'
New-Item -ItemType Directory -Force $shots | Out-Null
$W = 1280; $H = 720
function Save-Shot([string] $page, [string] $query, [string] $name) {
  $url = "file:///$(((Join-Path $PSScriptRoot $page) -replace '\\', '/'))?$query"
  & $edge --headless=new --use-angle=swiftshader --enable-unsafe-swiftshader --virtual-time-budget=60000 `
    --allow-file-access-from-files --user-data-dir="$prof" --hide-scrollbars --window-size="$W,$H" `
    --screenshot="$shots\$name.png" $url 2>&1 | Out-Null
}
# The scene behind the mock, with the mod's defaults: equatorial view, small (0.5), clear of the mock's column (composer, as in the app),
# physical Doppler, normal brightness, gauge on at 35 % (green); +16 = light (the negative)
$scene = "w=$W&h=$H&seq=1&ph=0.5&fill=0.35&doppler=1&exposure=0.85&scale=0.5&composer=0.205,0.1,0.58,0.167"
Save-Shot 'eh-preview.html' "$scene&flags=7" 'bg-dark'
Save-Shot 'eh-preview.html' "$scene&flags=23" 'bg-light'
$pals = 'accretion', 'horizon', 'blueshift', 'ember'
$tiles = @{ palettes = @(); glass = @() }
foreach ($m in 'dark', 'light') {
  foreach ($p in $pals) { Save-Shot 'mockup.html' "bg=shots/bg-$m.png&mode=$m&pal=$p&veil=0.45" "mk-$m-$p"; $tiles.palettes += "mk-$m-$p" }
}
foreach ($m in 'dark', 'light') {
  foreach ($v in @(@('transparent', 0.3), @('clear', 0.45), @('normal', 0.62), @('frosted', 0.78))) {
    Save-Shot 'mockup.html' "bg=shots/bg-$m.png&mode=$m&pal=accretion&veil=$($v[1])&tag=Glass: $($v[0]) ($($v[1])) · $m" "gl-$m-$($v[0])"
    $tiles.glass += "gl-$m-$($v[0])"
  }
}
python -I (Join-Path $PSScriptRoot 'tile.py') $shots (Join-Path $root 'docs\mockup-palettes.png') 4 @($tiles.palettes)
python -I (Join-Path $PSScriptRoot 'tile.py') $shots (Join-Path $root 'docs\mockup-glass.png') 4 @($tiles.glass)
Get-Item (Join-Path $root 'docs\mockup-*.png') | Select-Object Name, Length
