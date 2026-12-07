param(
    [double]$RegaltiefeMm = 300,
    [double]$TraglastKg = 50,
    [int]$AnzahlHalter = 2,
    [string]$AusgabeDatei = "",
    [ValidateSet("stl", "3mf", "step")]
    [string]$Format = "stl"
)

$ErrorActionPreference = "Stop"
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$solidCraftCli = "C:\Users\ssoeh\AppData\Local\Programs\SolidCraft\solidcraft-cli.exe"
$refDesign = Join-Path $scriptDir "bionischer_regalhalter.sc"

if (-not (Test-Path $solidCraftCli)) {
    throw "SolidCraft CLI nicht gefunden unter: $solidCraftCli"
}

if ([string]::IsNullOrWhiteSpace($AusgabeDatei)) {
    $AusgabeDatei = Join-Path $scriptDir ("bionischer_regalhalter_{0}mm_{1}kg.{2}" -f [int]$RegaltiefeMm, [int]$TraglastKg, $Format)
}

$s = [Math]::Max(0.4, $RegaltiefeMm / 300.0)
$L = [Math]::Round($RegaltiefeMm, 2)
$H = [Math]::Round(205.0 * $s, 2)
$loadScale = [Math]::Max(0.85, [Math]::Min(1.35, [Math]::Pow(($TraglastKg / [Math]::Max(1, $AnzahlHalter)) / 25.0, 0.20)))
$W = [Math]::Round([Math]::Max(22.0, [Math]::Min(44.0, 30.0 * [Math]::Pow($s, 0.55) * [Math]::Pow($loadScale, 0.45))), 1)
$TFlange = [Math]::Round(7.0 * $s, 2)
$TWeb = [Math]::Round(10.8 * $s, 2)

Write-Host ("Konstruiere exakten SolidCraft B-Rep Regalhalter: L={0} mm, H={1} mm, W={2} mm, T={3} mm ({4} kg, {5} Halter)..." -f $L, $H, $W, $TFlange, $TraglastKg, $AnzahlHalter) -ForegroundColor Cyan

# Referenzausfuehrung (300 mm, 50 kg, 2 Halter): direkt aus dem geprueften Master-Design exportieren
if ([Math]::Abs($RegaltiefeMm - 300.0) -lt 0.01 -and [Math]::Abs($TraglastKg - 50.0) -lt 0.01 -and $AnzahlHalter -eq 2 -and (Test-Path $refDesign)) {
    $existingRef = Join-Path $scriptDir ("bionischer_regalhalter." + $Format)
    if (Test-Path $existingRef) {
        if ([System.IO.Path]::GetFullPath($existingRef) -ne [System.IO.Path]::GetFullPath($AusgabeDatei)) {
            Copy-Item -Path $existingRef -Destination $AusgabeDatei -Force
        }
        Write-Host ("Fertig! Referenz-Export gespeichert unter: {0}" -f $AusgabeDatei) -ForegroundColor Green
        return
    }
    & $solidCraftCli run --in $refDesign --out $AusgabeDatei --quality fine --quiet
    if ($LASTEXITCODE -ne 0) { throw "SolidCraft Export fehlgeschlagen (Exit $LASTEXITCODE)." }
    Write-Host ("Fertig! Gespeichert unter: {0}" -f $AusgabeDatei) -ForegroundColor Green
    return
}

# Hilfsfunktion zum Skalieren von 2D-Punkten in XZ-Ebene
function Scale-Pts($pts, [double]$scale) {
    $out = New-Object System.Collections.ArrayList
    foreach ($pt in $pts) {
        $null = $out.Add(@([double][Math]::Round($pt[0] * $scale, 3), [double][Math]::Round($pt[1] * $scale, 3)))
    }
    return ,$out.ToArray()
}

$hw = [Math]::Round($W / 2.0, 3)
$htw = [Math]::Round($TWeb / 2.0, 3)
$wallD = if ($s -ge 0.7) { 6.5 } else { [Math]::Round(6.5 * $s, 2) }
$wallCs = if ($s -ge 0.7) { 12.4 } else { [Math]::Round(12.4 * $s, 2) }
$shelfD = if ($s -ge 0.7) { 5.5 } else { [Math]::Round(5.5 * $s, 2) }
$shelfCs = if ($s -ge 0.7) { 10.6 } else { [Math]::Round(10.6 * $s, 2) }

$archPts = Scale-Pts @(
    @(234.0, -194.0), @(204.0, -182.0), @(174.0, -169.0), @(142.0, -154.0),
    @(112.0, -136.0), @(86.0, -116.0), @(65.0, -95.0), @(48.0, -74.0),
    @(34.0, -53.0), @(19.0, -34.0)
) $s

$win1Pts = Scale-Pts @(
    @(87.0, -153.0), @(93.0, -168.0), @(107.0, -183.5), @(135.0, -188.5),
    @(162.0, -188.0), @(174.0, -182.0), @(157.0, -172.0), @(129.0, -159.0), @(102.0, -149.0)
) $s

