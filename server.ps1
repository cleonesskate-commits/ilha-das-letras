# Servidor local simples para o app Ilha das Letras (sem precisar instalar nada)
param(
  [int]$Port = 8080
)

$Root = $PSScriptRoot
$Prefix = "http://localhost:$Port/"

$MimeTypes = @{
  ".html" = "text/html; charset=utf-8"
  ".css"  = "text/css; charset=utf-8"
  ".js"   = "application/javascript; charset=utf-8"
  ".json" = "application/json; charset=utf-8"
  ".jpg"  = "image/jpeg"
  ".jpeg" = "image/jpeg"
  ".png"  = "image/png"
  ".svg"  = "image/svg+xml"
  ".ico"  = "image/x-icon"
  ".webp" = "image/webp"
  ".woff2"= "font/woff2"
  ".mp3"  = "audio/mpeg"
}

$Listener = New-Object System.Net.HttpListener
$Listener.Prefixes.Add($Prefix)
$Listener.Start()

Write-Host "Ilha das Letras rodando em $Prefix" -ForegroundColor Green
Write-Host "Pressione Ctrl+C para parar o servidor." -ForegroundColor Yellow

try {
  while ($Listener.IsListening) {
    $Context = $Listener.GetContext()
    $Request = $Context.Request
    $Response = $Context.Response

    $UrlPath = [System.Uri]::UnescapeDataString($Request.Url.AbsolutePath)
    if ($UrlPath -eq "/" -or $UrlPath -eq "") {
      $UrlPath = "/index.html"
    }

    $RelativePath = $UrlPath.TrimStart("/").Replace("/", "\")
    $FullPath = [System.IO.Path]::GetFullPath((Join-Path $Root $RelativePath))

    # Bloqueia acesso fora da pasta do projeto
    if (-not $FullPath.StartsWith([System.IO.Path]::GetFullPath($Root), [System.StringComparison]::OrdinalIgnoreCase)) {
      $Response.StatusCode = 403
      $Response.Close()
      continue
    }

    try {
      if (Test-Path $FullPath -PathType Leaf) {
        $Ext = [System.IO.Path]::GetExtension($FullPath).ToLowerInvariant()
        $ContentType = $MimeTypes[$Ext]
        if (-not $ContentType) { $ContentType = "application/octet-stream" }

        $Bytes = [System.IO.File]::ReadAllBytes($FullPath)
        $Response.StatusCode = 200
        $Response.ContentType = $ContentType
        $Response.ContentLength64 = $Bytes.Length
        $Response.Headers.Add("Cache-Control", "no-store")
        if ($Request.HttpMethod -ne "HEAD") {
          $Response.OutputStream.Write($Bytes, 0, $Bytes.Length)
        }
      } else {
        $Response.StatusCode = 404
        $Msg = [System.Text.Encoding]::UTF8.GetBytes("Arquivo nao encontrado: $UrlPath")
        $Response.ContentType = "text/plain; charset=utf-8"
        $Response.ContentLength64 = $Msg.Length
        if ($Request.HttpMethod -ne "HEAD") {
          $Response.OutputStream.Write($Msg, 0, $Msg.Length)
        }
      }
    } catch {
      # Ignora desconexoes do navegador sem derrubar o servidor
    } finally {
      try { $Response.Close() } catch {}
    }
  }
} finally {
  $Listener.Stop()
  $Listener.Close()
}
