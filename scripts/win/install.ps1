# AgArmor - Installer (Windows)
param(
  [switch]$ProxyOnlyFallback,
  [switch]$NonInteractive
)

$ErrorActionPreference = 'Stop'
try { [Console]::OutputEncoding = New-Object System.Text.UTF8Encoding($false) } catch {}
chcp 65001 > $null 2>&1

$ScriptDir = if ($PSScriptRoot) { $PSScriptRoot } else { Split-Path -Parent $MyInvocation.MyCommand.Path }
$Kit = (Resolve-Path (Join-Path $ScriptDir '..\..')).Path
$Cli = Join-Path $Kit 'bin\agarmor.mjs'

function Pause-IfInteractive($msg = 'Nhấn Enter để thoát') {
  try {
    if ($NonInteractive -or [Console]::IsInputRedirected) { return }
    Read-Host $msg | Out-Null
  } catch {}
}

function Fail($msg, $hint) {
  Write-Host ''
  Write-Host ('[X] ' + $msg) -ForegroundColor Red
  if ($hint) { Write-Host ('    ' + $hint) -ForegroundColor Yellow }
  Write-Host ''
  Pause-IfInteractive
  [Environment]::Exit(1)
}

Write-Host '==============================================' -ForegroundColor Green
Write-Host '  AgArmor - Trình cài đặt (Bản tiếng Việt)' -ForegroundColor Green
Write-Host '  Hệ thống Tương thích & Định tuyến Đa lớp' -ForegroundColor DarkGreen
Write-Host '==============================================' -ForegroundColor Green
Write-Host ''

# 1) Preflight: Node.js >= 20
$node = Get-Command node -ErrorAction SilentlyContinue
if (-not $node) {
  Write-Host '[!] Không tìm thấy Node.js (v20+) trong PATH.' -ForegroundColor Yellow
  $winget = Get-Command winget -ErrorAction SilentlyContinue
  if ($winget -and -not $NonInteractive -and -not [Console]::IsInputRedirected) {
    $ans = Read-Host '    Tự động cài đặt Node.js LTS qua winget? [Y/n]'
    if ($ans -eq '' -or $ans -match '^[Yy]') {
      & winget install -e --id OpenJS.NodeJS.LTS --accept-source-agreements --accept-package-agreements
      $env:Path = [Environment]::GetEnvironmentVariable('Path', 'Machine') + ';' + [Environment]::GetEnvironmentVariable('Path', 'User')
      $node = Get-Command node -ErrorAction SilentlyContinue
    }
  }
  if (-not $node) {
    Fail 'Yêu cầu Node.js v20+.' 'Hãy cài Node.js LTS từ https://nodejs.org/ rồi chạy lại Install.cmd.'
  }
}

$ver = & node -v
if ([int](($ver -replace '^v','') -split '\.')[0] -lt 20) {
  Fail ('Phiên bản Node.js quá cũ: ' + $ver) 'Hãy nâng cấp lên Node.js 20+ và chạy lại Install.cmd.'
}
if (-not (Test-Path $Cli)) {
  Fail ('Gói cài đặt bị thiếu tệp ' + $Cli) 'Hãy giải nén lại toàn bộ gói phát hành.'
}

# 2) Preflight: Host probe & auto-profile synthesis
$probe = & node $Cli host probe --json 2>$null | Out-String
if (-not $probe) { Fail 'Kiểm tra host thất bại.' 'Hãy đảm bảo Antigravity IDE đã được cài đặt và mở ít nhất một lần.' }
$info = $probe | ConvertFrom-Json
if (-not $info.version) { Fail 'Không tìm thấy thư mục cài đặt Antigravity.' 'Hãy cài Antigravity IDE, mở nó một lần rồi chạy lại Install.cmd.' }

Write-Host ('[*] Đã phát hiện Antigravity IDE ' + $info.version) -ForegroundColor Cyan
if ($info.synthesized) {
  Write-Host '[*] Phát hiện phiên bản host mới -> đang tổng hợp & lưu hồ sơ thích ứng...' -ForegroundColor Cyan
  & node $Cli autoprofile --apply | Out-Host
}

$shape = if ($info.binary -and $info.binary.shape) { $info.binary.shape } else { 'unknown' }
$cov = if ($info.binary -and $null -ne $info.binary.coverage) { [math]::Round(($info.binary.coverage * 100), 1) } else { 0 }
Write-Host ('[*] Độ phủ điểm neo nhị phân: ' + $cov + '% (dạng: ' + $shape + ')') -ForegroundColor Cyan

$installArgs = @('install', '--apply', '--force')
$proxyOnly = $false

if ($shape -eq 'foreign' -or $cov -lt 85) {
  Write-Host ''
  Write-Host ('[!] Độ phủ điểm neo dưới 85% (' + $cov + '%).') -ForegroundColor Yellow
  Write-Host '    Bạn có thể tiếp tục an toàn ở chế độ Proxy-Only (quy tắc, hooks, định tuyến ASAR, đóng băng cập nhật)' -ForegroundColor Yellow
  Write-Host '    mà không cần chỉnh sửa language_server.exe.' -ForegroundColor Yellow
  if ($ProxyOnlyFallback) {
    $proxyOnly = $true
  } elseif (-not $NonInteractive -and -not [Console]::IsInputRedirected) {
    $choice = Read-Host '    Chọn chế độ: [P] Proxy-Only an toàn (khuyên dùng) / [F] Ép vá nhị phân / [A] Hủy'
    if ($choice -match '^[Aa]') { Fail 'Đã hủy bởi người dùng.' 'Chạy Safe-Upgrade.cmd để tạo báo cáo chẩn đoán.' }
    if ($choice -notmatch '^[Ff]') { $proxyOnly = $true }
  } else {
    $proxyOnly = $true
  }
}

