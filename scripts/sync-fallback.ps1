# sync-fallback.ps1 — สร้าง data/cafes-fallback.js จาก data/cafes.json อัตโนมัติ
# วิธีใช้: คลิกขวา Run with PowerShell หรือรันในโฟลเดอร์โปรเจกต์
$root = Split-Path -Parent $PSScriptRoot
$jsonPath = Join-Path $root "data\cafes.json"
$jsPath = Join-Path $root "data\cafes-fallback.js"
$json = [IO.File]::ReadAllText($jsonPath, [Text.Encoding]::UTF8).Trim()
[IO.File]::WriteAllText($jsPath, "window.COFFEE_IN_TANI_DATA = " + $json + ";`n", (New-Object Text.UTF8Encoding($false)))
Write-Host "Synced data/cafes-fallback.js from data/cafes.json ($((Get-Item $jsPath).Length) bytes)"
