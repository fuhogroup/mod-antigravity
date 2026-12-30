# AgArmor - Safe Sandbox Upgrader (Windows)
param(
  [string]$Target = '',
  [switch]$ApplyNow
)

$ErrorActionPreference = 'Stop'
try { [Console]::OutputEncoding = New-Object System.Text.UTF8Encoding($false) } catch {}
chcp 65001 > $null 2>&1

$ScriptDir = if ($PSScriptRoot) { $PSScriptRoot } else { Split-Path -Parent $MyInvocation.MyCommand.Path }
$Kit = (Resolve-Path (Join-Path $ScriptDir '..\..')).Path
$Cli = Join-Path $Kit 'bin\agarmor.mjs'

function Pause-IfInteractive($msg = 'Nhấn Enter để thoát') {
  try {
    if ([Console]::IsInputRedirected) { return }
    Read-Host $msg | Out-Null
  } catch {}
}

Write-Host '==============================================' -ForegroundColor Cyan
Write-Host '  AgArmor - Nâng cấp An toàn (Sandbox)' -ForegroundColor Cyan
Write-Host '==============================================' -ForegroundColor Cyan
Write-Host ''

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  Write-Host '[X] Không tìm thấy Node.js v20+.' -ForegroundColor Red
  Pause-IfInteractive
  exit 1
}

if (-not $Target) {
  if ([Console]::IsInputRedirected) {
    Write-Host '[X] Thiếu tham số -Target.' -ForegroundColor Red
    exit 1
  }
  Write-Host 'Nhập hoặc kéo-thả đường dẫn tới AntigravitySetup.exe, .zip hoặc thư mục đã giải nén:' -ForegroundColor Yellow
  $Target = (Read-Host 'Đường dẫn mục tiêu').Trim().Trim('"')
}

if (-not $Target -or -not (Test-Path $Target)) {
  Write-Host ('[X] Không tìm thấy mục tiêu: ' + $Target) -ForegroundColor Red
  Pause-IfInteractive
  exit 1
}

Write-Host ('[*] Đang thử nghiệm trong sandbox cô lập (KHÔNG chạm tới Antigravity đang cài): ' + $Target) -ForegroundColor Cyan
& node $Cli sandbox --target="$Target"
$code = $LASTEXITCODE

if ($code -ne 0) {
  Write-Host ''
  Write-Host '[!] Kiểm tra sandbox thất bại. Bản cài Antigravity hiện tại của bạn KHÔNG bị thay đổi.' -ForegroundColor Yellow
  Write-Host '    Báo cáo chẩn đoán đã lưu tại: logs\upgrade-breakage-report.json' -ForegroundColor Yellow
  Pause-IfInteractive
  exit 1
}

Write-Host ''
$doApply = $ApplyNow
if (-not $doApply -and -not [Console]::IsInputRedirected) {
  $ans = Read-Host 'Kiểm tra sandbox ĐẠT. Nâng cấp bản Antigravity hiện tại ngay bây giờ? [y/N]'
  $doApply = ($ans -match '^[Yy]')
}

if ($doApply) {
  Write-Host '[*] Đang áp dụng bản nâng cấp đã kiểm chứng vào bản cài hiện tại...' -ForegroundColor Cyan
  & node $Cli sandbox --target="$Target" --apply
  if ($LASTEXITCODE -eq 0) {
    Write-Host '[OK] Bản cài hiện tại đã được nâng cấp và vá lại thành công.' -ForegroundColor Green
  } else {
    Write-Host '[X] Quá trình nâng cấp gặp lỗi. Vui lòng kiểm tra logs.' -ForegroundColor Red
    Pause-IfInteractive
    exit 1
  }
} else {
  Write-Host '[*] Đã bỏ qua việc áp dụng vào bản cài hiện tại. Hồ sơ đã xác minh được lưu tại profiles\hosts\.' -ForegroundColor DarkGray
}

Pause-IfInteractive
