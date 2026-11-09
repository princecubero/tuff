Add-Type -AssemblyName System.Drawing
foreach ($size in @(192,512)) {
  $bitmap = New-Object System.Drawing.Bitmap($size,$size)
  $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
  $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $graphics.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
  $graphics.Clear([System.Drawing.ColorTranslator]::FromHtml('#e5ddf4'))
  $font = New-Object System.Drawing.Font('Arial',($size * 0.29),[System.Drawing.FontStyle]::Bold,[System.Drawing.GraphicsUnit]::Pixel)
  $brush = New-Object System.Drawing.SolidBrush([System.Drawing.ColorTranslator]::FromHtml('#28332e'))
  $format = New-Object System.Drawing.StringFormat
  $format.Alignment = [System.Drawing.StringAlignment]::Center
  $format.LineAlignment = [System.Drawing.StringAlignment]::Center
  $rect = New-Object System.Drawing.RectangleF(0,0,$size,$size)
  $graphics.DrawString('tuff',$font,$brush,$rect,$format)
  $bitmap.Save((Join-Path $PWD "public/icon-$size.png"),[System.Drawing.Imaging.ImageFormat]::Png)
  if ($size -eq 512) { $bitmap.Save((Join-Path $PWD 'public/icon-maskable-512.png'),[System.Drawing.Imaging.ImageFormat]::Png) }
  $graphics.Dispose(); $bitmap.Dispose(); $font.Dispose(); $brush.Dispose(); $format.Dispose()
}
