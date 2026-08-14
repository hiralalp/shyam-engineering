$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$stage = Join-Path $root '_deploy-stage'
$zip = Join-Path $root 'shree-shyam-engineering-website.zip'
if (Test-Path $stage) { Remove-Item $stage -Recurse -Force }
if (Test-Path $zip) { Remove-Item $zip -Force }
New-Item -ItemType Directory -Path $stage | Out-Null

# Pages to ship (skip dev fixtures)
$pages = Get-ChildItem -Path $root -Filter '*.html' -File | Where-Object { $_.Name -notin @('.html', 'test.html') }

# Scan pages + site css/js for referenced local assets
$scanFiles = @($pages.FullName) + @((Join-Path $root 'css\style.css'), (Join-Path $root 'css\bootstrap.min.css'), (Join-Path $root 'js\main.js'))
$refs = New-Object System.Collections.Generic.HashSet[string]
$pattern = '(?:\.\./|\./)?((?:img|lib|css|js)/[A-Za-z0-9_\-./ %]+?\.(?:png|jpg|jpeg|webp|avif|svg|gif|ico|mp4|webm|css|js|woff|woff2|ttf|eot))'
foreach ($f in $scanFiles) {
    $text = [IO.File]::ReadAllText($f, [Text.Encoding]::UTF8)
    foreach ($m in [regex]::Matches($text, $pattern)) {
        [void]$refs.Add(($m.Groups[1].Value -replace '%20', ' '))
    }
    if ($text.Contains('catelauge.pdf')) { [void]$refs.Add('catelauge.pdf') }
}

# Lightbox css loads its images relatively; owl carousel may load its assets
Get-ChildItem -Path (Join-Path $root 'lib\lightbox\images') -File -ErrorAction SilentlyContinue | ForEach-Object { [void]$refs.Add("lib/lightbox/images/$($_.Name)") }
[void]$refs.Add('lib/owlcarousel/assets/owl.video.play.png')

$missing = @()
$copied = 0
foreach ($rel in $refs) {
    $srcPath = Join-Path $root ($rel -replace '/', '\')
    if (-not (Test-Path $srcPath)) { $missing += $rel; continue }
    $dest = Join-Path $stage ($rel -replace '/', '\')
    $destDir = Split-Path -Parent $dest
    if (-not (Test-Path $destDir)) { New-Item -ItemType Directory -Path $destDir -Force | Out-Null }
    Copy-Item $srcPath $dest
    $copied++
}
foreach ($p in $pages) { Copy-Item $p.FullName (Join-Path $stage $p.Name) }

# Python zipfile writes portable forward-slash entry names (PS5.1/.NET Framework do not)
python -c "import shutil, sys; shutil.make_archive(sys.argv[1][:-4], 'zip', sys.argv[2])" $zip $stage
if ($LASTEXITCODE -ne 0) { throw 'zip creation failed' }
$zipMB = [math]::Round((Get-Item $zip).Length / 1MB, 2)
$stageMB = [math]::Round((Get-ChildItem $stage -Recurse -File | Measure-Object Length -Sum).Sum / 1MB, 2)
Remove-Item $stage -Recurse -Force

Write-Output "Pages: $($pages.Count) | Assets copied: $copied | Staged: $stageMB MB | Zip: $zipMB MB"
if ($missing) { Write-Output "MISSING REFERENCES:"; $missing | ForEach-Object { Write-Output "  $_" } }
