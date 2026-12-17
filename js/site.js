/* =============================================================
   site.js — ฟังก์ชันที่ทุกหน้าใช้ร่วมกัน
   -------------------------------------------------------------
   1) ฟังก์ชันช่วยทั่วไป (ป้องกันโค้ด HTML, แปลงวันที่, รายชื่อถนน)
   2) เวลาเปิด-ปิด และสถานะ "เปิดอยู่ตอนนี้"
   3) ร้านที่ถูกใจ (Favorites) เก็บใน localStorage ของเบราว์เซอร์
   4) ราคา ขนาดร้าน สิ่งอำนวยความสะดวก
   5) ลิงก์ Google Maps
   6) รูปภาพ / กรอบรอรูป / การ์ดร้าน (แบบกล่องขาวทับรูป + ปุ่มหัวใจ)
   7) ส่วนหัว (Header) และส่วนท้าย (Footer)
   ============================================================= */


/* ---------- 1) ฟังก์ชันช่วยทั่วไป ---------- */

// แปลงอักขระพิเศษ เพื่อความปลอดภัยเวลาแสดงข้อความใน HTML
function esc(text) {
  return String(text ?? "")
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

// "2026-08" → "ส.ค. 2569"
function monthTH(ym) {
  if (!ym) return "";
  const [y, m] = ym.split("-").map(Number);
  return new Date(y, (m || 1) - 1, 1).toLocaleDateString("th-TH", { month: "short", year: "numeric" });
}

// "2026-11-24" → "24 พ.ย. 2569"
function dateTH(ymd) {
  if (!ymd) return "";
  const [y, m, d] = ymd.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("th-TH", { day: "numeric", month: "short", year: "numeric" });
}

// หาร้านจาก id
function findCafe(id) {
  return CAFES.find(c => c.id === id);
}

// รายชื่อถนนทั้งหมด (ไม่ซ้ำ เรียงตามตัวอักษร) — ใช้สร้างตัวกรองอัตโนมัติ
function allRoads() {
  return [...new Set(CAFES.map(c => c.road).filter(Boolean))].sort((a, b) => a.localeCompare(b, "th"));
}

// รายชื่อประเภทร้านที่มีอยู่จริงในข้อมูล (ไม่ซ้ำ)
function allCategories() {
  const fromData = CAFES.map(c => c.category).filter(Boolean);
  return [...new Set(fromData)].sort((a, b) => a.localeCompare(b, "th"));
}


/* ---------- 2) เวลาเปิด-ปิด ---------- */

const DAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
const DAY_TH = { sun: "อาทิตย์", mon: "จันทร์", tue: "อังคาร", wed: "พุธ", thu: "พฤหัสบดี", fri: "ศุกร์", sat: "เสาร์" };

// เวลาปัจจุบันตามเขตเวลาประเทศไทย
function bangkokNow() {
  const now = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Bangkok" }));
  return { day: now.getDay(), minutes: now.getHours() * 60 + now.getMinutes() };
}

// เวลาเปิดของวันที่ระบุ (ถ้าไม่ได้ใส่วันนั้นไว้ จะใช้ default)
function hoursOf(cafe, dayKey) {
  const h = cafe.hours || {};
  return dayKey in h ? h[dayKey] : (h.default || "");
}

// ตรวจว่ามีข้อมูลเวลาเปิด-ปิดอย่างน้อย 1 วันหรือไม่
function hasHoursData(cafe) {
  const h = cafe.hours || {};
  return Boolean(h.default || DAY_KEYS.some(k => h[k]));
}

// "08:30-12:00, 14:00-21:00" → [[510, 720], [840, 1260]]
function parseRanges(text) {
  if (!text) return [];
  return text.split(",").map(part => {
    const [a, b] = part.trim().split("-").map(t => {
      const [hh, mm] = t.trim().split(":").map(Number);
      return hh * 60 + (mm || 0);
    });
    return [a, b <= a ? b + 1440 : b];
  });
}

function toClock(min) {
  min = min % 1440;
  return String(Math.floor(min / 60)).padStart(2, "0") + ":" + String(min % 60).padStart(2, "0");
}

// สถานะร้านตอนนี้ คืนค่า { open: true/false, label: "ข้อความสั้น" }
function openStatus(cafe) {
  if (cafe.statusNote) return { open: false, label: cafe.statusNote };
  if (!hasHoursData(cafe)) return { open: false, label: cafe.hoursText || "ยังไม่ระบุเวลาเปิด-ปิด" };

  const { day, minutes } = bangkokNow();

  // ช่วงเวลาของเมื่อวานที่เปิดข้ามเที่ยงคืน
  const yesterday = parseRanges(hoursOf(cafe, DAY_KEYS[(day + 6) % 7]));
  for (const [a, b] of yesterday) {
    if (b > 1440 && minutes < b - 1440) return { open: true, label: "เปิดอยู่ · ปิด " + toClock(b) };
  }

  // ช่วงเวลาของวันนี้
  const today = parseRanges(hoursOf(cafe, DAY_KEYS[day]));
  for (const [a, b] of today) {
    if (minutes >= a && minutes < b) return { open: true, label: "เปิดอยู่ · ปิด " + toClock(b) };
  }

  // ยังไม่เปิด: หาเวลาเปิดครั้งถัดไป
  const later = today.find(([a]) => a > minutes);
  if (later) return { open: false, label: "ปิดอยู่ · เปิด " + toClock(later[0]) };
  for (let i = 1; i <= 7; i++) {
    const key = DAY_KEYS[(day + i) % 7];
    const ranges = parseRanges(hoursOf(cafe, key));
    if (ranges.length) {
      const when = i === 1 ? "พรุ่งนี้" : "วัน" + DAY_TH[key];
      return { open: false, label: "ปิดอยู่ · เปิด" + when + " " + toClock(ranges[0][0]) };
    }
  }
  return { open: false, label: "ปิดชั่วคราว" };
}

function statusHTML(cafe) {
  const s = openStatus(cafe);
  return `<span class="status ${s.open ? "is-open" : "is-closed"}">${esc(s.label)}</span>`;
}


/* ---------- 3) ร้านที่ถูกใจ (Favorites) ---------- */

const FAV_KEY = "coffeeInTani_favorites";

function getFavorites() {
  try {
    const raw = localStorage.getItem(FAV_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch (e) {
    return [];
  }
}

function isFavorite(id) {
  return getFavorites().includes(id);
}

function toggleFavorite(id) {
  const list = getFavorites();
  const idx = list.indexOf(id);
  const added = idx === -1;
  if (added) list.push(id);
  else list.splice(idx, 1);

  try { localStorage.setItem(FAV_KEY, JSON.stringify(list)); } catch (e) {}

  // อัปเดตปุ่มหัวใจของร้านนี้ทั้งหมดในหน้าเดียวกัน
  document.querySelectorAll(`.fav-btn[data-fav="${CSS.escape(id)}"]`).forEach(btn => {
    btn.setAttribute("aria-pressed", String(added));
    btn.classList.toggle("is-fav", added);
  });

  // แจ้งหน้าอื่น ๆ (เช่นหน้า cafes.js ถ้ากำลังเปิดตัวกรองร้านที่ถูกใจอยู่)
  window.dispatchEvent(new CustomEvent("favorites-changed", { detail: { id, added } }));
  return added;
}

// ดักคลิกปุ่มหัวใจทุกใบในเว็บ (ไม่ให้เด้งไปหน้ารายละเอียดเวลาคลิกหัวใจ)
document.addEventListener("click", e => {
  const btn = e.target.closest(".fav-btn");
  if (!btn) return;
  e.preventDefault();
  e.stopPropagation();
  toggleFavorite(btn.dataset.fav);
});

function heartSVG() {
  return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.7-9.5-9C1 8.3 2.7 4.5 6.3 4.1c2-.2 3.8.8 5.7 2.8 1.9-2 3.7-3 5.7-2.8 3.6.4 5.3 4.2 3.8 7.4-2 4.3-9.5 9-9.5 9z"/></svg>`;
}

function favButtonHTML(cafe, extraClass = "") {
  const fav = isFavorite(cafe.id);
  return `<button class="fav-btn${fav ? " is-fav" : ""}${extraClass ? " " + extraClass : ""}" type="button" data-fav="${esc(cafe.id)}" aria-pressed="${fav}" aria-label="ถูกใจ ${esc(cafe.name)}">${heartSVG()}</button>`;
}


/* ---------- 4) ราคา ขนาด สิ่งอำนวยความสะดวก ---------- */

function priceLevel(cafe) {
  const p = Number(cafe.priceRef) || 0;
  if (!p) return 0;
  return p <= 45 ? 1 : p <= 70 ? 2 : 3;
}

function priceHTML(cafe) {
  const n = priceLevel(cafe);
  if (!n) return "";
  return `<span class="price" aria-label="ระดับราคา ${n} จาก 3">${"฿".repeat(n)}<span class="price-dim">${"฿".repeat(3 - n)}</span></span>`;
}

const SIZE_TH = { S: "ร้านเล็ก", M: "ร้านกลาง", L: "ร้านใหญ่" };
const SIZE_NOTE = { S: "ไม่เกิน 15 ที่นั่ง", M: "16–40 ที่นั่ง", L: "มากกว่า 40 ที่นั่ง" };

function isWorkFriendly(cafe) {
  const f = cafe.features || {};
  return Boolean(f.wifi && f.power);
}

const FEATURE_TH = {
  wifi: "Wi-Fi", power: "ปลั๊กไฟ", parking: "ที่จอดรถ", aircon: "ห้องแอร์",
  outdoor: "โซนนอกร้าน", prayer: "มุมละหมาด", halal: "มีตราฮาลาล"
};


/* ---------- 5) ลิงก์ Google Maps (ไม่ต้องใช้ API Key) ---------- */

function mapsQuery(cafe) {
  if (cafe.mapsQuery) return cafe.mapsQuery;
  return [cafe.name, cafe.address || cafe.road, "ปัตตานี"].filter(Boolean).join(" ");
}
function mapsEmbedUrl(cafe) {
  return "https://www.google.com/maps?q=" + encodeURIComponent(mapsQuery(cafe)) + "&z=17&output=embed";
}
function mapsOpenUrl(cafe) {
  return cafe.mapsUrl || "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(mapsQuery(cafe));
}
function mapsDirUrl(cafe) {
  return "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(mapsQuery(cafe));
}


/* ---------- 6) รูปภาพและการ์ดร้าน ---------- */

function photoUrl(file) {
  return "images/cafes/" + file;
}

// กรอบรอรูป: สลับสีพื้นตามลำดับร้านและลำดับรูป
function placeholderHTML(cafe, index = 0) {
  const idx = Math.max(0, CAFES.indexOf(cafe));
  const tone = ((idx + index) % 4) + 1;
  return `<div class="ph ph-${tone}" aria-hidden="true">
    <svg viewBox="0 0 40 48"><path d="M6 46 V20 a14 14 0 0 1 28 0 V46" /></svg>
    <span>รอรูปร้าน</span>
  </div>`;
}

function mediaHTML(cafe, index = 0, eager = false) {
  const file = (cafe.photos || [])[index];
  if (!file) return placeholderHTML(cafe, index);
  return `<img src="${esc(photoUrl(file))}" alt="${esc(cafe.name)}" ${eager ? "" : 'loading="lazy"'}
    onerror="this.outerHTML = placeholderHTML(findCafe('${esc(cafe.id)}'), ${index})">`;
}

// การ์ดร้าน 1 ใบ (ดีไซน์ตามภาพตัวอย่าง: รูปมุมโค้ง + ปุ่มหัวใจ + กล่องขาววางซ้อนด้านล่างซ้าย)
function cardHTML(cafe, note = "") {
  const hoursLine = cafe.hoursText || hoursOf(cafe, DAY_KEYS[bangkokNow().day]) || cafe.statusNote || "";

  // แสดงเฉพาะแท็กที่มีข้อมูลจริงเท่านั้น (ถ้ายังไม่มีข้อมูลจะซ่อนอัตโนมัติ)
  const pills = [];
  if (cafe.category) pills.push(`<span class="pill">${esc(cafe.category)}</span>`);
  if (cafe.size) pills.push(`<span class="pill pill-size">${esc(cafe.size)}</span>`);
  if (cafe.priceRef) pills.push(`<span class="pill">ราคา ${esc(cafe.priceRef)} ฿</span>`);

  return `<article class="card">
    <div class="card-media">
      <a class="card-cover-link" href="detail.html?id=${encodeURIComponent(cafe.id)}" aria-label="${esc(cafe.name)}">
        ${mediaHTML(cafe)}
      </a>
      ${favButtonHTML(cafe)}
    </div>
    <a class="card-info" href="detail.html?id=${encodeURIComponent(cafe.id)}">
      <h3 class="card-title">${esc(cafe.name)}</h3>
      <p class="card-subline">
        ${(cafe.road || cafe.area) ? `<span>${esc(cafe.road || cafe.area)}</span>` : ""}
        ${hoursLine ? `<span class="card-hours">${esc(hoursLine)}</span>` : ""}
      </p>
      ${pills.length ? `<div class="card-pills">${pills.join("")}</div>` : ""}
      ${note ? `<p class="card-note">${esc(note)}</p>` : `<div class="card-status">${statusHTML(cafe)}</div>`}
    </a>
  </article>`;
}


/* ---------- 7) Header และ Footer ---------- */

const NAV = [
  { href: "index.html", label: "หน้าหลัก" },
  { href: "cafes.html", label: "คาเฟ่ทั้งหมด" },
  { href: "map.html",   label: "แผนที่" },
  { href: "about.html", label: "เกี่ยวกับเรา" }
];

function logoHTML() {
  return `<a class="logo" href="index.html" aria-label="${esc(SITE.name)} หน้าหลัก">
    <svg class="logo-mark" viewBox="0 0 24 28" aria-hidden="true"><path d="M5 26 V12 a7 7 0 0 1 14 0 V26"/><path class="logo-base" d="M1 26 H23"/></svg>
    <span>${esc(SITE.name)}</span>
  </a>`;
}

function renderHeader() {
  const host = document.getElementById("site-header");
  if (!host) return;
  let page = location.pathname.split("/").pop() || "index.html";
  if (page === "detail.html") page = "cafes.html";

  // หน้าแรก: แถวบนด้านซ้ายเป็นช่องค้นหารูปทรงเม็ดยาเหมือนภาพตัวอย่าง
  // หน้าอื่น: ด้านซ้ายเป็นโลโก้ Coffee in Tani พร้อมช่องค้นหาเล็ก
  const leftSlot = page === "index.html"
    ? `<form class="top-search" action="cafes.html" role="search">
         <label class="sr-only" for="topQ">ค้นหาจากชื่อร้าน</label>
         <input id="topQ" name="q" type="search" placeholder="ค้นหาจากชื่อร้าน" autocomplete="off">
         <button type="submit" aria-label="ค้นหา">
           <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
             <circle cx="8.5" cy="8.5" r="5.5"/><path d="M13 13l4.5 4.5" stroke-linecap="round"/>
           </svg>
         </button>
       </form>`
    : logoHTML();

  const activeNav = NAV.find(n => n.href === page) || NAV[0];
  const otherNavs = NAV.filter(n => n.href !== activeNav.href);

  // แถบเมนูแบบภาพตัวอย่าง: หน้าที่เลือกเป็นเม็ดยาสีเขียวเข้ม หน้าอื่นรวมอยู่ในเม็ดยาสีขาว
  host.innerHTML = `<header class="header">
    <div class="wrap header-inner">
      ${leftSlot}
      <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="mainNav">
        <span class="sr-only">เมนู</span><span class="bar"></span><span class="bar"></span>
      </button>
      <nav class="nav" id="mainNav" aria-label="เมนูหลัก">
        ${NAV.map(n => `<a class="nav-link${n.href === page ? " is-active" : ""}" href="${n.href}"${n.href === page ? ' aria-current="page"' : ""}>${n.label}</a>`).join("")}
      </nav>
    </div>
  </header>`;

  const btn = host.querySelector(".nav-toggle");
  const nav = host.querySelector(".nav");
  btn.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    btn.setAttribute("aria-expanded", open);
  });

  const header = host.querySelector(".header");
  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

function renderFooter() {
  const host = document.getElementById("site-footer");
  if (!host) return;
  const contact = SITE.contactEmail
    ? `<a href="mailto:${esc(SITE.contactEmail)}">${esc(SITE.contactEmail)}</a>` : "";

  host.innerHTML = `<footer class="footer">
    <div class="band" aria-hidden="true"></div>
    <div class="wrap footer-inner">
      <div class="footer-top">
        <div>
          <p class="footer-title">${esc(SITE.projectTitle)}</p>
          <p class="footer-sub">${esc(SITE.tagline)} · ข้อมูล ${CAFES.length} ร้าน (อัปเดต ${esc(monthTH(SITE.updated))})</p>
        </div>
        <nav class="footer-nav" aria-label="เมนูท้ายหน้า">
          ${NAV.map(n => `<a href="${n.href}">${n.label}</a>`).join("")}
        </nav>
      </div>
      <div class="footer-bottom">
        <p>${esc(SITE.authors)}</p>
        ${contact ? `<p>แจ้งแก้ไขข้อมูล: ${contact}</p>` : ""}
      </div>
    </div>
  </footer>`;
}

renderHeader();
renderFooter();
