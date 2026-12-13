$ErrorActionPreference = 'Stop'
$repoRoot = Split-Path -Parent $PSScriptRoot
$outDir = Join-Path $repoRoot 'docs\screenshots'
New-Item -ItemType Directory -Force -Path $outDir | Out-Null

$edge = @(
    'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',
    'C:\Program Files\Microsoft\Edge\Application\msedge.exe',
    'msedge'
) | Where-Object { Test-Path $_ -ErrorAction SilentlyContinue } | Select-Object -First 1
if (-not $edge) { throw 'Microsoft Edge executable not found.' }

$profileCdp = Join-Path ([System.IO.Path]::GetTempPath()) 'bionik_docs_shot_prof'
if (Test-Path $profileCdp) { Remove-Item -Recurse -Force $profileCdp -ErrorAction SilentlyContinue }
New-Item -ItemType Directory -Force -Path $profileCdp | Out-Null

$srvCode = @"
`$l = New-Object System.Net.HttpListener
`$l.Prefixes.Add('http://127.0.0.1:18940/')
`$l.Start()
`$m = @{'.html'='text/html; charset=utf-8';'.js'='application/javascript; charset=utf-8';'.css'='text/css; charset=utf-8';'.svg'='image/svg+xml';'.webmanifest'='application/manifest+json; charset=utf-8'}
while (`$l.IsListening) {
  `$c = `$l.GetContext()
  `$r = `$c.Request.Url.AbsolutePath.TrimStart('/')
  if (-not `$r) { `$r = 'index.html' }
  `$f = Join-Path '$repoRoot' (`$r -replace '/','\')
  if (Test-Path `$f -PathType Leaf) {
    `$b = [System.IO.File]::ReadAllBytes(`$f)
    `$e = [System.IO.Path]::GetExtension(`$f).ToLowerInvariant()
    if (`$m.ContainsKey(`$e)) { `$c.Response.ContentType = `$m[`$e] } else { `$c.Response.ContentType = 'application/octet-stream' }
    `$c.Response.ContentLength64 = `$b.Length
    `$c.Response.OutputStream.Write(`$b, 0, `$b.Length)
  } else { `$c.Response.StatusCode = 404 }
  `$c.Response.OutputStream.Close()
}
"@
$srvProc = Start-Process -FilePath 'powershell.exe' -ArgumentList @('-NoProfile', '-WindowStyle', 'Hidden', '-Command', $srvCode) -PassThru
$edgeProc = $null

try {
    Start-Sleep -Milliseconds 400
    $edgeProc = Start-Process -FilePath $edge -ArgumentList @(
        '--headless', '--no-first-run', '--no-default-browser-check',
        '--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
        '--remote-debugging-port=19240', '--window-size=1440,980',
        "--user-data-dir=$profileCdp", 'about:blank'
    ) -PassThru

    $wsUrl = $null
    for ($i = 0; $i -lt 30; $i++) {
        Start-Sleep -Milliseconds 200
        try {
            $targets = Invoke-RestMethod 'http://127.0.0.1:19240/json/list' -TimeoutSec 2
            $pageTgt = $targets | Where-Object { $_.type -eq 'page' } | Select-Object -First 1
            if ($pageTgt -and $pageTgt.webSocketDebuggerUrl) { $wsUrl = $pageTgt.webSocketDebuggerUrl; break }
        } catch {}
    }
    if (-not $wsUrl) { throw 'Edge CDP endpoint did not come up' }

    $ws = New-Object System.Net.WebSockets.ClientWebSocket
    $ctsConn = New-Object System.Threading.CancellationTokenSource(5000)
    $ws.ConnectAsync([Uri]$wsUrl, $ctsConn.Token).Wait()

    $script:cdpId = 0
    function Invoke-Cdp([string]$method, $paramsObj) {
        $script:cdpId++
        $id = $script:cdpId
        if ($paramsObj) { $pVal = $paramsObj } else { $pVal = @{} }
        $payload = @{ id = $id; method = $method; params = $pVal } | ConvertTo-Json -Depth 10 -Compress
        $bytes = [System.Text.Encoding]::UTF8.GetBytes($payload)
        $seg = New-Object System.ArraySegment[byte]($bytes, 0, $bytes.Length)
        $ctsSend = New-Object System.Threading.CancellationTokenSource(5000)
        $ws.SendAsync($seg, [System.Net.WebSockets.WebSocketMessageType]::Text, $true, $ctsSend.Token).Wait()

        $buf = New-Object byte[] 65536
        $deadline = [DateTime]::UtcNow.AddSeconds(45)
        while ([DateTime]::UtcNow -lt $deadline) {
            $ms = New-Object System.IO.MemoryStream
            do {
                $rSeg = New-Object System.ArraySegment[byte]($buf, 0, $buf.Length)
                $ctsRecv = New-Object System.Threading.CancellationTokenSource(15000)
                $res = $ws.ReceiveAsync($rSeg, $ctsRecv.Token).Result
                $ms.Write($buf, 0, $res.Count)
            } while (-not $res.EndOfMessage)
            $json = [System.Text.Encoding]::UTF8.GetString($ms.ToArray())
            $obj = $json | ConvertFrom-Json
            if ($obj.PSObject.Properties['id'] -and [int]$obj.id -eq $id) {
                if ($obj.PSObject.Properties['error']) { throw "CDP error: $($obj.error | ConvertTo-Json -Compress)" }
                return $obj.result
            }
        }
        throw "CDP timeout waiting for $method"
    }

    function Eval-Js([string]$expr) {
        $r = Invoke-Cdp 'Runtime.evaluate' @{ expression = $expr; returnByValue = $true; awaitPromise = $true }
        if ($r.exceptionDetails) { throw "JS exception: $($r.exceptionDetails.text)" }
        return $r.result.value
    }

    function Wait-MeshDim([string]$dimPattern) {
        for ($i = 0; $i -lt 60; $i++) {
            Start-Sleep -Milliseconds 120
            $s = Eval-Js "(() => (document.getElementById('specDims')?.textContent || '') + ' | ' + (document.getElementById('meshStatus')?.textContent || ''))()"
            if ($s -match $dimPattern -and $s -match 'ms') { return $s }
        }
        throw "Timed out waiting for mesh pattern '$dimPattern'"
    }

    function Wait-FemReady {
        for ($i = 0; $i -lt 90; $i++) {
            Start-Sleep -Milliseconds 150
            $d = Eval-Js "(() => document.getElementById('femDeflText')?.textContent || '')()"
            if ($d -and $d -ne 'FEM...' -and $d -match 'mm') { return $true }
        }
        throw 'Timed out waiting for FEM solve'
    }

    function Save-Shot([string]$filename) {
        $dest = Join-Path $outDir $filename
        $r = Invoke-Cdp 'Page.captureScreenshot' @{ format = 'png' }
        [System.IO.File]::WriteAllBytes($dest, [Convert]::FromBase64String($r.data))
        Write-Host "Captured $dest ($((Get-Item $dest).Length) bytes)"
    }

    $null = Invoke-Cdp 'Page.enable' @{}
    $null = Invoke-Cdp 'Runtime.enable' @{}
    $null = Invoke-Cdp 'Emulation.setDeviceMetricsOverride' @{ width = 1440; height = 1080; deviceScaleFactor = 1; mobile = $false }

    $null = Invoke-Cdp 'Page.navigate' @{ url = 'http://127.0.0.1:18940/index.html' }
    $null = Wait-MeshDim '300'

    # Switch UI cleanly to English for GitHub documentation screenshots
    Eval-Js "(() => { const sl = document.getElementById('selLang'); sl.value = 'en'; sl.dispatchEvent(new Event('change', { bubbles: true })); window.scrollTo(0, 0); return 'ok'; })()" | Out-Null
    Start-Sleep -Milliseconds 250
    Save-Shot '01-studio-overview.png'

    # Design H: Heavy-Duty Gusset (200x200x40)
    Eval-Js "(() => { document.getElementById('t_pre9').click(); return 'ok'; })()" | Out-Null
    $null = Wait-MeshDim '200'
    Eval-Js "(() => { document.getElementById('btnResetCam')?.click(); window.scrollTo(0, 0); return 'ok'; })()" | Out-Null
    Start-Sleep -Milliseconds 260
    Save-Shot '02-design-h-heavy-gusset.png'

    # Design I: T-Beam K-Truss (240x194x40)
    Eval-Js "(() => { document.getElementById('t_pre10').click(); return 'ok'; })()" | Out-Null
    $null = Wait-MeshDim '240'
    Eval-Js "(() => { document.getElementById('btnResetCam')?.click(); window.scrollTo(0, 0); return 'ok'; })()" | Out-Null
    Start-Sleep -Milliseconds 260
    Save-Shot '03-design-i-tbeam-truss.png'

    # Design B: Symmetrical Bionic (300x205x50, planar inner flanges)
    Eval-Js "(() => { document.getElementById('t_pre_sym').click(); return 'ok'; })()" | Out-Null
    $null = Wait-MeshDim '300'
    Eval-Js "(() => { document.getElementById('btnResetCam')?.click(); window.scrollTo(0, 0); return 'ok'; })()" | Out-Null
    Start-Sleep -Milliseconds 260
    Save-Shot '07-design-b-symmetrical.png'

    # Print Bed 45-deg Tilted V-Pose
    Eval-Js "(() => { const el = document.getElementById('selExportOrient'); el.value = 'tilted45'; el.dispatchEvent(new Event('change', { bubbles: true })); document.getElementById('t_tabBed').click(); document.getElementById('btnResetCam')?.click(); window.scrollTo(0, 0); return 'ok'; })()" | Out-Null
    Start-Sleep -Milliseconds 300
    Save-Shot '08-printbed-45deg.png'
    Eval-Js "(() => { const el = document.getElementById('selExportOrient'); el.value = 'flat'; el.dispatchEvent(new Event('change', { bubbles: true })); document.getElementById('t_tabSingle').click(); return 'ok'; })()" | Out-Null

    # FEM Stress Analysis + Advanced Slicer Panel (Design A Reference)
    Eval-Js "(() => { document.getElementById('femDeflText').textContent = 'FEM...'; document.getElementById('btnDesignBionic').click(); document.getElementById('t_pre3').click(); document.getElementById('t_tabStress').click(); document.getElementById('btnFemModeAdv').click(); return 'ok'; })()" | Out-Null
    $null = Wait-MeshDim '300'
    $null = Wait-FemReady
    Eval-Js "(() => { document.getElementById('btnResetCam')?.click(); window.scrollTo(0, 0); return 'ok'; })()" | Out-Null
    Start-Sleep -Milliseconds 260
    Save-Shot '04-fem-stress-advanced.png'

    # Shelf Assembly view
    Eval-Js "(() => { document.getElementById('t_tabAssembly').click(); document.getElementById('btnResetCam')?.click(); window.scrollTo(0, 0); return 'ok'; })()" | Out-Null
    Start-Sleep -Milliseconds 280
    Save-Shot '05-shelf-assembly.png'

    # 1:1 SVG Drilling Template for Design H (shows 4-hole T-flange pattern & 100 mm ruler)
    $svgContent = Eval-Js "(() => { document.getElementById('t_pre10').click(); return window.__BionikStudioApi.buildDrillTemplateSvg(); })()"
    $tmpSvg = Join-Path $profileCdp 'drill_template_h.svg'
    [System.IO.File]::WriteAllText($tmpSvg, $svgContent, [System.Text.UTF8Encoding]::new($false))
    $null = Invoke-Cdp 'Page.navigate' @{ url = ('file:///' + ($tmpSvg -replace '\\','/')) }
    Start-Sleep -Milliseconds 250
    Save-Shot '06-drill-template-svg.png'

    Write-Host 'Documentation screenshots updated cleanly in docs/screenshots/.'
} finally {
    if ($edgeProc -and -not $edgeProc.HasExited) { Stop-Process -Id $edgeProc.Id -Force -ErrorAction SilentlyContinue }
    if ($srvProc -and -not $srvProc.HasExited) { Stop-Process -Id $srvProc.Id -Force -ErrorAction SilentlyContinue }
    if (Test-Path $profileCdp) { Remove-Item -Recurse -Force $profileCdp -ErrorAction SilentlyContinue }
}
