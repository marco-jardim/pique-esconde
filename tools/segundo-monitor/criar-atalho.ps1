# Cria na Área de Trabalho o atalho que abre o jogo no segundo monitor, sem janela de console.
$ErrorActionPreference = 'Stop'
$s = (New-Object -ComObject WScript.Shell).CreateShortcut((Join-Path ([Environment]::GetFolderPath('Desktop')) 'Pique-Esconde no 2o monitor.lnk'))
$s.TargetPath = "$env:SystemRoot\System32\conhost.exe"
$s.Arguments = "--headless powershell.exe -NoProfile -ExecutionPolicy Bypass -File `"$PSScriptRoot\jogar.ps1`""
$s.WorkingDirectory = $PSScriptRoot
$icone = Join-Path $PSScriptRoot 'jogo.ico'
if (Test-Path $icone) { $s.IconLocation = $icone }
$s.Save()
"Atalho criado: $($s.FullName)"
