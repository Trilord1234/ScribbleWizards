# Scribble Wizards updater (Windows)
# Downloads the latest release from GitHub and copies it over the game files in this folder.
# The player's progress, spells and settings are kept by the browser, not in these files, so they stay.
$ErrorActionPreference = 'Stop'
$repo = 'Trilord1234/ScribbleWizards'
$game = Split-Path -Parent $PSScriptRoot
try { [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12 } catch {}
$headers = @{ 'User-Agent' = 'ScribbleWizards-updater'; 'Accept' = 'application/vnd.github+json' }
Write-Host ''
Write-Host '  Scribble Wizards - mise a jour' -ForegroundColor Yellow
Write-Host ''
try {
  $rel = Invoke-RestMethod -Uri "https://api.github.com/repos/$repo/releases/latest" -Headers $headers
} catch {
  Write-Host '  Impossible de joindre GitHub. Verifie ta connexion internet.' -ForegroundColor Red
  exit 1
}
$tag = [string]$rel.tag_name
$latest = $tag.TrimStart('v', 'V')
$current = ''
$vf = Join-Path $game 'version.txt'
if (Test-Path $vf) { $current = (Get-Content $vf -Raw).Trim() }
Write-Host "  Version installee : $current"
Write-Host "  Derniere version  : $latest"
if ($current -eq $latest) {
  Write-Host ''
  Write-Host '  Tu as deja la derniere version !' -ForegroundColor Green
  exit 0
}
$tmp = Join-Path ([IO.Path]::GetTempPath()) ('sw-update-' + [guid]::NewGuid())
New-Item -ItemType Directory -Path $tmp | Out-Null
try {
  Write-Host ''
  Write-Host '  Telechargement...'
  $zip = Join-Path $tmp 'game.zip'
  Invoke-WebRequest -Uri "https://github.com/$repo/archive/refs/tags/$tag.zip" -OutFile $zip -Headers $headers -UseBasicParsing
  Write-Host '  Installation...'
  Expand-Archive -Path $zip -DestinationPath $tmp -Force
  $src = Get-ChildItem -Path $tmp -Directory | Select-Object -First 1
  if (-not $src -or -not (Test-Path (Join-Path $src.FullName 'index.html'))) { throw 'archive inattendue' }
  Get-ChildItem -Path $src.FullName -Force | ForEach-Object { Copy-Item -Path $_.FullName -Destination $game -Recurse -Force }
  Write-Host ''
  Write-Host "  C'est fait ! Scribble Wizards $latest est installe." -ForegroundColor Green
  Write-Host '  Ta progression est gardee. Rouvre index.html pour jouer.'
} catch {
  Write-Host "  La mise a jour a echoue : $($_.Exception.Message)" -ForegroundColor Red
  Write-Host '  Tes fichiers n''ont pas ete abimes. Tu peux aussi telecharger le zip sur GitHub.'
  exit 1
} finally {
  Remove-Item -Path $tmp -Recurse -Force -ErrorAction SilentlyContinue
}
