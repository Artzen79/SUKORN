# Auto-start: Postgres (Docker) + Next dev server. Launched by the SessionStart
# hook in .claude/settings.json. Safe to run twice — exits if the dev server is
# already up.
$ErrorActionPreference = "SilentlyContinue"
Set-Location "C:\Users\Deep\moo-kratha-delivery"

# already running? bail out so we don't start a second server on port 3100
try {
  $r = Invoke-WebRequest -Uri "http://localhost:3100" -UseBasicParsing -TimeoutSec 2
  if ($r.StatusCode) { Write-Host "Dev server already running at http://localhost:3100"; Start-Sleep 3; exit }
} catch {}

# ensure Docker daemon
docker ps *> $null
if ($LASTEXITCODE -ne 0) {
  Write-Host "Starting Docker Desktop..."
  Start-Process "C:\Program Files\Docker\Docker\Docker Desktop.exe"
  for ($i = 0; $i -lt 60; $i++) {
    docker ps *> $null
    if ($LASTEXITCODE -eq 0) { break }
    Start-Sleep 5
  }
}

# ensure Postgres container
Write-Host "Starting Postgres..."
docker start moo-pg *> $null
for ($i = 0; $i -lt 15; $i++) {
  docker exec moo-pg pg_isready -U moo *> $null
  if ($LASTEXITCODE -eq 0) { break }
  Start-Sleep 2
}

Write-Host "Starting dev server -> http://localhost:3100"
npm run dev
