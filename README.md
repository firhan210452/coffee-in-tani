# Coffee in Tani | คอฟฟี่อินตานี

เว็บไซต์คู่มือท่องเที่ยวคาเฟ่ในอำเภอเมืองปัตตานี (Editorial Travel Guide)
โครงงานระดับประกาศนียบัตรวิชาชีพชั้นปีที่ 3 (ปวช.3) สาขาเทคโนโลยีธุรกิจดิจิทัล **วิทยาลัยเทคโนโลยีอาซิซสถานพณิชยการ**

- **เว็บออนไลน์ (GitHub Pages):** https://firhan210452.github.io/coffee-in-tani/
- **สถาปัตยกรรม:** Static Web App (HTML / CSS / Vanilla JS + JSON) ไม่มี build step และไม่มีค่าเซิร์ฟเวอร์ สามารถเผยแพร่บน GitHub Pages ได้โดยตรง

## โครงสร้างไฟล์หลัก

```
index.html                  หน้าเว็บหลัก (Navbar, Hero, Spotlight, กริดคาเฟ่, เรื่องเล่า, Footer และ 3 Modals)
styles.css                  ระบบดีไซน์ธีมมลายูปัตตานี มรกต–ทอง (#1B4D3E / #C8963E / #FAF3E6 / #A94F28)
app.js                      ระบบสลับภาษา TH/EN, ค้นหา 2 ภาษา, กรองหลายชิป (AND), History API, ScrollSpy และ Modals
data/cafes.json             ฐานข้อมูลหลัก (73 ร้านคาเฟ่ในปัตตานี, เรื่องเล่า และตั้งค่าโครงการรวมถึงข้อความจาวี)
data/cafes-fallback.js      ไฟล์สำรองสำหรับเปิดแบบ file:// (สร้างอัตโนมัติจาก data/cafes.json)
scripts/optimize-images.ps1 สคริปต์แปลงภาพต้นฉบับเป็น WebP (คุณภาพ 80, ด้านยาวสุด ≤ 1600px, ลบ metadata)
scripts/sync-fallback.ps1   สคริปต์สร้าง data/cafes-fallback.js จาก data/cafes.json ให้ตรงกันเสมอ
assets/                     batik-border.svg, songket-bg.svg, malay-divider.svg, favicon.svg, hero-mosque.jpg, story-local.jpg
images/cafes/               รูปภาพจริงของร้านคาเฟ่แบบ WebP (ปัจจุบันมีภาพจริงของ a1 และ a2)
cafes.html, detail.html,
map.html, about.html        หน้าทางลัด (Redirect) เพื่อให้ลิงก์เดิมทั้งหมดยังใช้งานได้
```

## วิธีเพิ่มภาพร้านใหม่และอัปเดตข้อมูลขึ้นเว็บ
1. วางไฟล์ภาพต้นฉบับลงในโฟลเดอร์ต้นฉบับ (เช่น `/a3/`) ที่อยู่ใน `.gitignore`
2. เพิ่มรายการภาพใน `scripts/optimize-images.ps1` แล้วรันสคริปต์เพื่อแปลงเป็น `.webp` ลง `images/cafes/<id>/`:
   ```powershell
   powershell -ExecutionPolicy Bypass -File scripts\optimize-images.ps1
   ```
3. อัปเดต `photos` (รวมถึง `photoAlts`, `photoCredit`, `photoFocus` หากต้องการ) และข้อมูลร้านใน `data/cafes.json`
4. รันสคริปต์ซิงก์ไฟล์สำรองเพื่อให้ `data/cafes-fallback.js` ตรงกับ `data/cafes.json` เสมอ:
   ```powershell
   powershell -ExecutionPolicy Bypass -File scripts\sync-fallback.ps1
   ```
5. อัปโหลดขึ้น GitHub Pages:
   ```powershell
   git add .
   git commit -m "อัปเดตข้อมูลร้าน"
   git push
   ```

