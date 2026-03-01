<#
Builds the client, copies the built files into server/public,
installs server production dependencies, and creates a zip
package `find-movie-image-server.zip` containing the `server` folder.

Usage (run from repo root PowerShell):
  .\scripts\package_windows.ps1

Requirements: PowerShell, Node.js, npm
#>

$ErrorActionPreference = 'Stop'

Write-Host "Starting packaging process..."

$root = Resolve-Path .
$clientDir = Join-Path $root 'client'
$serverDir = Join-Path $root 'server'
$outZip = Join-Path $root 'find-movie-image-server.zip'

if (-Not (Test-Path $clientDir)) { Write-Error "client folder not found"; exit 1 }
if (-Not (Test-Path $serverDir)) { Write-Error "server folder not found"; exit 1 }

Push-Location $clientDir
Write-Host "Installing client dependencies..."
npm install
Write-Host "Building client (Vite)..."
npm run build
Pop-Location

# copy client build into server/public
$publicDir = Join-Path $serverDir 'public'
if (Test-Path $publicDir) { Remove-Item -Recurse -Force $publicDir }
New-Item -ItemType Directory -Path $publicDir | Out-Null
Write-Host "Copying client/dist to server/public..."
Copy-Item -Path (Join-Path $clientDir 'dist\*') -Destination $publicDir -Recurse

Push-Location $serverDir
Write-Host "Installing server production dependencies..."
npm ci --production
Pop-Location

# Create zip containing server folder contents
if (Test-Path $outZip) { Remove-Item -Force $outZip }
Write-Host "Creating zip package: $outZip"
Compress-Archive -Path (Join-Path $serverDir '*') -DestinationPath $outZip -Force

Write-Host "Packaging complete." -ForegroundColor Green
Write-Host "Output: $outZip"
Write-Host "
On the target machine: unzip the archive, set TMDB_API_KEY in server/.env, then:
  cd server
  npm start
"