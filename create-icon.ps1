Add-Type -AssemblyName System.Drawing
$target = Join-Path $PSScriptRoot 'reality-builder.ico'
$sizes = @(16, 24, 32, 48, 64, 128, 256)
$images = foreach ($size in $sizes) {
    $bmp = [Drawing.Bitmap]::new($size, $size)
    $canvas = [Drawing.Graphics]::FromImage($bmp)
    $canvas.SmoothingMode = [Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $canvas.ScaleTransform($size / 256.0, $size / 256.0)
    $orange = [Drawing.ColorTranslator]::FromHtml('#FF9350')
    $white = [Drawing.ColorTranslator]::FromHtml('#F7F2E6')
    $dark = [Drawing.ColorTranslator]::FromHtml('#19211D')
    $green = [Drawing.ColorTranslator]::FromHtml('#4F694F')
    $bg = [Drawing.SolidBrush]::new($dark)
    $land = [Drawing.SolidBrush]::new($green)
    $stroke = [Drawing.Pen]::new($orange, 11)
    $house = [Drawing.Pen]::new($white, 11)
    $stroke.LineJoin = $house.LineJoin = [Drawing.Drawing2D.LineJoin]::Round
    $rounded = [Drawing.Drawing2D.GraphicsPath]::new()
    $rounded.AddArc(8,8,54,54,180,90)
    $rounded.AddArc(194,8,54,54,270,90)
    $rounded.AddArc(194,194,54,54,0,90)
    $rounded.AddArc(8,194,54,54,90,90)
    $rounded.CloseFigure()
    $canvas.FillPath($bg, $rounded)
    $plot = [Drawing.Point[]]@([Drawing.Point]::new(38,157),[Drawing.Point]::new(128,108),[Drawing.Point]::new(218,157),[Drawing.Point]::new(128,208))
    $canvas.FillPolygon($land, $plot)
    $canvas.DrawPolygon($stroke, $plot)
    $outline = [Drawing.Point[]]@([Drawing.Point]::new(79,106),[Drawing.Point]::new(128,57),[Drawing.Point]::new(177,106),[Drawing.Point]::new(164,106),[Drawing.Point]::new(164,151),[Drawing.Point]::new(92,151),[Drawing.Point]::new(92,106))
    $canvas.DrawPolygon($house, $outline)
    $canvas.DrawLine($house, 128, 131, 128, 150)
    $buffer = [IO.MemoryStream]::new()
    $bmp.Save($buffer, [Drawing.Imaging.ImageFormat]::Png)
    [pscustomobject]@{ Size = $size; Bytes = $buffer.ToArray() }
    foreach ($item in @($buffer,$rounded,$house,$stroke,$land,$bg,$canvas,$bmp)) { $item.Dispose() }
}
$stream = [IO.File]::Create($target)
$writer = [IO.BinaryWriter]::new($stream)
try {
    $writer.Write([uint16]0)
    $writer.Write([uint16]1)
    $writer.Write([uint16]$images.Count)
    $offset = 6 + 16 * $images.Count
    foreach ($image in $images) {
        $writer.Write([byte]($image.Size % 256))
        $writer.Write([byte]($image.Size % 256))
        $writer.Write([uint16]0)
        $writer.Write([uint16]1)
        $writer.Write([uint16]32)
        $writer.Write([uint32]$image.Bytes.Length)
        $writer.Write([uint32]$offset)
        $offset += $image.Bytes.Length
    }
    foreach ($image in $images) { $writer.Write([byte[]]$image.Bytes) }
} finally { $writer.Dispose() }