if ($proxyOnly) {
  Write-Host '[*] Đang dùng chế độ Proxy-Only (--proxy-only): bỏ qua lớp nhị phân.' -ForegroundColor Yellow
  $installArgs += '--proxy-only'
}

# 3) Stop running Antigravity processes
$running = @(Get-Process -Name 'Antigravity', 'language_server' -ErrorAction SilentlyContinue)
if ($running.Count -gt 0) {
  Write-Host ''
  Write-Host ('[*] Đang dừng ' + $running.Count + ' tiến trình Antigravity để vá exe/asar...') -ForegroundColor Cyan
  $running | Stop-Process -Force -ErrorAction SilentlyContinue
  Start-Sleep -Seconds 3
}

# 4) Install layers
Write-Host ''
Write-Host '[*] Đang cài đặt các lớp (baseline / rules / hooks / ide / binary / đóng băng cập nhật)...' -ForegroundColor Cyan
& node $Cli @installArgs
if ($LASTEXITCODE -ne 0) {
  Fail 'Một hoặc nhiều lớp cài đặt thất bại (xem chi tiết ở trên).' 'Đóng Antigravity rồi chạy lại Install.cmd.'
}

# 5) Start or restart local routing proxy (mandatory so updated frames/rules reload in memory)
& node $Cli divert restart
if ($LASTEXITCODE -ne 0) {
  Write-Host ''
  Write-Host '[!] Proxy cục bộ khởi động thất bại -> đang hoàn tác app.asar để giữ đăng nhập hoạt động.' -ForegroundColor Yellow
  & node $Cli rollback --layer=ide --apply | Out-Null
  Fail 'Proxy cục bộ khởi động thất bại; đã hoàn tác định tuyến ASAR.' 'Kiểm tra logs\divert.log và chạy lại Install.cmd.'
}

# 5.5) Register silent startup shortcut (zero console window)
try {
  $startup = Join-Path $env:APPDATA 'Microsoft\Windows\Start Menu\Programs\Startup'
  if (Test-Path $startup) {
    $legacyName = (-join ([int[]]@(0x65E0,0x9650,0x004E,0x4EE3,0x002D,0x53CD,0x91CD,0x529B,0x002D,0x4EE3,0x7406) | ForEach-Object { [char]$_ })) + '.lnk'
    $legacy = Join-Path $startup $legacyName
    if (Test-Path $legacy) { Remove-Item $legacy -Force -ErrorAction SilentlyContinue }
    $lnk = Join-Path $startup 'AgArmor-Proxy.lnk'
    $sh = New-Object -ComObject WScript.Shell
    $s = $sh.CreateShortcut($lnk)
    $s.TargetPath = 'wscript.exe'
    $s.Arguments = '//B //NoLogo "' + (Join-Path $ScriptDir 'start-proxy-hidden.vbs') + '"'
    $s.WorkingDirectory = $Kit
    $s.WindowStyle = 7
    $s.Save()
    Write-Host '[*] Đã đăng ký tự khởi chạy ngầm proxy trong thư mục Startup (AgArmor-Proxy.lnk)' -ForegroundColor Cyan
  }
} catch {
  Write-Host '[!] Không thể đăng ký lối tắt Startup (hãy chạy Restart-Proxy.cmd thủ công sau khi khởi động lại).' -ForegroundColor Yellow
}

# 6) Launch & Verify
Write-Host ''
Write-Host '[*] Đang khởi chạy Antigravity và kiểm tra...' -ForegroundColor Cyan
& node $Cli app start --cdp=9222 | Out-Null
Start-Sleep -Seconds 20

if ($proxyOnly) {
  & node $Cli verify --layer=ide
} else {
  & node $Cli verify
}
$vcode = $LASTEXITCODE

$bcode = 1
if ($vcode -eq 0) {
  Write-Host '[*] Đang kiểm tra thẻ giao diện (đợi renderer)...' -ForegroundColor DarkGray
  for ($i = 1; $i -le 2; $i++) {
    & node $Cli badge check
    $bcode = $LASTEXITCODE
    if ($bcode -eq 0) { break }
    if ($i -lt 2) { Start-Sleep -Seconds 10 }
  }
}

Write-Host ''
if ($vcode -eq 0) {
  Write-Host '[OK] Cài đặt hoàn tất và đã được xác minh.' -ForegroundColor Green
  if ($proxyOnly) {
    Write-Host '     Chế độ: Proxy-Only (định tuyến ASAR + hooks + rules + đóng băng cập nhật).' -ForegroundColor Yellow
  } else {
    Write-Host '     Chế độ: Đầy đủ 6 lớp bảo vệ đang hoạt động.' -ForegroundColor Green
  }
  if ($bcode -ne 0) {
    Write-Host '     Lưu ý: Thẻ UI chưa phản hồi lúc khởi động; hãy chạy Verify.cmd sau để xác nhận.' -ForegroundColor DarkGray
  }
  [Environment]::Exit(0)
}

Write-Host '[!] Cài đặt hoàn tất kèm cảnh báo kiểm tra (xem thông tin ở trên).' -ForegroundColor Yellow
Write-Host '    Hãy thử đóng hoàn toàn Antigravity và chạy lại Install.cmd, hoặc chạy Uninstall.cmd.' -ForegroundColor Yellow
Write-Host ''
Pause-IfInteractive
exit 1
