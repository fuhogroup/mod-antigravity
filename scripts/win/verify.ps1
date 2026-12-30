# AgArmor - Verification (Windows)
$ErrorActionPreference = 'Continue'
try { [Console]::OutputEncoding = New-Object System.Text.UTF8Encoding($false) } catch {}
chcp 65001 > $null 2>&1

$ScriptDir = if ($PSScriptRoot) { $PSScriptRoot } else { Split-Path -Parent $MyInvocation.MyCommand.Path }
$Kit = (Resolve-Path (Join-Path $ScriptDir '..\..')).Path
$Cli = Join-Path $Kit 'bin\agarmor.mjs'

Write-Host '==============================================' -ForegroundColor Cyan
Write-Host '  AgArmor - Kiểm tra hệ thống' -ForegroundColor Cyan
Write-Host '==============================================' -ForegroundColor Cyan
Write-Host ''

& node $Cli doctor
$s0 = $LASTEXITCODE
Write-Host ''
& node $Cli status
$s1 = $LASTEXITCODE
Write-Host ''
& node $Cli verify
$s2 = $LASTEXITCODE
Write-Host ''
& node $Cli divert status
$s3 = $LASTEXITCODE
Write-Host ''
& node $Cli badge check
$s4 = $LASTEXITCODE

Write-Host ''
Write-Host '--- Chẩn đoán tiến trình đang chạy ---' -ForegroundColor DarkCyan
$lsRouted = $true
try {
  $lsProcs = @(Get-CimInstance Win32_Process -Filter "Name='language_server.exe'" -ErrorAction SilentlyContinue)
  if ($lsProcs.Count -eq 0) {
    Write-Host '[i] language_server.exe chưa chạy (sẽ định tuyến ở prompt tiếp theo).' -ForegroundColor DarkGray
  } else {
    foreach ($p in $lsProcs) {
      $cl = [string]$p.CommandLine
      if ($cl -match '127\.0\.0\.1:') {
        Write-Host ('[OK] language_server.exe (PID ' + $p.ProcessId + ') đã được định tuyến qua proxy cục bộ.') -ForegroundColor Green
      } else {
        Write-Host ('[!] CẢNH BÁO: language_server.exe (PID ' + $p.ProcessId + ') CHƯA định tuyến qua 127.0.0.1 -- hãy đóng hoàn toàn Antigravity và mở lại!') -ForegroundColor Yellow
        $lsRouted = $false
      }
    }
  }
} catch {
  Write-Host '[!] Không thể kiểm tra dòng lệnh của language_server.exe.' -ForegroundColor Yellow
}

$dlog = Join-Path $Kit 'logs\divert.log'
if (Test-Path $dlog) {
  $lines = @(Get-Content $dlog -ErrorAction SilentlyContinue)
  $lastStart = ($lines | Where-Object { $_ -match ' START ' } | Select-Object -Last 1)
  $lastEgress = ($lines | Where-Object { $_ -match ' EGRESS ' } | Select-Object -Last 1)
  $shapeCount = @($lines | Where-Object { $_ -match ' SHAPE ' }).Count
  $streamCount = @($lines | Where-Object { $_ -match ' INJECT-STREAM ' }).Count
  $upErrCount = @($lines | Where-Object { $_ -match ' UPSTREAM-ERROR ' }).Count
  if ($lastStart) { Write-Host ('[i] proxy: ' + $lastStart) -ForegroundColor DarkGray }
  if ($lastEgress) { Write-Host ('[i] proxy: ' + $lastEgress) -ForegroundColor DarkGray }
  Write-Host ("[i] traffic: SHAPE=$shapeCount  INJECT-STREAM=$streamCount  UPSTREAM-ERROR=$upErrCount") -ForegroundColor DarkGray
} else {
  Write-Host '[i] Chưa tạo logs\divert.log (chưa có yêu cầu nào đi qua proxy).' -ForegroundColor DarkGray
}

Write-Host ''
if ($s0 -eq 0 -and $s2 -eq 0 -and $s3 -eq 0 -and $s4 -eq 0 -and $lsRouted) {
  Write-Host '[OK] Kiểm tra đạt: hooks, bản vá, định tuyến proxy và thẻ UI đều đang hoạt động.' -ForegroundColor Green
} elseif ($s3 -eq 0 -and $lsRouted) {
  Write-Host '[!] Đạt một phần: proxy đang chạy, hãy xem chi tiết doctor/verify/badge ở trên.' -ForegroundColor Yellow
} else {
  Write-Host '[!] Kiểm tra thất bại. Hãy đóng hoàn toàn Antigravity và chạy lại Install.cmd để sửa.' -ForegroundColor Yellow
}
Write-Host ''
try { if (-not [Console]::IsInputRedirected) { Read-Host 'Nhấn Enter để thoát' | Out-Null } } catch {}
