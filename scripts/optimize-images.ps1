# optimize-images.ps1 — แปลงภาพต้นฉบับจาก /a1 และ /a2 เป็น WebP (q=80, max 1600px, ลบ metadata)
# ใช้ Headless Chrome <canvas> ที่มีอยู่แล้วบนเครื่อง (ไม่ต้องติดตั้ง Python/Node/ImageMagick เพิ่ม)
# วิธีใช้: powershell -ExecutionPolicy Bypass -File scripts\optimize-images.ps1
$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$chrome = "C:\Program Files\Google\Chrome\Application\chrome.exe"
if (-not (Test-Path $chrome)) {
  throw "ไม่พบ Google Chrome ที่ $chrome"
}

$jobs = @(
  @{ src = "a1\หน้าร้าน.jpg";          dst = "images\cafes\a1\front.webp";      max = 1600; q = 0.80; blurRect = @(1215, 782, 48, 48) }
  @{ src = "a1\บรรยากาศภายในร้าน.jpg"; dst = "images\cafes\a1\gallery.webp";    max = 1600; q = 0.80 }
  @{ src = "a1\รูปน้ำ.jpg";            dst = "images\cafes\a1\drinks.webp";     max = 1600; q = 0.80 }
  @{ src = "a1\เมนูเด่น 1.jpg";        dst = "images\cafes\a1\signature.webp";  max = 1600; q = 0.80 }
  @{ src = "a1\ภายในร้าน.jpg";         dst = "images\cafes\a1\interior.webp";   max = 1600; q = 0.80; filter = "brightness(1.09) contrast(0.97)" }
  @{ src = "a1\บรรยากาศ.jpg";          dst = "images\cafes\a1\latte.webp";      max = 1600; q = 0.80; crop = @(0, 560, 1206, 625) }
  @{ src = "a2\รูปหน้าร้าน.jpg";       dst = "images\cafes\a2\front.webp";      max = 1600; q = 0.80 }
  @{ src = "a2\น้ำ+ขนม.jpg";           dst = "images\cafes\a2\latte-flan.webp"; max = 1600; q = 0.80 }
  @{ src = "a2\รูปขนม.jpg";            dst = "images\cafes\a2\cake.webp";       max = 1600; q = 0.80 }
  @{ src = "a2\น้ำ.jpg";               dst = "images\cafes\a2\frappe-boat.webp";max = 1600; q = 0.80 }
  @{ src = "a2\คนถือน้ำ.jpg";          dst = "images\cafes\a2\matcha.webp";     max = 1600; q = 0.80 }
)

$tmpDir = Join-Path $env:TEMP "coffee-in-tani-opt"
New-Item -ItemType Directory -Force -Path $tmpDir | Out-Null

$totalBefore = 0
$totalAfter = 0

foreach ($j in $jobs) {
  $srcPath = Join-Path $root $j.src
  $dstPath = Join-Path $root $j.dst
  if (-not (Test-Path $srcPath)) { throw "ไม่พบไฟล์ต้นฉบับ: $srcPath" }

  New-Item -ItemType Directory -Force -Path (Split-Path -Parent $dstPath) | Out-Null

  $bytes = [IO.File]::ReadAllBytes($srcPath)
  $totalBefore += $bytes.Length
  $b64In = [Convert]::ToBase64String($bytes)

  $cropJson = if ($j.crop) { ConvertTo-Json $j.crop -Compress } else { "null" }
  $blurJson = if ($j.blurRect) { ConvertTo-Json $j.blurRect -Compress } else { "null" }
  $filterStr = if ($j.filter) { $j.filter } else { "" }

  $html = @"
<!doctype html><html><body><script>
const img = new Image();
img.onload = () => {
  const crop = $cropJson;
  const blurRect = $blurJson;
  const maxEdge = $($j.max);
  const quality = $($j.q);
  const filterStr = "$filterStr";

  const sx = crop ? crop[0] : 0;
  const sy = crop ? crop[1] : 0;
  const sw = crop ? crop[2] : img.naturalWidth;
  const sh = crop ? crop[3] : img.naturalHeight;

  const scale = Math.min(1, maxEdge / Math.max(sw, sh));
  const dw = Math.round(sw * scale);
  const dh = Math.round(sh * scale);

  const canvas = document.createElement("canvas");
  canvas.width = dw;
  canvas.height = dh;
  const ctx = canvas.getContext("2d");
  if (filterStr) ctx.filter = filterStr;
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, dw, dh);
  ctx.filter = "none";

  if (blurRect) {
    const [bx, by, bw, bh] = blurRect;
    const dx = Math.round((bx - sx) * scale);
    const dy = Math.round((by - sy) * scale);
    const dwr = Math.round(bw * scale);
    const dhr = Math.round(bh * scale);
    const pad = 16;
    const tmp = document.createElement("canvas");
    tmp.width = dwr + pad * 2;
    tmp.height = dhr + pad * 2;
    const tctx = tmp.getContext("2d");
    tctx.filter = "blur(8px)";
    tctx.drawImage(canvas, dx - pad, dy - pad, tmp.width, tmp.height, 0, 0, tmp.width, tmp.height);
    ctx.save();
    ctx.beginPath();
    ctx.rect(dx, dy, dwr, dhr);
    ctx.clip();
    ctx.drawImage(tmp, dx - pad, dy - pad);
    ctx.restore();
  }

  const dataUrl = canvas.toDataURL("image/webp", quality);
  const pre = document.createElement("pre");
  pre.id = "OUT";
  pre.textContent = JSON.stringify({ w: dw, h: dh, origW: img.naturalWidth, origH: img.naturalHeight, b64: dataUrl.split(",")[1] });
  document.body.appendChild(pre);
};
img.src = "data:image/jpeg;base64,$b64In";
</script></body></html>
"@

  $inHtml = Join-Path $tmpDir "job.html"
  $outDom = Join-Path $tmpDir "dom.html"
  $errTxt = Join-Path $tmpDir "err.txt"
  [IO.File]::WriteAllText($inHtml, $html, [Text.Encoding]::UTF8)

  $uri = "file:///" + ($inHtml -replace "\\", "/")
  Start-Process -FilePath $chrome -ArgumentList "--headless=new","--no-sandbox","--disable-gpu","--virtual-time-budget=4000","--dump-dom",$uri -RedirectStandardOutput $outDom -RedirectStandardError $errTxt -NoNewWindow -Wait

  $dom = [IO.File]::ReadAllText($outDom, [Text.Encoding]::UTF8)
  if ($dom -notmatch '<pre id="OUT">([\s\S]*?)</pre>') {
    throw "แปลงภาพไม่สำเร็จ: $($j.src)"
  }
  $res = [System.Net.WebUtility]::HtmlDecode($Matches[1]) | ConvertFrom-Json
  $outBytes = [Convert]::FromBase64String($res.b64)
  [IO.File]::WriteAllBytes($dstPath, $outBytes)
  $totalAfter += $outBytes.Length

  Write-Output ("OK | {0} ({1}x{2}, {3} KB) -> {4} ({5}x{6}, {7} KB)" -f $j.src, $res.origW, $res.origH, [math]::Round($bytes.Length/1KB,1), $j.dst, $res.w, $res.h, [math]::Round($outBytes.Length/1KB,1))
}

Remove-Item -Recurse -Force $tmpDir -ErrorAction SilentlyContinue
Write-Output ("TOTAL | {0} KB -> {1} KB ({2} MB)" -f [math]::Round($totalBefore/1KB,1), [math]::Round($totalAfter/1KB,1), [math]::Round($totalAfter/1MB,2))