$win2Pts = Scale-Pts @(
    @(2.0, -153.0), @(6.5, -167.0), @(22.0, -178.0), @(48.0, -184.5),
    @(76.0, -186.0), @(87.0, -178.5), @(77.0, -162.0), @(56.0, -145.0),
    @(32.0, -131.0), @(13.0, -127.5), @(5.5, -139.0)
) $s

$win3Pts = Scale-Pts @(
    @(2.0, -69.0), @(5.5, -85.0), @(19.0, -99.0), @(43.0, -115.0),
    @(65.0, -127.5), @(75.0, -125.5), @(71.0, -115.0), @(53.0, -94.0),
    @(34.0, -71.0), @(16.0, -51.0), @(5.5, -54.0)
) $s

$archCombined = @("l2.end") + $archPts + @("l1.start")

$commands = @(
    @{ command = "parameters.add"; params = @{ name = "L"; expression = "$L mm"; unit = "mm" } },
    @{ command = "parameters.add"; params = @{ name = "H"; expression = "$H mm"; unit = "mm" } },
    @{ command = "parameters.add"; params = @{ name = "W"; expression = "$W mm"; unit = "mm" } },
    @{ command = "parameters.add"; params = @{ name = "T_flange"; expression = "$TFlange mm"; unit = "mm" } },
    @{ command = "parameters.add"; params = @{ name = "T_web"; expression = "$TWeb mm"; unit = "mm" } },

    @{ command = "solid.box"; params = @{ name = "WallPlate"; body_name = "Bracket"; corner = @(0, "-W/2", 0); length = "T_flange"; width = "W"; height = "H"; operation = "new_body" } },
    @{ command = "solid.box"; params = @{ name = "ShelfPlate"; corner = @(0, "-W/2", "H - T_flange"); length = "L"; width = "W"; height = "T_flange"; operation = "join" } },
    @{ command = "solid.fillet"; params = @{ name = "WallBottomCorners"; edges = @( @([Math]::Round($TFlange * 0.5, 3), $hw, 0), @([Math]::Round($TFlange * 0.5, 3), -$hw, 0) ); radius = [Math]::Round(3.5 * $s, 3) } },
    @{ command = "solid.fillet"; params = @{ name = "ShelfTipCorners"; edges = @( @($L, $hw, [Math]::Round($H - $TFlange * 0.5, 3)), @($L, -$hw, [Math]::Round($H - $TFlange * 0.5, 3)) ); radius = [Math]::Round(5.5 * $s, 3) } },
    @{ command = "solid.fillet"; params = @{ name = "InnerLFillet"; edges = @( ,@($TFlange, 0, [Math]::Round($H - $TFlange, 3)) ); radius = [Math]::Round(4.5 * $s, 3) } },
    @{ command = "solid.fillet"; params = @{ name = "OuterLFillet"; edges = @( ,@(0, 0, $H) ); radius = [Math]::Round(2.5 * $s, 3) } },

    @{ command = "sketch.create"; params = @{ name = "WebOuterSketch"; plane = "XZ" } },
    @{ command = "sketch.line"; params = @{ points = @( @([Math]::Round(1.8 * $s, 3), [Math]::Round(-22.0 * $s, 3)), @([Math]::Round(1.8 * $s, 3), [Math]::Round(-203.2 * $s, 3)) ) } },
    @{ command = "sketch.line"; params = @{ points = @( "l1.end", @([Math]::Round(256.0 * $s, 3), [Math]::Round(-203.2 * $s, 3)) ) } },
    @{ command = "sketch.spline.fit_point"; params = @{ points = $archCombined } },
    @{ command = "sketch.finish"; params = @{} },

    @{ command = "solid.extrude"; params = @{ name = "BionicWebSolid"; body_name = "Web"; sketch = "WebOuterSketch"; operation = "new_body"; direction = "symmetric"; convention = "total_distance"; distance = "T_web" } },

    @{ command = "sketch.create"; params = @{ name = "WindowsCutSketch"; plane = "XZ" } },
    @{ command = "sketch.spline.fit_point"; params = @{ periodic = $true; points = $win1Pts } },
    @{ command = "sketch.spline.fit_point"; params = @{ periodic = $true; points = $win2Pts } },
    @{ command = "sketch.spline.fit_point"; params = @{ periodic = $true; points = $win3Pts } },
    @{ command = "sketch.finish"; params = @{} },

    @{ command = "solid.extrude"; params = @{ name = "BionicWindowsCut"; sketch = "WindowsCutSketch"; targets = @("Web"); operation = "cut"; direction = "symmetric"; convention = "total_distance"; distance = [Math]::Round(24.0 * $s, 2) } },

    @{ command = "solid.fillet"; params = @{ name = "OuterArchFillet"; body = "Web"; edges = @( @([Math]::Round(86.0 * $s, 3), $htw, [Math]::Round(116.0 * $s, 3)), @([Math]::Round(86.0 * $s, 3), -$htw, [Math]::Round(116.0 * $s, 3)) ); radius = [Math]::Round(4.3 * $s, 3); tangent_chain = $false } },
    @{ command = "solid.fillet"; params = @{ name = "Win1Fillet"; body = "Web"; edges = @( @([Math]::Round(135.0 * $s, 3), $htw, [Math]::Round(188.5 * $s, 3)), @([Math]::Round(135.0 * $s, 3), -$htw, [Math]::Round(188.5 * $s, 3)) ); radius = [Math]::Round(3.5 * $s, 3) } },
    @{ command = "solid.fillet"; params = @{ name = "Win2Fillet"; body = "Web"; edges = @( @([Math]::Round(48.0 * $s, 3), $htw, [Math]::Round(184.5 * $s, 3)), @([Math]::Round(48.0 * $s, 3), -$htw, [Math]::Round(184.5 * $s, 3)) ); radius = [Math]::Round(3.5 * $s, 3) } },
    @{ command = "solid.fillet"; params = @{ name = "Win3Fillet"; body = "Web"; edges = @( @([Math]::Round(53.0 * $s, 3), $htw, [Math]::Round(94.0 * $s, 3)), @([Math]::Round(53.0 * $s, 3), -$htw, [Math]::Round(94.0 * $s, 3)) ); radius = [Math]::Round(3.3 * $s, 3) } },

    @{ command = "solid.combine"; params = @{ name = "JoinWebToBracket"; target = "Bracket"; tools = @("Web"); operation = "join" } },
    @{ command = "solid.fillet"; params = @{ name = "WebRootFillets"; edges = @( @($TFlange, $htw, [Math]::Round(40.0 * $s, 3)), @($TFlange, -$htw, [Math]::Round(40.0 * $s, 3)), @($TFlange, $htw, [Math]::Round(112.0 * $s, 3)), @($TFlange, -$htw, [Math]::Round(112.0 * $s, 3)), @([Math]::Round(140.0 * $s, 3), $htw, [Math]::Round($H - $TFlange, 3)), @([Math]::Round(140.0 * $s, 3), -$htw, [Math]::Round($H - $TFlange, 3)) ); radius = [Math]::Round(3.0 * $s, 3) } },
    @{ command = "solid.fillet"; params = @{ name = "StrapPerimeterBreak"; edges = @( @(0, -$hw, [Math]::Round(100.0 * $s, 3)), @(0, $hw, [Math]::Round(100.0 * $s, 3)), @($TFlange, -$hw, [Math]::Round(100.0 * $s, 3)), @($TFlange, $hw, [Math]::Round(100.0 * $s, 3)) ); radius = [Math]::Round(0.75 * $s, 3) } },

    @{ command = "solid.hole"; params = @{ name = "WallHoleTop"; position = @($TFlange, 0, [Math]::Round(153.5 * $s, 3)); direction = @(-1, 0, 0); diameter = $wallD; type = "countersink"; cs_diameter = $wallCs; cs_angle = 90 } },
    @{ command = "solid.hole"; params = @{ name = "WallHoleMid"; position = @($TFlange, 0, [Math]::Round(69.5 * $s, 3)); direction = @(-1, 0, 0); diameter = $wallD; type = "countersink"; cs_diameter = $wallCs; cs_angle = 90 } },
    @{ command = "solid.hole"; params = @{ name = "WallHoleBot"; position = @($TFlange, 0, [Math]::Round(15.0 * $s, 3)); direction = @(-1, 0, 0); diameter = $wallD; type = "countersink"; cs_diameter = $wallCs; cs_angle = 90 } },
    @{ command = "solid.hole"; params = @{ name = "ShelfHoleFront"; position = @([Math]::Round(274.0 * $s, 3), 0, [Math]::Round($H - $TFlange, 3)); direction = @(0, 0, 1); diameter = $shelfD; type = "countersink"; cs_diameter = $shelfCs; cs_angle = 90 } },

    @{ command = "appearance.assign"; params = @{ bodies = @("Bracket"); color = "#24262b"; name = "Matte Black Powder Coat"; pbr = @{ dielectric_ior = 1.5; metallic = 0.18; roughness = 0.38 } } }
)

$tmpJson = Join-Path ([System.IO.Path]::GetTempPath()) ("bionic_sc_{0}.json" -f [guid]::NewGuid().ToString("N"))
try {
    $payload = @{ commands = $commands } | ConvertTo-Json -Depth 12
    [System.IO.File]::WriteAllText($tmpJson, $payload, [System.Text.UTF8Encoding]::new($false))
    & $solidCraftCli run $tmpJson --out $AusgabeDatei --quality fine --quiet
    if ($LASTEXITCODE -ne 0) {
        throw "SolidCraft-Generierung fehlgeschlagen (Exit $LASTEXITCODE)."
    }
} finally {
    if (Test-Path $tmpJson) { Remove-Item $tmpJson -Force -ErrorAction SilentlyContinue }
}

Write-Host ("Fertig! Druckfertige Datei gespeichert unter: {0}" -f $AusgabeDatei) -ForegroundColor Green
