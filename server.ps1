# OtoRezerv Pro - Rent A Car Senkronizasyon ve Tünel Sunucusu
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
try { $Host.UI.RawUI.WindowTitle = "OtoRezerv Pro - Rent A Car Sunucusu (Aktif)" } catch {}

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Definition
if (-not $ScriptDir) { $ScriptDir = Get-Location }
Set-Location $ScriptDir

$DataFilePath = Join-Path $ScriptDir "veri.json"
$TunnelFilePath = Join-Path $ScriptDir "tunnel.json"
$CloudflaredExe = Join-Path $ScriptDir "cloudflared.exe"
$CfLogFile = Join-Path $ScriptDir "cf.log"
$Port = 5000

# 1. Ağ Türünü Özel (Private) Yap ve Güvenlik Duvarı Kuralını Aç
try {
    $eth = Get-NetConnectionProfile | Where-Object { $_.IPv4Connectivity -eq "Internet" } | Select-Object -First 1
    if ($eth -and $eth.NetworkCategory -ne "Private") {
        Set-NetConnectionProfile -InterfaceIndex $eth.InterfaceIndex -NetworkCategory Private -ErrorAction SilentlyContinue
    }
} catch {}

try {
    $fw = Get-NetFirewallRule -DisplayName "OtoRezerv Pro Port 5000" -ErrorAction SilentlyContinue
    if (-not $fw) {
        New-NetFirewallRule -DisplayName "OtoRezerv Pro Port 5000" -Direction Inbound -LocalPort $Port -Protocol TCP -Action Allow -ErrorAction SilentlyContinue | Out-Null
    }
} catch {}

# 2. Yerel IP Tespit Et
$LocalIP = "127.0.0.1"
try {
    $foundIP = (Get-NetIPAddress -AddressFamily IPv4 | Where-Object { 
        $_.InterfaceAlias -notlike "*Loopback*" -and 
        $_.IPAddress -notlike "169.254*" 
    } | Select-Object -First 1).IPAddress
    if ($foundIP) { $LocalIP = $foundIP }
} catch {}

# 3. HTTP Dinleyiciyi Başlat (Localhost, 127.0.0.1 ve Yerel Ağ IP'si)
$Listener = [System.Net.HttpListener]::new()
$Listener.Prefixes.Add("http://localhost:$Port/")
$Listener.Prefixes.Add("http://127.0.0.1:$Port/")
if ($LocalIP -and $LocalIP -ne "127.0.0.1") {
    try {
        $Listener.Prefixes.Add("http://${LocalIP}:$Port/")
    } catch {}
}

try {
    $Listener.Start()
} catch {
    Write-Warning "Dinleyici baslatilamadi: $($_.Exception.Message)"
}

# 4. Cloudflare Tünelini Başlat (Kablo/Wi-Fi/Modem Kısıtlamasını Aşan Kesintisiz Bağlantı)
$cfProcess = $null
$onlineUrl = ""

if (Test-Path $CloudflaredExe) {
    if (Test-Path $CfLogFile) { Remove-Item $CfLogFile -Force -ErrorAction SilentlyContinue }
    $cfProcess = Start-Process -FilePath $CloudflaredExe -ArgumentList "tunnel --url http://127.0.0.1:$Port" -RedirectStandardError $CfLogFile -PassThru -NoNewWindow
    
    # URL'nin oluşmasını bekle (Maksimum 6-7 sn)
    for ($i = 0; $i -lt 14; $i++) {
        Start-Sleep -Milliseconds 500
        if (Test-Path $CfLogFile) {
            $logContent = Get-Content $CfLogFile -Raw -ErrorAction SilentlyContinue
            if ($logContent -match "https://[a-zA-Z0-9-]+\.trycloudflare\.com") {
                $onlineUrl = $matches[0]
                break
            }
        }
    }
}

# Tünel bilgisini frontend için kaydet
$tunnelObj = @{
    localIP = $LocalIP
    localPort = $Port
    localUrl = "http://${LocalIP}:$Port"
    onlineUrl = $onlineUrl
}
$tunnelJson = $tunnelObj | ConvertTo-Json
[System.IO.File]::WriteAllText($TunnelFilePath, $tunnelJson, [System.Text.Encoding]::UTF8)

# 5. Konsol Ekranı
try { Clear-Host } catch {}
Write-Host "=================================================================" -ForegroundColor Cyan
Write-Host "    OTOREZERV PRO - RENT A CAR & ARAÇ KİRALAMA YÖNETİMİ          " -ForegroundColor Yellow
Write-Host "=================================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host " [1] BİLGİSAYAR ERİŞİMİ:" -ForegroundColor Green
Write-Host "     http://localhost:$Port" -ForegroundColor White
Write-Host ""

if ($onlineUrl) {
    Write-Host " [2] TELEFONDAN BAĞLANMA (HER YERDEN & KESİNTİSİZ):" -ForegroundColor Green
    Write-Host "     $onlineUrl" -ForegroundColor Cyan
    Write-Host "     (Kablo/Wi-Fi engeline takılmaz, internet olan her yerden açılır!)" -ForegroundColor DarkGray
    Write-Host ""
}

