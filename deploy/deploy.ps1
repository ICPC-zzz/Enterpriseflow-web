# One-click deploy script from Windows PowerShell to your Linux server.
# Password is NEVER stored in this file; OpenSSH will prompt you interactively (or use your SSH key).
# Usage:
#   powershell -ExecutionPolicy Bypass -File .\deploy\deploy.ps1 -ServerIp 8.137.193.173

param(
    [Parameter(Mandatory = $true)]
    [string]$ServerIp,
    [string]$User = "root",
    [switch]$InitServer
)

$ErrorActionPreference = "Stop"
$RepoRoot = Split-Path -Parent $PSScriptRoot
$Files = @(
    "index.html",
    "styles.css",
    "app.js",
    "demo-player.js",
    "logo-ef-key.svg",
    "logo-ef-key-dark.svg"
)

if ($InitServer) {
    Write-Host "==> Uploading Nginx config & setup script to ${User}@${ServerIp}..." -ForegroundColor Cyan
    scp "$PSScriptRoot\nginx-enterpriseflow.conf" "$PSScriptRoot\server-setup.sh" "${User}@${ServerIp}:/tmp/"
    Write-Host "==> Running server-setup.sh on ${ServerIp}..." -ForegroundColor Cyan
    ssh "${User}@${ServerIp}" "sed -i 's/\r$//' /tmp/server-setup.sh /tmp/nginx-enterpriseflow.conf && bash /tmp/server-setup.sh"
}

Write-Host "==> Ensuring /var/www/enterpriseflow-web exists..." -ForegroundColor Cyan
ssh "${User}@${ServerIp}" "mkdir -p /var/www/enterpriseflow-web"

Write-Host "==> Uploading static website files..." -ForegroundColor Cyan
$LocalPaths = $Files | ForEach-Object { Join-Path $RepoRoot $_ }
scp @LocalPaths "${User}@${ServerIp}:/var/www/enterpriseflow-web/"

Write-Host ""
Write-Host "[OK] Deployed! Visit http://${ServerIp}/" -ForegroundColor Green
