<#
  Re-encodes the approved Pexels photos for the mock data:
  - blurs small third-party brand text (regions listed below),
  - strips all metadata (EXIF/IPTC/XMP/JUMBF) by redrawing into a fresh bitmap,
  - caps width at 1600 px, JPEG quality 80, shrinks until <= 250 KB.
  Usage: pwsh scripts/process-images.ps1 -Source <folder with ci_NN-*.jpg> -Dest webapp/localService/mockdata/images
#>
param(
	[Parameter(Mandatory)] [string] $Source,
	[string] $Dest = "webapp/localService/mockdata/images",
	[int] $MaxKB = 250
)
Add-Type -AssemblyName System.Drawing

# source file -> output name, blur regions (x, y, w, h) in source pixels
$map = [ordered]@{
	"ci_01-pickup-white.jpg"        = @{ Out = "vehicle-side-white.jpg";    Blur = @(@(205,426,80,22), @(900,452,90,24)) }
	"ci_02-pickup-vintage.jpg"      = @{ Out = "vehicle-side-vintage.jpg";  Blur = @(,@(885,1205,50,22)) }
	"ci_03-tire-tread.jpg"          = @{ Out = "tire-tread.jpg";            Blur = @() }
	"ci_04-bumper-damage.jpg"       = @{ Out = "vehicle-bumper-damage.jpg"; Blur = @() }
	"ci_05-dashboard-odometer.jpg"  = @{ Out = "vehicle-dashboard.jpg";     Blur = @() }
	"ci_07-bottling-line.jpg"       = @{ Out = "bottling-line.jpg";         Blur = @(@(1020,368,50,35), @(630,440,45,40), @(1045,596,80,26), @(750,200,50,30)) }
	"ci_08-machine-detail.jpg"      = @{ Out = "machine-detail.jpg";        Blur = @() }
	"ci_09-pallets-warehouse.jpg"   = @{ Out = "warehouse-pallets.jpg";     Blur = @() }
	"ci_11-pickup-light.jpg"        = @{ Out = "vehicle-side-light.jpg";    Blur = @(,@(295,962,80,16)) }
	"ci_12-pickup-yellow.jpg"       = @{ Out = "vehicle-side-yellow.jpg";   Blur = @(,@(432,262,55,30)) }
}

$jpeg = [Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object MimeType -eq "image/jpeg"
New-Item -ItemType Directory -Force $Dest | Out-Null
$destFull = (Resolve-Path $Dest).Path

function Blur-Region($bmp, $x, $y, $w, $h) {
	$small = New-Object Drawing.Bitmap ([Math]::Max(1, [int]($w / 8))), ([Math]::Max(1, [int]($h / 8)))
	$g = [Drawing.Graphics]::FromImage($small)
	$g.InterpolationMode = "HighQualityBicubic"
	$g.DrawImage($bmp, (New-Object Drawing.Rectangle 0, 0, $small.Width, $small.Height), (New-Object Drawing.Rectangle $x, $y, $w, $h), "Pixel")
	$g.Dispose()
	$g = [Drawing.Graphics]::FromImage($bmp)
	$g.InterpolationMode = "Bilinear"
	$g.DrawImage($small, (New-Object Drawing.Rectangle $x, $y, $w, $h))
	$g.Dispose(); $small.Dispose()
}

foreach ($src in $map.Keys) {
	$cfg = $map[$src]
	$orig = [Drawing.Image]::FromFile((Join-Path $Source $src))
	$base = New-Object Drawing.Bitmap $orig.Width, $orig.Height
	$g = [Drawing.Graphics]::FromImage($base); $g.DrawImage($orig, 0, 0, $orig.Width, $orig.Height); $g.Dispose()
	$orig.Dispose()
	foreach ($r in $cfg.Blur) { Blur-Region $base $r[0] $r[1] $r[2] $r[3] }

	$width = [Math]::Min(1600, $base.Width)
	$outPath = Join-Path $destFull $cfg.Out
	do {
		$height = [int]($base.Height * $width / $base.Width)
		$out = New-Object Drawing.Bitmap $width, $height
		$g = [Drawing.Graphics]::FromImage($out)
		$g.InterpolationMode = "HighQualityBicubic"
		$g.DrawImage($base, 0, 0, $width, $height); $g.Dispose()
		$ep = New-Object Drawing.Imaging.EncoderParameters 1
		$ep.Param[0] = New-Object Drawing.Imaging.EncoderParameter ([Drawing.Imaging.Encoder]::Quality), 80L
		$out.Save($outPath, $jpeg, $ep); $out.Dispose()
		$kb = (Get-Item $outPath).Length / 1KB
		$width = [int]($width * 0.9)
	} while ($kb -gt $MaxKB -and $width -gt 640)
	$base.Dispose()
	"{0} -> {1}  {2} KB" -f $src, $cfg.Out, [math]::Round($kb)
}
