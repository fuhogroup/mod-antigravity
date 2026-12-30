# AgArmor - Full Uninstall (Windows)
$ErrorActionPreference = 'Stop'
try { [Console]::OutputEncoding = New-Object System.Text.UTF8Encoding($false) } catch {}
chcp 65001 > $null 2>&1

$ScriptDir = if ($PSScriptRoot) { $PSScriptRoot } else { Split-Path -Parent $MyInvocation.MyCommand.Path }
$Kit = (Resolve-Path (Join-Path $ScriptDir '..\..')).Path
$Cli = Join-Path $Kit 'bin\agarmor.mjs'

Write-Host '==============================================' -ForegroundColor Yellow
Write-Host '  AgArmor - Gỡ cài đặt' -ForegroundColor Yellow
Write-Host '==============================================' -ForegroundColor Yellow
Write-Host ''

function Pause-IfInteractive($msg = 'Nhấn Enter để thoát') {
  try { if ([Console]::IsInputRedirected) { return }; Read-Host $msg | Out-Null } catch {}
}
function Confirm-OrProceed($msg) {
  try {
    if ([Console]::IsInputRedirected) { Write-Host $msg -ForegroundColor DarkGray; return $true }
    return ((Read-Host $msg) -match '^[Yy]')
  } catch { return $true }
}

if (-not (Test-Path $Cli)) { Write-Host '[X] Thiếu tệp bin\agarmor.mjs' -ForegroundColor Red; Pause-IfInteractive; exit 1 }
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { Write-Host '[X] Không tìm thấy Node.js' -ForegroundColor Red; Pause-IfInteractive; exit 1 }

if (-not (Confirm-OrProceed 'Khôi phục tệp gốc exe / asar / rules / hooks / updater / settings và dừng proxy? [y/N]')) {
  Write-Host 'Đã hủy.'
  exit 0
}

Write-Host ''
Write-Host '[*] Đang dừng các tiến trình Antigravity...' -ForegroundColor Cyan
Get-Process -Name 'Antigravity', 'language_server' -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 3

Write-Host '[*] Đang hoàn tác tất cả các lớp...' -ForegroundColor Cyan
& node $Cli uninstall --apply
$code = $LASTEXITCODE

try {
  $startup = Join-Path $env:APPDATA 'Microsoft\Windows\Start Menu\Programs\Startup'
  $legacyName = (-join ([int[]]@(0x65E0,0x9650,0x004E,0x4EE3,0x002D,0x53CD,0x91CD,0x529B,0x002D,0x4EE3,0x7406) | ForEach-Object { [char]$_ })) + '.lnk'
  foreach ($name in @('AgArmor-Proxy.lnk', $legacyName)) {
    $lnk = Join-Path $startup $name
    if (Test-Path $lnk) { Remove-Item $lnk -Force; Write-Host ('[*] Đã xóa lối tắt Startup: ' + $name) -ForegroundColor Cyan }
  }
} catch {}

Write-Host ''
Write-Host '[*] Đang khởi động lại Antigravity...' -ForegroundColor Cyan
& node $Cli app start | Out-Null

Write-Host ''
if ($code -eq 0) { Write-Host '[OK] Đã gỡ cài đặt. Máy chủ đã được khôi phục về trạng thái gốc.' -ForegroundColor Green }
else { Write-Host '[!] Một số lớp không thể khôi phục (xem chi tiết ở trên).' -ForegroundColor Yellow }
Write-Host ''
Pause-IfInteractive
