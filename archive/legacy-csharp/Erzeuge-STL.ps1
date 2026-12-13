param(
    [ValidateRange(120, 600)]
    [double]$RegaltiefeMm = 300,
    [ValidateRange(1, 500)]
    [double]$TraglastKg = 50,
    [ValidateRange(2, 12)]
    [int]$AnzahlHalter = 2,
    [ValidateRange(2.5, 10.0)]
    [double]$WandSchraubeMm = 4.0,
    [ValidateRange(2.0, 8.0)]
    [double]$RegalSchraubeMm = 2.5,
    [ValidateSet("bionic", "topology", "compact")]
    [string]$Design = "bionic",
    [switch]$SpiegelnRechts,
    [switch]$BeideSeiten,
    [ValidateRange(0.25, 3.0)]
    [double]$StepMm = 0.50,
    [string]$AusgabeDatei = "",
    [string]$Ausgabe3mf = "",
    [string]$PreviewPng = "",
    [string]$Control4ViewPng = ""
)

$ErrorActionPreference = "Stop"
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path

Add-Type -ReferencedAssemblies "System.Drawing.dll", "System.IO.Compression.dll", "System.IO.Compression.FileSystem.dll" -Path `
    (Join-Path $scriptDir "BionicCore.cs"), `
    (Join-Path $scriptDir "MeshGenerator3D.cs")

$p = New-Object BionicShelfGenerator.BracketParams
$p.ShelfDepthMm = $RegaltiefeMm
$p.TargetLoadKg = $TraglastKg
$p.BracketCount = $AnzahlHalter
$p.DesignType = $Design
$p.MirrorZ = $SpiegelnRechts.IsPresent
$p.WallScrewD = $WandSchraubeMm
$p.ShelfScrewD = $RegalSchraubeMm
$p.ComputeAdaptive()

$designPrefix = if ($p.IsCompact()) { "kompakt_topologie_regalhalter" } elseif ($p.IsTopology()) { "topologie_regalhalter" } else { "bionischer_regalhalter" }

if ($BeideSeiten.IsPresent) {
    $baseStl = if ([string]::IsNullOrWhiteSpace($AusgabeDatei)) {
        Join-Path $scriptDir ("{0}_{1}mm_{2}kg" -f $designPrefix, [int]$RegaltiefeMm, [int]$TraglastKg)
    } else {
        $AusgabeDatei -replace '\.stl$', ''
    }
    $stlL = "$baseStl" + "_L.stl"
    $stlR = "$baseStl" + "_R.stl"
    $mfBase = if ([string]::IsNullOrWhiteSpace($Ausgabe3mf)) { "" } else { $Ausgabe3mf -replace '\.3mf$', '' }
    $mfL = if ($mfBase) { "$mfBase" + "_L.3mf" } else { "" }
    $mfR = if ($mfBase) { "$mfBase" + "_R.3mf" } else { "" }

    $p.MirrorZ = $false
    Write-Host ("Konstruiere Paar-Teil Links ({0}, L={1}mm, H={2}mm, Flansch={3}mm)..." -f $Design, $p.L, $p.H, $p.BFlange) -ForegroundColor Cyan
    [BionicShelfGenerator.MeshGenerator3D]::GenerateAll($p, $StepMm, $stlL, $mfL, $PreviewPng, $Control4ViewPng)

    $p.MirrorZ = $true
    Write-Host ("Konstruiere Paar-Teil Rechts gespiegelt ({0}, L={1}mm, H={2}mm, Flansch={3}mm)..." -f $Design, $p.L, $p.H, $p.BFlange) -ForegroundColor Cyan
    [BionicShelfGenerator.MeshGenerator3D]::GenerateAll($p, $StepMm, $stlR, $mfR, "", "")

    Write-Host ("Fertig! Paar gespeichert: {0} & {1}" -f $stlL, $stlR) -ForegroundColor Green
    return
}

if ([string]::IsNullOrWhiteSpace($AusgabeDatei)) {
    $side = if ($p.MirrorZ) { "R" } else { "L" }
    $AusgabeDatei = Join-Path $scriptDir ("{0}_{1}mm_{2}_{3}kg.stl" -f $designPrefix, [int]$RegaltiefeMm, $side, [int]$TraglastKg)
}

Write-Host ("Konstruiere Regalhalter v3.0 ({0}, {1}, L={2}mm, H={3}mm, Flansch={4}mm, Wand={5}mm, Regal={6}mm, Voxel={7}mm)..." -f $Design, $(if ($p.MirrorZ) { "Rechts" } else { "Links" }), $p.L, $p.H, $p.BFlange, $p.WallScrewD, $p.ShelfScrewD, $StepMm) -ForegroundColor Cyan
[BionicShelfGenerator.MeshGenerator3D]::GenerateAll($p, $StepMm, $AusgabeDatei, $Ausgabe3mf, $PreviewPng, $Control4ViewPng)
Write-Host ("Fertig! STL gespeichert unter: {0}" -f $AusgabeDatei) -ForegroundColor Green
if (-not [string]::IsNullOrWhiteSpace($Ausgabe3mf)) { Write-Host ("3MF gespeichert unter: {0}" -f $Ausgabe3mf) -ForegroundColor Green }
if (-not [string]::IsNullOrWhiteSpace($PreviewPng)) { Write-Host ("Preview gespeichert unter: {0}" -f $PreviewPng) -ForegroundColor Green }
if (-not [string]::IsNullOrWhiteSpace($Control4ViewPng)) { Write-Host ("4-Ansichten-Kontrollbild gespeichert unter: {0}" -f $Control4ViewPng) -ForegroundColor Green }
