# Confere o pacote sem abrir o jogo: instala em pastas temporárias e conversa com a ponte.
$ErrorActionPreference = 'Stop'
$t = Join-Path ([IO.Path]::GetTempPath()) "pique-esconde-teste-$PID"
New-Item -ItemType Directory -Force "$t\area" | Out-Null
try {
  & "$PSScriptRoot\criar-atalho.ps1" -Instalar -Destino "$t\programa" -Area "$t\area"
  $l = (New-Object -ComObject WScript.Shell).CreateShortcut("$t\area\Pique-Esconde no 2o monitor.lnk")
  if ($l.Arguments -notlike "*$t\programa\jogar.ps1*") { throw "atalho aponta para outro lugar: $($l.Arguments)" }
  foreach ($a in 'jogar.ps1', 'jogo.ico') { if (-not (Test-Path "$t\programa\$a")) { throw "faltou $a" } }
  if (Get-NetTCPConnection -LocalPort 47811 -State Listen -ErrorAction SilentlyContinue) { 'Já há uma ponte no ar: a conversa não foi testada.'; return }
  $p = Start-Process powershell.exe -WindowStyle Hidden -PassThru -ArgumentList "-NoProfile -ExecutionPolicy Bypass -File `"$t\programa\jogar.ps1`" -SoPonte"
  try {
    foreach ($caso in @('https://marco-jardim.github.io', $true), @('https://exemplo.com', $false)) {
      $ok = $false
      for ($i = 0; $i -lt 40 -and -not $ok; $i++) {
        $ws = New-Object Net.WebSockets.ClientWebSocket
        $ws.Options.SetRequestHeader('Origin', $caso[0])
        try {
          $ws.ConnectAsync([Uri]'ws://127.0.0.1:47811/', [Threading.CancellationToken]::None).GetAwaiter().GetResult()
          $b = New-Object 'ArraySegment[byte]' -ArgumentList @(, (New-Object byte[] 4096))
          $r = $ws.ReceiveAsync($b, [Threading.CancellationToken]::None).GetAwaiter().GetResult()
          if ([Text.Encoding]::ASCII.GetString($b.Array, 0, $r.Count) -like '`[*]') { $ok = $true }
        } catch [Net.WebSockets.WebSocketException] { if (-not $caso[1]) { break }; Start-Sleep -Milliseconds 500 }
        finally { $ws.Dispose() }
      }
      if ($ok -ne $caso[1]) { throw "origem $($caso[0]): esperava aceitar=$($caso[1])" }
      "origem $($caso[0]): aceitar=$ok"
    }
  } finally { if (-not $p.HasExited) { Stop-Process -Id $p.Id -Force } }
} finally { Remove-Item $t -Recurse -Force -ErrorAction SilentlyContinue }
