param([switch]$Desktop, [switch]$Quiet)
$ErrorActionPreference = 'Stop'
try {
  $root = Split-Path -Parent $PSScriptRoot
  $bat = Join-Path $root 'CHANNEL_start.bat'
  $ico = Join-Path $PSScriptRoot 'CHANNEL.ico'
  if (-not (Test-Path $bat)) { if (-not $Quiet) { Write-Host 'CHANNEL_start.bat을 찾지 못했어요.' }; exit 1 }
  $sh = New-Object -ComObject WScript.Shell
  $places = @($root)
  if ($Desktop) { $places += [Environment]::GetFolderPath('Desktop') }
  foreach ($p in $places) {
    $lnkPath = Join-Path $p 'CHANNEL.lnk'
    $l = $sh.CreateShortcut($lnkPath)
    if ($l.TargetPath -ne $bat -or $l.IconLocation -ne ($ico + ',0')) {
      $l.TargetPath = $bat
      $l.WorkingDirectory = $root
      $l.IconLocation = $ico + ',0'
      $l.Description = 'CHANNEL 게임 시작'
      $l.Save()
      if (-not $Quiet) { Write-Host ('바로가기를 만들었어요: ' + $lnkPath) }
    } elseif (-not $Quiet) { Write-Host ('바로가기가 이미 있어요: ' + $lnkPath) }
  }
} catch { if (-not $Quiet) { Write-Host ('바로가기를 만들지 못했어요: ' + $_.Exception.Message) }; exit 1 }
