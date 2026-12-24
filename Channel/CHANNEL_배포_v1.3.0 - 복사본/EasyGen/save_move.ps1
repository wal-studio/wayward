$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Windows.Forms
[System.Windows.Forms.Application]::EnableVisualStyles()
$Title = 'CHANNEL 세이브 옮기기'
$New = (Resolve-Path (Split-Path -Parent $PSScriptRoot)).Path.TrimEnd('\')
$Top = New-Object System.Windows.Forms.Form
$Top.TopMost = $true; $Top.ShowInTaskbar = $false
function Say([string]$t, [string]$icon = 'Information') { [void][System.Windows.Forms.MessageBox]::Show($Top, $t, $Title, 'OK', $icon) }
function Ask([string]$t) { return ([System.Windows.Forms.MessageBox]::Show($Top, $t, $Title, 'YesNo', 'Question') -eq 'Yes') }
function KeyOf([string]$base) { try { $b = $base.Replace('_', '/').Replace('-', '+'); while ($b.Length % 4) { $b += '=' }; return [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($b)) } catch { return '' } }
function GameKeys([string]$dir) { $ls = Join-Path $dir 'save\ls'; if (-not (Test-Path -LiteralPath $ls)) { return @() }; return @(Get-ChildItem -LiteralPath $ls -Filter *.txt -File -ErrorAction SilentlyContinue | Where-Object { (KeyOf $_.BaseName).StartsWith('chdist.') }) }
try {
  Write-Host ''
  Write-Host '  CHANNEL 세이브 옮기기'
  Write-Host ("  새 버전 폴더: " + $New)
  $run = @(Get-CimInstance Win32_Process -ErrorAction SilentlyContinue | Where-Object { ($_.Name -eq 'powershell.exe' -or $_.Name -eq 'pwsh.exe') -and $_.CommandLine -like '*easygen.ps1*' })
  $app = @(Get-Process -Name 'CHANNEL' -ErrorAction SilentlyContinue)
  if ($run.Count -or $app.Count) {
    if (-not (Ask "게임이 켜져 있어요.`n켜진 채로 옮기면 세이브가 덮어써질 수 있어서 먼저 꺼야 해요.`n`n지금 게임을 끌까요? (게임 탭 · 창도 닫아 주세요)")) { Say '게임을 모두 끄고 다시 실행해 주세요.'; exit 1 }
    foreach ($p in $run) { Stop-Process -Id $p.ProcessId -Force -ErrorAction SilentlyContinue }
    foreach ($p in $app) { Stop-Process -Id $p.Id -Force -ErrorAction SilentlyContinue }
    Start-Sleep -Milliseconds 1200
  }
  $dlg = New-Object System.Windows.Forms.FolderBrowserDialog
  $dlg.Description = '예전 버전 CHANNEL 폴더를 골라 주세요 (예전에 게임을 하던 폴더 · 안에 save 폴더가 있어요)'
  $dlg.ShowNewFolderButton = $false
  $dlg.SelectedPath = Split-Path -Parent $New
  if ($dlg.ShowDialog($Top) -ne [System.Windows.Forms.DialogResult]::OK) { Write-Host '  취소했어요.'; exit 0 }
  $Old = $dlg.SelectedPath.TrimEnd('\')
  if (-not (Test-Path -LiteralPath (Join-Path $Old 'save\ls'))) {
    $c = Get-ChildItem -LiteralPath $Old -Directory -ErrorAction SilentlyContinue | Where-Object { Test-Path -LiteralPath (Join-Path $_.FullName 'save\ls') } | Select-Object -First 1
    if ($c) { $Old = $c.FullName.TrimEnd('\') }
  }
  if ($Old -ieq $New) { Say "지금 이 폴더(새 버전)를 골랐어요.`n예전 버전 폴더를 골라 주세요." 'Warning'; exit 1 }
  $keys = @(GameKeys $Old)
  if (-not $keys.Count) { Say "이 폴더에는 CHANNEL 세이브가 없어요:`n$Old`n`n예전에 게임을 하던 CHANNEL 폴더(안에 save 폴더가 있는 곳)를 골라 주세요." 'Warning'; exit 1 }
  $slots = @(Get-ChildItem -LiteralPath (Join-Path $Old 'save\saves') -Filter *.json -File -ErrorAction SilentlyContinue)
  $imgSrc = Join-Path $Old 'images'
  $imgs = @(); if (Test-Path -LiteralPath $imgSrc) { $imgs = @(Get-ChildItem -LiteralPath $imgSrc -Recurse -File -ErrorAction SilentlyContinue) }
  if (-not (Ask ("예전 폴더: $Old`n`n진행 · 설정 저장 " + $keys.Count + "개 · 저장 슬롯 " + $slots.Count + "개 · 그림 " + $imgs.Count + "장`n`n이 폴더(새 버전)로 복사할까요?`n예전 폴더는 그대로 남아요."))) { Write-Host '  취소했어요.'; exit 0 }
  $saveN = Join-Path $New 'save'
  $bak = ''
  if (@(GameKeys $New).Count -or @(Get-ChildItem -LiteralPath (Join-Path $saveN 'saves') -Filter *.json -File -ErrorAction SilentlyContinue).Count) {
    $bak = 'save_before_move_' + (Get-Date -Format 'yyyyMMdd_HHmmss')
    Rename-Item -LiteralPath $saveN -NewName $bak
  }
  foreach ($d in @($saveN, (Join-Path $saveN 'ls'), (Join-Path $saveN 'saves'))) { if (-not (Test-Path -LiteralPath $d)) { New-Item -ItemType Directory -Path $d | Out-Null } }
  foreach ($f in $keys) { Copy-Item -LiteralPath $f.FullName -Destination (Join-Path $saveN 'ls') -Force }
  foreach ($f in $slots) { Copy-Item -LiteralPath $f.FullName -Destination (Join-Path $saveN 'saves') -Force }
  Write-Host ("  세이브 " + ($keys.Count + $slots.Count) + "개 복사")
  $imgN = Join-Path $New 'images'; $copied = 0
  foreach ($f in $imgs) {
    $rel = $f.FullName.Substring($imgSrc.Length).TrimStart('\')
    $dst = Join-Path $imgN $rel
    if (-not (Test-Path -LiteralPath $dst)) { $dd = Split-Path -Parent $dst; if (-not (Test-Path -LiteralPath $dd)) { New-Item -ItemType Directory -Path $dd -Force | Out-Null }; Copy-Item -LiteralPath $f.FullName -Destination $dst; $copied++ }
  }
  Write-Host ("  그림 " + $copied + "장 복사")
  $oc = Join-Path $Old 'EasyGen\easygen-config.json'; $nc = Join-Path $New 'EasyGen\easygen-config.json'
  if ((Test-Path -LiteralPath $oc) -and (Test-Path -LiteralPath $nc)) {
    try {
      $o = Get-Content -LiteralPath $oc -Raw -Encoding UTF8 | ConvertFrom-Json
      $n = Get-Content -LiteralPath $nc -Raw -Encoding UTF8 | ConvertFrom-Json
      foreach ($p in $o.PSObject.Properties) { if ($n.PSObject.Properties[$p.Name]) { $n.($p.Name) = $p.Value } else { $n | Add-Member -NotePropertyName $p.Name -NotePropertyValue $p.Value } }
      [IO.File]::WriteAllText($nc, ($n | ConvertTo-Json -Depth 6), (New-Object Text.UTF8Encoding $false))
      Write-Host '  EasyGen 설정 복사'
    } catch { Write-Host '  EasyGen 설정은 그대로 뒀어요' }
  }
  $msg = "다 옮겼어요!`n`n세이브 " + ($keys.Count + $slots.Count) + "개 · 그림 " + $copied + "장`n`nCHANNEL 바로가기(또는 CHANNEL_start.bat)로 켜면 하던 곳부터 이어서 할 수 있어요."
  if ($bak) { $msg += "`n`n새 버전에서 먼저 했던 세이브는 save 폴더 대신 `"$bak`" 폴더에 남겨 뒀어요." }
  Say $msg
} catch {
  Say ("옮기다가 문제가 생겼어요:`n" + $_.Exception.Message + "`n`n예전 폴더는 건드리지 않았어요.") 'Error'
  exit 1
}