Write-Host " [3] YEREL Wİ-Fİ AĞ BAĞLANTISI:" -ForegroundColor Green
Write-Host "     http://${LocalIP}:$Port" -ForegroundColor Yellow
Write-Host ""
Write-Host " [*] Güvenlik duvarı izni ve Özel Ağ ayarı yapıldı." -ForegroundColor Gray
Write-Host " [*] DİKKAT: Telefonla kullanırken bu pencereyi AÇIK tutunuz!" -ForegroundColor Red
Write-Host "=================================================================" -ForegroundColor Cyan
Write-Host ""

try {
    Start-Process "http://localhost:$Port"
} catch {}

# 6. HTTP İstek İşleme Döngüsü
try {
    while ($Listener.IsListening) {
        $context = $Listener.GetContext()
        $request = $context.Request
        $response = $context.Response

        $response.Headers.Add("Access-Control-Allow-Origin", "*")
        $response.Headers.Add("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        $response.Headers.Add("Access-Control-Allow-Headers", "Content-Type")

        if ($request.HttpMethod -eq "OPTIONS") {
            $response.StatusCode = 200
            $response.Close()
            continue
        }

        $urlPath = $request.Url.AbsolutePath

        # API: Tünel Bilgisi
        if ($urlPath -eq "/api/tunnel" -or $urlPath -eq "/api/tunnel/") {
            $tContent = if (Test-Path $TunnelFilePath) { [System.IO.File]::ReadAllText($TunnelFilePath, [System.Text.Encoding]::UTF8) } else { '{}' }
            $buf = [System.Text.Encoding]::UTF8.GetBytes($tContent)
            $response.ContentType = "application/json; charset=utf-8"
            $response.ContentLength64 = $buf.Length
            $response.OutputStream.Write($buf, 0, $buf.Length)
            $response.Close()
            continue
        }

        # API: Veri Get / Post
        if ($urlPath -eq "/api/data" -or $urlPath -eq "/api/data/") {
            if ($request.HttpMethod -eq "GET") {
                $jsonContent = if (Test-Path $DataFilePath) { [System.IO.File]::ReadAllText($DataFilePath, [System.Text.Encoding]::UTF8) } else { '{"settings":{},"vehicles":[],"customers":[],"reservations":[]}' }
                $buf = [System.Text.Encoding]::UTF8.GetBytes($jsonContent)
                $response.ContentType = "application/json; charset=utf-8"
                $response.ContentLength64 = $buf.Length
                $response.OutputStream.Write($buf, 0, $buf.Length)
                $response.Close()
                continue
            }
            elseif ($request.HttpMethod -eq "POST") {
                $reader = [System.IO.StreamReader]::new($request.InputStream, [System.Text.Encoding]::UTF8)
                $body = $reader.ReadToEnd()
                $reader.Close()

                if ($body.Trim().Length -gt 0) {
                    [System.IO.File]::WriteAllText($DataFilePath, $body, [System.Text.Encoding]::UTF8)
                    $respObj = '{"status":"ok","message":"Veriler basariyla kaydedildi."}'
                } else {
                    $respObj = '{"status":"error","message":"Gelen veri bos."}'
                    $response.StatusCode = 400
                }
                $buf = [System.Text.Encoding]::UTF8.GetBytes($respObj)
                $response.ContentType = "application/json; charset=utf-8"
                $response.ContentLength64 = $buf.Length
                $response.OutputStream.Write($buf, 0, $buf.Length)
                $response.Close()
                continue
            }
        }

        # Statik Dosyalar
        $filePath = ""
        if ($urlPath -eq "/" -or $urlPath -eq "") {
            $filePath = Join-Path $ScriptDir "index.html"
        } else {
            $cleanRel = $urlPath.TrimStart("/").Replace("/", "\")
            $filePath = Join-Path $ScriptDir $cleanRel
        }

        if (Test-Path $filePath -PathType Leaf) {
            $ext = [System.IO.Path]::GetExtension($filePath).ToLower()
            $mime = "application/octet-stream"
            switch ($ext) {
                ".html" { $mime = "text/html; charset=utf-8" }
                ".htm"  { $mime = "text/html; charset=utf-8" }
                ".css"  { $mime = "text/css; charset=utf-8" }
                ".js"   { $mime = "application/javascript; charset=utf-8" }
                ".json" { $mime = "application/json; charset=utf-8" }
                ".png"  { $mime = "image/png" }
                ".jpg"  { $mime = "image/jpeg" }
                ".svg"  { $mime = "image/svg+xml" }
                ".ico"  { $mime = "image/x-icon" }
            }

            $bytes = [System.IO.File]::ReadAllBytes($filePath)
            $response.ContentType = $mime
            $response.ContentLength64 = $bytes.Length
            $response.OutputStream.Write($bytes, 0, $bytes.Length)
            $response.Close()
        } else {
            $response.StatusCode = 404
            $notFoundBuf = [System.Text.Encoding]::UTF8.GetBytes("404 Bulunamadi")
            $response.ContentType = "text/plain; charset=utf-8"
            $response.ContentLength64 = $notFoundBuf.Length
            $response.OutputStream.Write($notFoundBuf, 0, $notFoundBuf.Length)
            $response.Close()
        }
    }
} finally {
    if ($cfProcess -and -not $cfProcess.HasExited) {
        Stop-Process -Id $cfProcess.Id -Force -ErrorAction SilentlyContinue
    }
    if ($Listener.IsListening) {
        $Listener.Stop()
    }
}
