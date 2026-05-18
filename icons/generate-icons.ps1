# Generates Geet extension icons (16, 48, 128 px) using System.Drawing
Add-Type -AssemblyName System.Drawing

$sizes = @(16, 48, 128)
$outDir = Split-Path -Parent $MyInvocation.MyCommand.Path

foreach ($size in $sizes) {
    $bmp      = New-Object System.Drawing.Bitmap($size, $size)
    $gfx      = [System.Drawing.Graphics]::FromImage($bmp)
    $gfx.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias

    # Rounded-square background gradient (blue → green)
    $rect     = New-Object System.Drawing.Rectangle(0, 0, $size, $size)
    $brush    = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
                    $rect,
                    [System.Drawing.Color]::FromArgb(255, 26, 115, 232),
                    [System.Drawing.Color]::FromArgb(255, 52, 168, 83),
                    [System.Drawing.Drawing2D.LinearGradientMode]::ForwardDiagonal)

    $radius   = [int]($size * 0.22)
    $path     = New-Object System.Drawing.Drawing2D.GraphicsPath
    $path.AddArc(0, 0, $radius * 2, $radius * 2, 180, 90)
    $path.AddArc($size - $radius * 2, 0, $radius * 2, $radius * 2, 270, 90)
    $path.AddArc($size - $radius * 2, $size - $radius * 2, $radius * 2, $radius * 2, 0, 90)
    $path.AddArc(0, $size - $radius * 2, $radius * 2, $radius * 2, 90, 90)
    $path.CloseFigure()
    $gfx.FillPath($brush, $path)

    # Microphone body (white)
    $micW     = [int]($size * 0.28)
    $micH     = [int]($size * 0.38)
    $micX     = [int](($size - $micW) / 2)
    $micY     = [int]($size * 0.14)
    $micR     = [int]($micW / 2)
    $whiteBrush = [System.Drawing.Brushes]::White

    $micPath  = New-Object System.Drawing.Drawing2D.GraphicsPath
    $micPath.AddArc($micX, $micY, $micW, $micW, 180, 180)
    $micPath.AddLine($micX + $micW, $micY + $micW / 2, $micX + $micW, $micY + $micH - $micR)
    $micPath.AddArc($micX, $micY + $micH - $micW, $micW, $micW, 0, 180)
    $micPath.CloseFigure()
    $gfx.FillPath($whiteBrush, $micPath)

    # Stand arc
    $pen      = New-Object System.Drawing.Pen([System.Drawing.Color]::White, [float]([Math]::Max(1, $size * 0.07)))
    $pen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
    $pen.EndCap   = [System.Drawing.Drawing2D.LineCap]::Round
    $arcSize  = [int]($size * 0.44)
    $arcX     = [int](($size - $arcSize) / 2)
    $arcY     = [int]($micY + $micH - $arcSize * 0.3)
    $gfx.DrawArc($pen, $arcX, $arcY, $arcSize, $arcSize, 0, 180)

    # Vertical line under stand
    $lineX    = [int]($size / 2)
    $lineTop  = [int]($arcY + $arcSize / 2)
    $lineBot  = [int]($size * 0.92)
    $gfx.DrawLine($pen, $lineX, $lineTop, $lineX, $lineBot)

    # Base line
    $baseW    = [int]($size * 0.36)
    $baseX    = [int](($size - $baseW) / 2)
    $gfx.DrawLine($pen, $baseX, $lineBot, $baseX + $baseW, $lineBot)

    $pen.Dispose()
    $brush.Dispose()
    $path.Dispose()
    $micPath.Dispose()
    $gfx.Dispose()

    $outPath  = Join-Path $outDir "icon${size}.png"
    $bmp.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Png)
    $bmp.Dispose()
    Write-Host "Created $outPath"
}

Write-Host "All icons generated."
