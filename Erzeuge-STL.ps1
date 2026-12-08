param(
    [ValidateRange(120, 600)]
    [double]$RegaltiefeMm = 300,
    [ValidateRange(1, 500)]
    [double]$TraglastKg = 50,
    [ValidateRange(2, 12)]
    [int]$AnzahlHalter = 2,
    [ValidateRange(0.25, 3.0)]
    [double]$StepMm = 0.48,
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
$p.ComputeAdaptive()

if ([string]::IsNullOrWhiteSpace($AusgabeDatei)) {
    $AusgabeDatei = Join-Path $scriptDir ("bionischer_regalhalter_{0}mm_{1}kg.stl" -f [int]$RegaltiefeMm, [int]$TraglastKg)
}

Write-Host ("Konstruiere echten 3D-skulpturierten bionischen Regalhalter v2.2 (L={0}mm, H={1}mm, B={2}mm, T={3}mm, Voxel={4}mm)..." -f $p.L, $p.H, $p.B, $p.TPlate, $StepMm) -ForegroundColor Cyan
[BionicShelfGenerator.MeshGenerator3D]::GenerateAll($p, $StepMm, $AusgabeDatei, $Ausgabe3mf, $PreviewPng, $Control4ViewPng)
Write-Host ("Fertig! STL gespeichert unter: {0}" -f $AusgabeDatei) -ForegroundColor Green
if (-not [string]::IsNullOrWhiteSpace($Ausgabe3mf)) { Write-Host ("3MF gespeichert unter: {0}" -f $Ausgabe3mf) -ForegroundColor Green }
if (-not [string]::IsNullOrWhiteSpace($PreviewPng)) { Write-Host ("Preview gespeichert unter: {0}" -f $PreviewPng) -ForegroundColor Green }
if (-not [string]::IsNullOrWhiteSpace($Control4ViewPng)) { Write-Host ("4-Ansichten-Kontrollbild gespeichert unter: {0}" -f $Control4ViewPng) -ForegroundColor Green }
