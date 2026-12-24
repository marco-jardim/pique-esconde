<# Abre o jogo no segundo monitor e repassa o controle a ele, mesmo com outra janela em foco.
   Lê controles de Xbox (XInput) e controles comuns (D-input) e publica só o estado dos botões em
   ws://127.0.0.1:47811, que apenas o jogo pode ouvir. Fecha sozinho depois que o jogo é fechado.
   -SoPonte: não abre a janela. -Url: outro endereço do jogo (desenvolvimento). #>
param([switch]$SoPonte, [string]$Url = 'https://marco-jardim.github.io/pique-esconde/?controle=local')
$ErrorActionPreference = 'Stop'

Add-Type -TypeDefinition @"
using System; using System.Collections.Generic; using System.Globalization; using System.Net; using System.Net.WebSockets;
using System.Runtime.InteropServices; using System.Text; using System.Threading; using System.Threading.Tasks;
public static class Ponte {
  [StructLayout(LayoutKind.Sequential)] struct Estado { public uint pacote; public ushort botoes; public byte lt, rt; public short lx, ly, rx, ry; }
  [DllImport("xinput1_4.dll")] static extern uint XInputGetState(uint i, out Estado e);
  static readonly string[] ORIGENS = { "https://marco-jardim.github.io", "http://127.0.0.1:8080", "http://localhost:8080" };
  // posição de cada botão do XInput no mapeamento "standard" dos navegadores
  static readonly int[,] MAPA = { {0x1000,0},{0x2000,1},{0x4000,2},{0x8000,3},{0x100,4},{0x200,5},{0x20,8},{0x10,9},{0x40,10},{0x80,11},{1,12},{2,13},{4,14},{8,15} };
  static volatile string atual = "[]"; static int clientes; static DateTime ultimo = DateTime.UtcNow;
  static string Eixo(int v) { return Math.Round(v / 32768.0, 2).ToString(CultureInfo.InvariantCulture); }
  // controles comuns (D-input): o joystick do Windows também é lido sem foco
  [StructLayout(LayoutKind.Sequential)] struct Joy { public uint tam, quais, x, y, z, r, u, v, botoes, n, pov, a, b; }
  [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)] struct Caps { public ushort fab, prod;
    [MarshalAs(UnmanagedType.ByValArray, SizeConst = 362)] public ushort[] resto; }
  [DllImport("winmm.dll")] static extern uint joyGetPosEx(uint i, ref Joy j);
  [DllImport("winmm.dll", CharSet = CharSet.Unicode)] static extern uint joyGetDevCapsW(UIntPtr i, out Caps c, uint tam);
  [DllImport("winmm.dll")] static extern uint joyConfigChanged(uint f);
  static readonly bool[] comum = new bool[16]; static DateTime procura = DateTime.MinValue;
  // o navegador já trata qualquer botão como ação; aqui o direcional vem do "chapéu" ou dos eixos
  public static void Comuns(List<string> l, bool todos) {
    if ((DateTime.UtcNow - procura).TotalSeconds > 3) {
      procura = DateTime.UtcNow; bool algum = false;
      for (uint i = 0; i < 16; i++) { Caps c; comum[i] = joyGetDevCapsW((UIntPtr)i, out c, (uint)Marshal.SizeOf(typeof(Caps))) == 0 && (todos || c.fab != 0x45E); algum |= comum[i] && Posicao(i).HasValue; }
      if (!algum && !todos && l.Count == 0) joyConfigChanged(0);          // controle ligado depois da ponte
    }
    for (uint i = 0; i < 16; i++) {
      if (!comum[i]) continue; var p = Posicao(i); if (!p.HasValue) continue; var j = p.Value;
      int b = j.botoes != 0 ? 1 : 0; double g = j.pov <= 35900 ? j.pov / 100.0 * Math.PI / 180 : -1;
      double x = g < 0 ? j.x / 32767.5 - 1 : Math.Sin(g), y = g < 0 ? j.y / 32767.5 - 1 : -Math.Cos(g);
      if (y < -.5) b |= 1 << 12; if (y > .5) b |= 1 << 13; if (x < -.5) b |= 1 << 14; if (x > .5) b |= 1 << 15;
      l.Add("{\"i\":" + (8 + i) + ",\"b\":" + b + ",\"a\":[0,0,0,0]}");
    }
  }
  static Joy? Posicao(uint i) { var j = new Joy(); j.tam = 52; j.quais = 255; return joyGetPosEx(i, ref j) == 0 ? j : (Joy?)null; }
  public static string Ler() {
    var l = new List<string>();
    for (uint i = 0; i < 4; i++) {
      Estado e; if (XInputGetState(i, out e) != 0) continue;
      int b = 0; for (int k = 0; k < MAPA.GetLength(0); k++) if ((e.botoes & MAPA[k, 0]) != 0) b |= 1 << MAPA[k, 1];
      if (e.lt > 60) b |= 1 << 6; if (e.rt > 60) b |= 1 << 7;
      l.Add("{\"i\":" + i + ",\"b\":" + b + ",\"a\":[" + Eixo(e.lx) + "," + Eixo(-e.ly) + "," + Eixo(e.rx) + "," + Eixo(-e.ry) + "]}");
    }
    Comuns(l, false);
    return "[" + string.Join(",", l) + "]";
  }
  static async Task Atender(HttpListenerContext c) {
    if (!c.Request.IsWebSocketRequest || Array.IndexOf(ORIGENS, c.Request.Headers["Origin"]) < 0) { c.Response.StatusCode = 403; c.Response.Close(); return; }
    Interlocked.Increment(ref clientes);
    try {
      var ws = (await c.AcceptWebSocketAsync(null)).WebSocket;
      var fim = ws.ReceiveAsync(new ArraySegment<byte>(new byte[64]), CancellationToken.None);   // só para notar o fechamento
      string enviado = null; var quando = DateTime.MinValue;
      while (ws.State == WebSocketState.Open && !fim.IsCompleted) {
        var a = atual;
        if (a != enviado || (DateTime.UtcNow - quando).TotalMilliseconds > 400) {
          await ws.SendAsync(new ArraySegment<byte>(Encoding.ASCII.GetBytes(a)), WebSocketMessageType.Text, true, CancellationToken.None);
          enviado = a; quando = DateTime.UtcNow;
        }
        await Task.Delay(8);
      }
      ws.Abort();
    } catch (WebSocketException) { /* o jogo fechou no meio do envio */ }
    finally { ultimo = DateTime.UtcNow; Interlocked.Decrement(ref clientes); }
  }
  public static HttpListener Abrir() { var h = new HttpListener(); h.Prefixes.Add("http://127.0.0.1:47811/"); h.Start(); return h; }
  // fica no ar enquanto houver jogo aberto, e mais um pouco para recarregar a página
  public static void Rodar(HttpListener h, int espera) {
    ultimo = DateTime.UtcNow;
    Task.Run(async () => { while (h.IsListening) { HttpListenerContext c; try { c = await h.GetContextAsync(); } catch (Exception) { return; } var _ = Atender(c); } });
    while (clientes > 0 || (DateTime.UtcNow - ultimo).TotalSeconds < espera) { atual = Ler(); Thread.Sleep(8); }
    h.Close();
  }
}
public static class Janela {
  delegate bool Cada(IntPtr h, IntPtr p);
  [DllImport("user32.dll")] static extern bool EnumWindows(Cada f, IntPtr p);
  [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll")] public static extern bool SetWindowPos(IntPtr h, IntPtr d, int x, int y, int w, int a, uint f);
  [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr h, int c);
  public static List<IntPtr> DoJogo() {
    var l = new List<IntPtr>();
    EnumWindows((h, p) => { var s = new StringBuilder(200); GetWindowText(h, s, 200); if (IsWindowVisible(h) && s.ToString().StartsWith("Pique-Esconde")) l.Add(h); return true; }, IntPtr.Zero);
    return l;
  }
}
"@

$ponte = $null
try { $ponte = [Ponte]::Abrir() } catch [Net.HttpListenerException] { }   # já há uma ponte no ar: ela serve à janela nova
if (-not $SoPonte) {
  $antes = [Janela]::DoJogo()
  $nav = @("${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe", "$env:ProgramFiles\Google\Chrome\Application\chrome.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
  if (-not $nav) { throw 'Não encontrei o Edge nem o Chrome.' }
  Start-Process $nav -ArgumentList "--app=$Url"
  Add-Type -AssemblyName System.Windows.Forms
  $tela = [Windows.Forms.Screen]::AllScreens | Where-Object { -not $_.Primary } | Select-Object -First 1
  for ($i = 0; $tela -and $i -lt 60; $i++) {
    Start-Sleep -Milliseconds 250
    $nova = [Janela]::DoJogo() | Where-Object { $antes -notcontains $_ } | Select-Object -First 1
    if ($nova) {
      $r = $tela.WorkingArea
      [void][Janela]::ShowWindow($nova, 9)
      [void][Janela]::SetWindowPos($nova, [IntPtr]::Zero, $r.X + 40, $r.Y + 40, $r.Width - 80, $r.Height - 80, 4)
      [void][Janela]::ShowWindow($nova, 3)
      break
    }
  }
}
if ($ponte) { [Ponte]::Rodar($ponte, 90) }
