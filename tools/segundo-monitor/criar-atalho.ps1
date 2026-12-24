<# Cria na Área de Trabalho o atalho que abre o jogo no segundo monitor, sem janela de console.
   -Instalar: antes copia os arquivos para a pasta do usuário, para a pasta baixada poder ser apagada. #>
param([switch]$Instalar, [string]$Destino = "$env:LOCALAPPDATA\Pique-Esconde", [string]$Area = [Environment]::GetFolderPath('Desktop'))
$ErrorActionPreference = 'Stop'
$pasta = $PSScriptRoot
if ($Instalar) {
  New-Item -ItemType Directory -Force $Destino | Out-Null
  foreach ($a in 'jogar.ps1', 'jogo.ico') { Copy-Item (Join-Path $PSScriptRoot $a) $Destino -Force; Unblock-File (Join-Path $Destino $a) }
  $pasta = $Destino
}
$s = (New-Object -ComObject WScript.Shell).CreateShortcut((Join-Path $Area 'Pique-Esconde no 2o monitor.lnk'))
$s.TargetPath = "$env:SystemRoot\System32\conhost.exe"
$s.Arguments = "--headless powershell.exe -NoProfile -ExecutionPolicy Bypass -File `"$pasta\jogar.ps1`""
$s.WorkingDirectory = $pasta
$s.IconLocation = "$pasta\jogo.ico"
$s.Save()
"Atalho criado: $($s.FullName)"