## วิธีเปลี่ยนภาพ Hero (`assets/hero-mosque.jpg`)
- แทนที่ไฟล์ `assets/hero-mosque.jpg` ด้วยภาพถ่ายจริงแนวนอนที่มีความกว้าง **อย่างน้อย 1920px** (เพื่อความคมชัดบนหน้าจอเดสก์ท็อปและขนาดภาพตัวอย่างเวลาแชร์ลิงก์)

## การตั้งค่าแผนที่รวมทุกจุด ข้อความจาวี และฟอร์มแนะนำร้าน (ใน `data/cafes.json` → `meta`)
- **ข้อความจาวี (`heroJawi`, `footerJawi`):** แก้ไขหรือเว้นว่างได้ใน `meta` (หากเว้นว่าง ระบบจะซ่อนป้ายนั้นอัตโนมัติ)
- **แผนที่รวมทุกจุด (`myMapsEmbedUrl`):** สร้างแผนที่ใน [Google My Maps](https://www.google.com/mymaps) ปักหมุดร้านทั้งหมด แล้วนำลิงก์ฝังมาใส่ใน `meta.myMapsEmbedUrl`
- **รับคำแนะนำร้านใหม่จากผู้ใช้จริง (`suggestFormUrl` / `contactEmail`):**
  - ใส่ `meta.suggestFormUrl` (ลิงก์ Google Form หรือ LINE OA) เพื่อให้ผู้ใช้กดส่งข้อมูลถึงทีมงานได้โดยตรง
  - หรือใส่ `meta.contactEmail` เพื่อให้ฟอร์มในหน้าเว็บสร้างอีเมล (`mailto:`) ส่งถึงทีมงานทันที

## เช็กลิสต์ก่อนส่งโครงงานฉบับสมบูรณ์ (Pre-Submission Checklist)
> [!IMPORTANT]
> โปรดตรวจสอบและแทนที่รายการชั่วคราวต่อไปนี้ด้วยข้อมูลจริงก่อนส่งอาจารย์และเผยแพร่จริง:

- [ ] **ภาพบรรยากาศชั่วคราว (`assets/`):** แทนที่ `hero-mosque.jpg` (ต้องกว้าง ≥ 1920px) และ `story-local.jpg` ด้วยภาพถ่ายจริงจากพื้นที่ปัตตานีที่ถ่ายเองหรือได้รับอนุญาต
- [ ] **รูปภาพจริงของร้าน `a3`–`a73`:** ร้าน `a1` (P.ART.Y Gallery Café) และ `a2` (ALL GOOD Coffee & Bakery) ใส่ภาพจริงแบบ WebP เรียบร้อยแล้ว ส่วนร้านที่เหลือควรทยอยขออนุญาตเจ้าของร้านก่อนถ่ายหรือนำภาพมาลง
- [ ] **ตรวจทานข้อความจาวี (`meta.heroJawi`, `meta.footerJawi`):** ให้ผู้เชี่ยวชาญภาษามลายู/จาวีตรวจสอบตัวสะกดก่อนเผยแพร่จริง
- [ ] **คำพูดและเรื่องเล่า (`story` ใน `data/cafes.json`):** แทนที่คำพูดตัวอย่างของ `"ป๊ายุซุฟ"` ด้วยบทสัมภาษณ์จริงจากเจ้าของร้านในปัตตานีพร้อมขออนุญาตลงชื่อและภาพ
- [ ] **ช่องทางติดต่อ (`meta.contactEmail`, `meta.contactPhone`, `meta.suggestFormUrl`):** กรอกช่องทางติดต่อจริงของทีมงาน (หากเว้นว่างไว้ เว็บจะซ่อนแถวนั้นอัตโนมัติ)
- [ ] **ข้อมูลขนาดร้าน `S/M/L`, ราคาอ้างอิง และสถานะฮาลาล:** ทยอยเติมให้ครบทุกร้านจากการสำรวจภาคสนาม (ใส่ `halal: true` เฉพาะร้านที่ตรวจสอบยืนยันแล้วเท่านั้น)
