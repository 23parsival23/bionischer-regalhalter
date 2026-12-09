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
$p.MirrorZ = $SpiegelnRechts.IsPresent
$p.WallScrewD = $WandSchraubeMm
$p.ShelfScrewD = $RegalSchraubeMm
$p.ComputeAdaptive()

if ($BeideSeiten.IsPresent) {
    $baseStl = if ([string]::IsNullOrWhiteSpace($AusgabeDatei)) {
        Join-Path $scriptDir ("bionischer_regalhalter_{0}mm_{1}kg" -f [int]$RegaltiefeMm, [int]$TraglastKg)
    } else {
        $AusgabeDatei -replace '\.stl$', ''
    }
    $stlL = "$baseStl" + "_L.stl"
    $stlR = "$baseStl" + "_R.stl"
    $mfBase = if ([string]::IsNullOrWhiteSpace($Ausgabe3mf)) { "" } else { $Ausgabe3mf -replace '\.3mf$', '' }
    $mfL = if ($mfBase) { "$mfBase" + "_L.3mf" } else { "" }
    $mfR = if ($mfBase) { "$mfBase" + "_R.3mf" } else { "" }

    $p.MirrorZ = $false
    Write-Host ("Konstruiere Paar-Teil Links (L={0}mm, H={1}mm, Flansch={2}mm)..." -f $p.L, $p.H, $p.BFlange) -ForegroundColor Cyan
    [BionicShelfGenerator.MeshGenerator3D]::GenerateAll($p, $StepMm, $stlL, $mfL, $PreviewPng, $Control4ViewPng)

    $p.MirrorZ = $true
    Write-Host ("Konstruiere Paar-Teil Rechts gespiegelt (L={0}mm, H={1}mm, Flansch={2}mm)..." -f $p.L, $p.H, $p.BFlange) -ForegroundColor Cyan
    [BionicShelfGenerator.MeshGenerator3D]::GenerateAll($p, $StepMm, $stlR, $mfR, "", "")

    Write-Host ("Fertig! Paar gespeichert: {0} & {1}" -f $stlL, $stlR) -ForegroundColor Green
    return
}

if ([string]::IsNullOrWhiteSpace($AusgabeDatei)) {
    $side = if ($p.MirrorZ) { "R" } else { "L" }
    $AusgabeDatei = Join-Path $scriptDir ("bionischer_regalhalter_{0}mm_{1}_{2}kg.stl" -f [int]$RegaltiefeMm, $side, [int]$TraglastKg)
}

Write-Host ("Konstruiere bionischen Regalhalter v2.6 ({0}, L={1}mm, H={2}mm, Flansch={3}mm, Wand={4}mm, Regal={5}mm, Voxel={6}mm)..." -f $(if ($p.MirrorZ) { "Rechts" } else { "Links" }), $p.L, $p.H, $p.BFlange, $p.WallScrewD, $p.ShelfScrewD, $StepMm) -ForegroundColor Cyan
[BionicShelfGenerator.MeshGenerator3D]::GenerateAll($p, $StepMm, $AusgabeDatei, $Ausgabe3mf, $PreviewPng, $Control4ViewPng)
Write-Host ("Fertig! STL gespeichert unter: {0}" -f $AusgabeDatei) -ForegroundColor Green
if (-not [string]::IsNullOrWhiteSpace($Ausgabe3mf)) { Write-Host ("3MF gespeichert unter: {0}" -f $Ausgabe3mf) -ForegroundColor Green }
if (-not [string]::IsNullOrWhiteSpace($PreviewPng)) { Write-Host ("Preview gespeichert unter: {0}" -f $PreviewPng) -ForegroundColor Green }
if (-not [string]::IsNullOrWhiteSpace($Control4ViewPng)) { Write-Host ("4-Ansichten-Kontrollbild gespeichert unter: {0}" -f $Control4ViewPng) -ForegroundColor Green }
