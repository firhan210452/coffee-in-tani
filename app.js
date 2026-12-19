/* =============================================================
   app.js — Coffee in Tani | คอฟฟี่อินตานี
   -------------------------------------------------------------
   1) ชุดข้อความ 2 ภาษา (TH / EN) แบบสมบูรณ์
   2) โหลดข้อมูลจาก data/cafes.json (พร้อม fallback สำหรับเปิดแบบ file://)
   3) คำนวณเวลาเปิด-ปิด ราคา สิ่งอำนวยความสะดวก และลิงก์ Google Maps
   4) แสดงผล 3 เส้นทาง, คาเฟ่แนะนำอันดับหนึ่ง, กริดคาเฟ่, เรื่องเล่าและตัวเลข
   5) ระบบค้นหา กรอง ร้านที่ถูกใจ รีวิวผู้ใช้ และโมดอลทั้ง 3 ตัว
   ============================================================= */

"use strict";

/* ---------- 1) พจนานุกรมภาษาไทย / อังกฤษ ---------- */
const I18N = {
  th: {
    pageTitle: "Coffee in Tani | คอฟฟี่อินตานี — คู่มือเที่ยวคาเฟ่เมืองปัตตานี",
    skipToMain: "ข้ามไปยังเนื้อหาหลัก",
    navHome: "หน้าแรก",
    navCafes: "คาเฟ่ทั้งหมด",
    navRoutes: "เส้นทางแนะนำ",
    navMap: "แผนที่",
    navAbout: "เกี่ยวกับเรา",
    searchLabel: "ค้นหาร้านกาแฟ",
    navSearchPlaceholder: "ค้นหาร้านกาแฟ...",
    heroSearchPlaceholder: "ค้นหาชื่อร้าน ถนน หรือเมนู...",
    addCafeBtn: "+ แนะนำร้านใหม่",
    heroKicker: "ดินแดนคาเฟ่วัฒนธรรมปัตตานี",
    heroTitleSub: "คอฟฟี่อินตานี",
    heroSubtitle: "ค้นพบคาเฟ่และร้านกาแฟในเมืองปัตตานี ตามขนาด ถนน และประเภทร้าน",
    searchBtn: "ค้นหา",
    allRoadsOpt: "ถนน/ซอย",
    allSizesOpt: "ขนาดร้าน S/M/L",
    sizeSOpt: "S · ร้านเล็ก",
    sizeMOpt: "M · ร้านกลาง",
    sizeLOpt: "L · ร้านใหญ่",
    allCatsOpt: "ประเภทร้าน",
    chipAll: "ทั้งหมด",
    chipHalal: "ฮาลาล",
    chipSlowbar: "สโลว์บาร์",
    chipPower: "มีปลั๊กไฟ",
    chipWifi: "Wi-Fi",
    chipParking: "ที่จอดรถ",
    routesHeading: "3 เส้นทางเดินเที่ยวคาเฟ่",
    routesSub: "เลือกย่านที่อยากเดินชิล แล้วดูรายชื่อคาเฟ่ตลอดเส้นทาง",
    openMapBtn: "เปิดแผนที่เมืองปัตตานี",
    spotlightHeading: "คาเฟ่แนะนำอันดับหนึ่ง",
    spotlightSub: "ร้านเด่นประจำย่านเมืองเก่าที่มีเอกลักษณ์เฉพาะตัว",
    spotlightBadge: "ร้านแนะนำอันดับ 1 · ย่านเมืองเก่า",
    cafesHeading: "คาเฟ่น่าค้นหาในเมืองปัตตานี",
    cafesSub: "รวบรวมข้อมูลร้านจริงในอำเภอเมืองปัตตานี กดดูรายละเอียดหรือเปิดนำทางได้ทันที",
    favOnlyLabel: "ร้านที่ถูกใจ",
    openNowLabel: "เปิดอยู่ตอนนี้",
    sortFeatured: "แนะนำก่อน",
    sortName: "เรียงตามชื่อ",
    sortPrice: "ราคาน้อยไปมาก",
    resetFilters: "ล้างตัวกรอง",
    loadMore: "แสดงร้านเพิ่มเติม",
    detailBtn: "ดูรีวิว & รายละเอียด",
    navigateBtn: "ดูแผนที่นำทาง",
    openGmapsBtn: "เปิดในแอปแผนที่",
    halalBadge: "ฮาลาล",
    pricePrefix: "อเมริกาโน่",
    awaitingPhoto: "รอภาพจริงจากร้าน",
    emptyTitle: "ไม่พบร้านคาเฟ่ที่ตรงกับเงื่อนไข",
    emptyDesc: "ลองปรับตัวกรองบางส่วนออก หรือกดล้างตัวกรองเพื่อดูร้านทั้งหมดในปัตตานี",
    storiesHeading: "เรื่องเล่าจากคนปัตตานีและตัวเลขของเมือง",
    storiesSub: "เสน่ห์ของการนั่งร้านน้ำชาและคาเฟ่ที่เป็นจุดนัดพบของทุกวัย",
    statCafes: "ร้านคาเฟ่",
    statRoads: "ถนนและย่าน",
    statHalal: "ร้านฮาลาลที่ยืนยัน",
    aboutHeading: "เกี่ยวกับโครงการคอฟฟี่อินตานี",
    aboutSub: "โครงงานระดับประกาศนียบัตรวิชาชีพชั้นปีที่ 3 สาขาเทคโนโลยีธุรกิจดิจิทัล",
    footerCol1: "เกี่ยวกับและติดต่อ",
    footerCol2: "เมนูลัด",
    footerEmailLabel: "อีเมล:",
    footerPhoneLabel: "โทรศัพท์:",
    footerSuggest: "ส่งร้านใหม่เข้าระบบ",
    mobileMapCta: "ดูแผนที่คาเฟ่ปัตตานี",
    mapModalTitle: "แผนที่คาเฟ่ในเมืองปัตตานี",
    mapSearchPlaceholder: "ค้นหาชื่อร้านหรือถนน...",
    submitModalTitle: "แนะนำร้านคาเฟ่ใหม่ในปัตตานี",
    submitModalDesc: "กรอกข้อมูลร้านที่อยากให้ทีมงานไปสำรวจเพิ่ม ข้อมูลจะถูกบันทึกเป็นฉบับร่างไว้ในเครื่องของคุณ",
    subNameLabel: "ชื่อร้านคาเฟ่ *",
    subNamePh: "เช่น ร้านกาแฟริมน้ำปัตตานี",
    subRoadLabel: "ถนนหรือย่าน *",
    subRoadPh: "เช่น ถ.ปัตตานีภิรมย์",
    subSizeLabel: "ขนาดร้าน",
    subCategoryLabel: "ประเภทร้าน",
    subCatPh: "เช่น สโลว์บาร์, ร้านน้ำชา",
    subHoursLabel: "เวลาเปิด-ปิด",
    subHoursPh: "เช่น 08:30 - 18:00 น.",
    subAmenitiesLabel: "จุดเด่นของร้าน",
    subDescLabel: "บรรยากาศหรือเมนูแนะนำ",
    subDescPh: "เล่าบรรยากาศสั้น ๆ หรือเมนูที่ชอบ...",
    cancelBtn: "ยกเลิก",
    saveDraftBtn: "บันทึกฉบับร่างร้านใหม่",
    savedDraftsHeading: "ฉบับร่างร้านที่บันทึกไว้ในเครื่อง",
    copyJsonBtn: "คัดลอกข้อมูล",
    deleteBtn: "ลบ",
    cafeUnit: "คาเฟ่",
    shopUnit: "ร้าน",
    openNow: "เปิดอยู่ · ปิด",
    closedOpens: "ปิดอยู่ · เปิด",
    closedTomorrow: "พรุ่งนี้",
    closedTemp: "ปิดชั่วคราว",
    noHours: "ยังไม่ระบุเวลาเปิด-ปิด",
    menuHeading: "เมนูแนะนำ",
    hoursHeading: "เวลาเปิด-ปิด",
    infoHeading: "ข้อมูลและตำแหน่งร้าน",
    addressLabel: "ที่อยู่",
    sizeLabel: "ขนาดร้าน",
    amenitiesHeading: "สิ่งอำนวยความสะดวก",
    reviewsHeading: "รีวิวและบันทึกจากผู้เยี่ยมชม",
    reviewEmpty: "ยังไม่มีรีวิวสำหรับร้านนี้ ร่วมแบ่งปันประสบการณ์ของคุณได้เลย",
    reviewNamePh: "ชื่อของคุณ",
    reviewTextPh: "เขียนรีวิวสั้น ๆ เช่น กาแฟอร่อย นั่งทำงานสบาย...",
    reviewSubmit: "บันทึกรีวิว",
    toastFavAdd: "บันทึกเข้าร้านที่ถูกใจแล้ว",
    toastFavRemove: "นำออกจากร้านที่ถูกใจแล้ว",
    toastDraftSaved: "บันทึกฉบับร่างร้านใหม่ในเครื่องแล้ว",
    toastReviewSaved: "บันทึกรีวิวของคุณเรียบร้อยแล้ว",
    toastCopied: "คัดลอกข้อมูลฉบับร่างแล้ว",
    sizeNames: { S: "ร้านเล็ก", M: "ร้านกลาง", L: "ร้านใหญ่" },
    sizeNotes: { S: "ไม่เกิน 15 ที่นั่ง", M: "16–40 ที่นั่ง", L: "มากกว่า 40 ที่นั่ง" },
    days: { mon: "จันทร์", tue: "อังคาร", wed: "พุธ", thu: "พฤหัสบดี", fri: "ศุกร์", sat: "เสาร์", sun: "อาทิตย์" },
    closedDay: "ปิด",
    features: { wifi: "Wi-Fi", power: "มีปลั๊กไฟ", parking: "ที่จอดรถ", aircon: "ห้องแอร์", outdoor: "โซนนอกร้าน", prayer: "มุมละหมาด", halal: "ฮาลาล" }
  },
  en: {
    pageTitle: "Coffee in Tani — Pattani Editorial Cafe Guide",
    skipToMain: "Skip to main content",
    navHome: "Home",
    navCafes: "All Cafes",
    navRoutes: "Walking Routes",
    navMap: "Map",
    navAbout: "About",
    searchLabel: "Search cafes",
    navSearchPlaceholder: "Search cafes...",
    heroSearchPlaceholder: "Search cafe name, street, or drink...",
    addCafeBtn: "+ Suggest a Cafe",
    heroKicker: "Pattani Heritage Cafe Guide",
    heroTitleSub: "Pattani Cafe Travel Guide",
    heroSubtitle: "Discover Pattani's cafes and teahouses by street, seating size, and style.",
    searchBtn: "Search",
    allRoadsOpt: "All Streets",
    allSizesOpt: "All Sizes",
    sizeSOpt: "S · Cozy",
    sizeMOpt: "M · Medium",
    sizeLOpt: "L · Spacious",
    allCatsOpt: "All Styles",
    chipAll: "All",
    chipHalal: "Halal",
    chipSlowbar: "Slow Bar",
    chipPower: "Power Outlets",
    chipWifi: "Wi-Fi",
    chipParking: "Parking",
    routesHeading: "3 Curated Cafe Walking Routes",
    routesSub: "Pick a heritage neighborhood to filter cafes along the walk.",
    openMapBtn: "Open Pattani Map",
    spotlightHeading: "Featured Cafe Spotlight",
    spotlightSub: "Our top editorial highlight in Pattani Old Town.",
    spotlightBadge: "#1 Featured · Old Town",
    cafesHeading: "Discover Cafes in Pattani",
    cafesSub: "Verified local directory across Mueang Pattani with hours, menus, and directions.",
    favOnlyLabel: "Favorites",
    openNowLabel: "Open Now",
    sortFeatured: "Featured First",
    sortName: "Sort A–Z",
    sortPrice: "Price Low–High",
    resetFilters: "Reset Filters",
    loadMore: "Load More Cafes",
    detailBtn: "Reviews & Details",
    navigateBtn: "Directions",
    openGmapsBtn: "Open in Maps",
    halalBadge: "Halal",
    pricePrefix: "Americano",
    awaitingPhoto: "Photo coming soon",
    emptyTitle: "No cafes match your filters",
    emptyDesc: "Try removing a filter or reset all filters to browse every cafe in Pattani.",
    storiesHeading: "Pattani Stories & City Numbers",
    storiesSub: "How teahouses and modern slow bars bring Pattani's community together.",
    statCafes: "Cafes Listed",
    statRoads: "Streets & Areas",
    statHalal: "Verified Halal",
    aboutHeading: "About Coffee in Tani",
    aboutSub: "Year 3 Vocational Certificate Capstone — Digital Business Technology",
    footerCol1: "About & Contact",
    footerCol2: "Quick Links",
    footerEmailLabel: "Email:",
    footerPhoneLabel: "Phone:",
    footerSuggest: "Suggest a Cafe",
    mobileMapCta: "Open Pattani Cafe Map",
    mapModalTitle: "Pattani Cafe Map",
    mapSearchPlaceholder: "Filter by cafe or street...",
    submitModalTitle: "Suggest a New Cafe in Pattani",
    submitModalDesc: "Submit a local cafe for our team to verify. Drafts are saved locally in your browser.",
    subNameLabel: "Cafe Name *",
    subNamePh: "e.g., Riverside Slow Bar",
    subRoadLabel: "Street or Area *",
    subRoadPh: "e.g., Pattani Phirom Rd",
    subSizeLabel: "Cafe Size",
    subCategoryLabel: "Cafe Style",
    subCatPh: "e.g., Slow Bar, Teahouse",
    subHoursLabel: "Opening Hours",
    subHoursPh: "e.g., 08:30 - 18:00",
    subAmenitiesLabel: "Amenities",
    subDescLabel: "Atmosphere or Signature Drinks",
    subDescPh: "Share what makes this place special...",
    cancelBtn: "Cancel",
    saveDraftBtn: "Save Cafe Draft",
    savedDraftsHeading: "Saved Drafts on This Device",
    copyJsonBtn: "Copy JSON",
    deleteBtn: "Remove",
    cafeUnit: "cafes",
    shopUnit: "cafes",
    openNow: "Open · Closes",
    closedOpens: "Closed · Opens",
    closedTomorrow: "tomorrow",
    closedTemp: "Temporarily closed",
    noHours: "Hours not listed",
    menuHeading: "Signature Menu",
    hoursHeading: "Opening Hours",
    infoHeading: "Location & Info",
    addressLabel: "Address",
    sizeLabel: "Size",
    amenitiesHeading: "Amenities",
    reviewsHeading: "Visitor Reviews & Notes",
    reviewEmpty: "No reviews yet. Be the first to add a quick note for this cafe.",
    reviewNamePh: "Your name",
    reviewTextPh: "Write a short review about the drinks or vibe...",
    reviewSubmit: "Save Review",
    toastFavAdd: "Saved to Favorites",
    toastFavRemove: "Removed from Favorites",
    toastDraftSaved: "New cafe draft saved locally",
    toastReviewSaved: "Your review has been saved",
    toastCopied: "Draft JSON copied to clipboard",
    sizeNames: { S: "Cozy", M: "Medium", L: "Spacious" },
    sizeNotes: { S: "Up to 15 seats", M: "16–40 seats", L: "40+ seats" },
    days: { mon: "Mon", tue: "Tue", wed: "Wed", thu: "Thu", fri: "Fri", sat: "Sat", sun: "Sun" },
    closedDay: "Closed",
    features: { wifi: "Wi-Fi", power: "Power Outlets", parking: "Parking", aircon: "Air-con", outdoor: "Outdoor", prayer: "Prayer Room", halal: "Halal" }
  }
};

/* ---------- 2) สถานะของแอปพลิเคชัน ---------- */
const STORAGE_KEYS = {
  lang: "coffeeInTani_lang",
  favs: "coffeeInTani_favorites",
  drafts: "coffeeInTani_submissions",
  reviews: "coffeeInTani_reviews"
};

const PAGE_SIZE = 12;
const DAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

let DATA = { meta: {}, routes: [], story: {}, cafes: [] };

const state = {
  lang: readStorage(STORAGE_KEYS.lang, "th") === "en" ? "en" : "th",
  q: "",
  road: "",
  size: "",
  category: "",
  chip: "all",
  routeId: "",
  favOnly: false,
  openOnly: false,
  sort: "featured",
  shown: PAGE_SIZE,
  activeMapCafeId: null
};

/* ---------- 3) ฟังก์ชันช่วยพื้นฐาน ---------- */
function t(key) {
  return I18N[state.lang][key] ?? I18N.th[key] ?? key;
}

function esc(val) {
  return String(val ?? "")
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    if (typeof fallback === "string") return raw;
    return JSON.parse(raw);
  } catch (e) {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, typeof value === "string" ? value : JSON.stringify(value));
  } catch (e) {}
}

let toastTimer;
function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 2800);
}

/* ---------- 4) เวลาเปิด-ปิด, ราคา, แผนที่ ---------- */
function bangkokNow() {
  const now = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Bangkok" }));
  return { day: now.getDay(), minutes: now.getHours() * 60 + now.getMinutes() };
}

function hoursOf(cafe, dayKey) {
  const h = cafe.hours || {};
  return dayKey in h ? h[dayKey] : (h.default || "");
}

function hasHoursData(cafe) {
  const h = cafe.hours || {};
  return Boolean(h.default || DAY_KEYS.some(k => h[k]));
}

function parseRanges(text) {
  if (!text) return [];
  return text.split(",").map(part => {
    const [a, b] = part.trim().split("-").map(s => {
      const [hh, mm] = s.trim().split(":").map(Number);
      return hh * 60 + (mm || 0);
    });
    return [a, b <= a ? b + 1440 : b];
  });
}

function toClock(min) {
  min = min % 1440;
  return String(Math.floor(min / 60)).padStart(2, "0") + ":" + String(min % 60).padStart(2, "0");
}

function openStatus(cafe) {
  if (cafe.statusNote) return { open: false, label: state.lang === "en" ? t("closedTemp") : cafe.statusNote };
  if (!hasHoursData(cafe)) return { open: false, label: cafe.hoursText || t("noHours") };

  const { day, minutes } = bangkokNow();
  const yesterday = parseRanges(hoursOf(cafe, DAY_KEYS[(day + 6) % 7]));
  for (const [, b] of yesterday) {
    if (b > 1440 && minutes < b - 1440) return { open: true, label: `${t("openNow")} ${toClock(b)}` };
  }
  const today = parseRanges(hoursOf(cafe, DAY_KEYS[day]));
  for (const [a, b] of today) {
    if (minutes >= a && minutes < b) return { open: true, label: `${t("openNow")} ${toClock(b)}` };
  }
  const later = today.find(([a]) => a > minutes);
  if (later) return { open: false, label: `${t("closedOpens")} ${toClock(later[0])}` };
  for (let i = 1; i <= 7; i++) {
    const key = DAY_KEYS[(day + i) % 7];
    const ranges = parseRanges(hoursOf(cafe, key));
    if (ranges.length) {
      const when = i === 1 ? t("closedTomorrow") : t("days")[key];
      return { open: false, label: `${t("closedOpens")} ${when} ${toClock(ranges[0][0])}` };
    }
  }
  return { open: false, label: t("closedTemp") };
}

function priceHint(cafe) {
  const p = Number(cafe.priceRef);
  if (!p) return "";
  return `${t("pricePrefix")} ฿${p}`;
}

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

function getFavorites() {
  const list = readStorage(STORAGE_KEYS.favs, []);
  return Array.isArray(list) ? list : [];
}

function toggleFavorite(id) {
  const list = getFavorites();
  const idx = list.indexOf(id);
  const added = idx === -1;
  if (added) list.push(id);
  else list.splice(idx, 1);
  writeStorage(STORAGE_KEYS.favs, list);
  showToast(added ? t("toastFavAdd") : t("toastFavRemove"));
  updateFavCounts();
  if (state.favOnly) renderCafeGrid();
  else {
    document.querySelectorAll(`.fav-btn[data-fav="${CSS.escape(id)}"]`).forEach(btn => {
      btn.classList.toggle("is-fav", added);
      btn.setAttribute("aria-pressed", String(added));
    });
  }
}

/* ---------- 5) โหลดข้อมูลจาก data/cafes.json (พร้อม fallback) ---------- */
async function loadData() {
  try {
    const res = await fetch("data/cafes.json", { cache: "no-cache" });
    if (!res.ok) throw new Error("HTTP " + res.status);
    DATA = await res.json();
  } catch (e) {
    if (window.COFFEE_IN_TANI_DATA) {
      DATA = window.COFFEE_IN_TANI_DATA;
    }
  }
}

function allRoads() {
  return [...new Set(DATA.cafes.map(c => c.road).filter(Boolean))].sort((a, b) => a.localeCompare(b, "th"));
}

function allCategories() {
  return [...new Set(DATA.cafes.map(c => c.category).filter(Boolean))].sort((a, b) => a.localeCompare(b, "th"));
}

/* ---------- 6) สร้างการ์ดและส่วนประกอบของหน้า ---------- */
function heartSVG() {
  return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.7-9.5-9C1 8.3 2.7 4.5 6.3 4.1c2-.2 3.8.8 5.7 2.8 1.9-2 3.7-3 5.7-2.8 3.6.4 5.3 4.2 3.8 7.4-2 4.3-9.5 9-9.5 9z"/></svg>`;
}

function cafeMediaHTML(cafe, index = 0) {
  const src = (cafe.photos || [])[index];
  if (src) {
    return `<img src="${esc(src)}" alt="${esc(cafe.name)}" loading="lazy">`;
  }
  const idx = Math.max(0, DATA.cafes.indexOf(cafe));
  const tone = idx % 3 === 0 ? "" : (idx % 3 === 1 ? " tone-2" : " tone-3");
  return `<div class="cafe-placeholder${tone}" aria-hidden="true">
    <svg viewBox="0 0 40 48"><path d="M6 46 V20 a14 14 0 0 1 28 0 V46"/><path d="M2 46 H38"/></svg>
    <span>${esc(t("awaitingPhoto"))}</span>
  </div>`;
}

// จำกัดแท็กบนการ์ดไม่เกิน 3 แท็กเสมอเพื่อความสะอาดและอ่านง่าย
function cardTags(cafe) {
  const tags = [];
  if (cafe.category) tags.push(cafe.category);
  if (cafe.size) tags.push(`${cafe.size} · ${t("sizeNames")[cafe.size] || cafe.size}`);
  const f = cafe.features || {};
  const featPriority = ["power", "wifi", "outdoor", "parking", "prayer", "aircon"];
  for (const key of featPriority) {
    if (tags.length >= 3) break;
    if (f[key]) tags.push(t("features")[key]);
  }
  return tags.slice(0, 3);
}

function renderFilterOptions() {
  const roadSel = document.getElementById("filterRoad");
  const sizeSel = document.getElementById("filterSize");
  const catSel = document.getElementById("filterCategory");
  const sortSel = document.getElementById("sortSelect");
  const mapRoadSel = document.getElementById("mapRoadSelect");

  const roads = allRoads();
  const cats = allCategories();

  roadSel.innerHTML = `<option value="">${esc(t("allRoadsOpt"))}</option>` +
    roads.map(r => `<option value="${esc(r)}">${esc(r)}</option>`).join("");
  roadSel.value = state.road;

  sizeSel.innerHTML = `
    <option value="">${esc(t("allSizesOpt"))}</option>
    <option value="S">${esc(t("sizeSOpt"))}</option>
    <option value="M">${esc(t("sizeMOpt"))}</option>
    <option value="L">${esc(t("sizeLOpt"))}</option>`;
  sizeSel.value = state.size;

  catSel.innerHTML = `<option value="">${esc(t("allCatsOpt"))}</option>` +
    cats.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join("");
  catSel.value = state.category;

  sortSel.innerHTML = `
    <option value="featured">${esc(t("sortFeatured"))}</option>
    <option value="name">${esc(t("sortName"))}</option>
    <option value="price">${esc(t("sortPrice"))}</option>`;
  sortSel.value = state.sort;

  mapRoadSel.innerHTML = `<option value="">${esc(t("allRoadsOpt"))}</option>` +
    roads.map(r => `<option value="${esc(r)}">${esc(r)}</option>`).join("");
}

function renderChips() {
  const chips = [
    { id: "all", label: t("chipAll") },
    { id: "halal", label: t("chipHalal") },
    { id: "slowbar", label: t("chipSlowbar") },
    { id: "power", label: t("chipPower") },
    { id: "wifi", label: t("chipWifi") },
    { id: "parking", label: t("chipParking") }
  ];
  const html = chips.map(ch =>
    `<button class="chip" type="button" data-chip="${ch.id}" aria-pressed="${state.chip === ch.id}">${esc(ch.label)}</button>`
  ).join("");
  document.getElementById("desktopChips").innerHTML = html;
  document.getElementById("mobileChips").innerHTML = html;
}

function renderRoutes() {
  const grid = document.getElementById("routesGrid");
  grid.innerHTML = DATA.routes.map(route => {
    const count = DATA.cafes.filter(c => c.road === route.filterRoad).length;
    const title = state.lang === "en" ? route.titleEn : route.titleTh;
    const dur = state.lang === "en" ? route.durationEn : route.durationTh;
    const sub = state.lang === "en" ? route.subtitleEn : route.subtitleTh;
    const selected = state.routeId === route.id ? " is-selected" : "";
    return `<button class="route-card${selected}" type="button" data-route="${esc(route.id)}">
      <div class="route-media">
        <img src="${esc(route.image)}" alt="${esc(title)}" loading="lazy">
        <span class="route-num">${esc(route.number)}</span>
      </div>
      <div class="route-body">
        <h3 class="route-title">${esc(route.number)} | ${esc(title)}</h3>
        <p class="route-meta">${esc(dur)} · ${count} ${esc(t("cafeUnit"))}</p>
        <p class="route-desc">${esc(sub)}</p>
      </div>
    </button>`;
  }).join("");
}

function renderSpotlight() {
  const cafe = DATA.cafes.find(c => c.spotlight) || DATA.cafes[0];
  if (!cafe) return;
  const st = openStatus(cafe);
  const price = priceHint(cafe);
  const f = cafe.features || {};
  const photo = (cafe.photos || [])[0] || "";
  const hoursDisplay = cafe.hoursText || hoursOf(cafe, DAY_KEYS[bangkokNow().day]) || "";

  document.getElementById("spotlightMount").innerHTML = `
    <article class="spotlight-card">
      <div class="spotlight-media">
        ${photo ? `<img src="${esc(photo)}" alt="${esc(cafe.name)}">` : cafeMediaHTML(cafe)}
      </div>
      <div class="spotlight-body">
        <span class="spotlight-badge">★ ${esc(t("spotlightBadge"))}</span>
        <h3 class="spotlight-title">${esc(cafe.name)}</h3>
        <p class="spotlight-summary">${esc(cafe.description)}</p>
        <div class="meta-row">
          <span class="meta-item">
            <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M10 2a6 6 0 0 0-6 6c0 4.5 6 10 6 10s6-5.5 6-10a6 6 0 0 0-6-6zm0 8a2 2 0 1 1 0-4 2 2 0 0 1 0 4z"/></svg>
            ${esc(cafe.road || cafe.area)}
          </span>
          ${hoursDisplay ? `<span class="meta-item">
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="10" cy="10" r="7.5"/><path d="M10 5.5V10l3 2" stroke-linecap="round"/></svg>
            ${esc(hoursDisplay)}
          </span>` : ""}
          <span class="status-dot ${st.open ? "is-open" : ""}">${esc(st.label)}</span>
        </div>
        <div class="cafe-badges">
          ${f.halal ? `<span class="badge-halal">✓ ${esc(t("halalBadge"))}</span>` : ""}
          ${price ? `<span class="badge-price">${esc(price)}</span>` : ""}
          ${cardTags(cafe).map(tag => `<span class="tag">${esc(tag)}</span>`).join("")}
        </div>
        <div class="card-actions">
          <button class="btn" type="button" data-open-detail="${esc(cafe.id)}">${esc(t("detailBtn"))}</button>
          <a class="btn btn-outline" href="${esc(mapsDirUrl(cafe))}" target="_blank" rel="noopener">${esc(t("navigateBtn"))}</a>
        </div>
      </div>
    </article>`;
}

function getFilteredCafes() {
  const q = state.q.trim().toLowerCase();
  const favIds = getFavorites();

  let list = DATA.cafes.filter(c => {
    if (state.road && c.road !== state.road) return false;
    if (state.size && c.size !== state.size) return false;
    if (state.category && c.category !== state.category) return false;
    if (state.favOnly && !favIds.includes(c.id)) return false;
    if (state.openOnly && !openStatus(c).open) return false;

    const f = c.features || {};
    if (state.chip === "halal" && !f.halal) return false;
    if (state.chip === "slowbar" && !(c.category || "").toLowerCase().includes("สโลว์บาร์") && !(c.name || "").toLowerCase().includes("slow")) return false;
    if (state.chip === "power" && !f.power) return false;
    if (state.chip === "wifi" && !f.wifi) return false;
    if (state.chip === "parking" && !f.parking) return false;

    if (q) {
      const hay = [
        c.name, c.road, c.area, c.address, c.category, c.description,
        ...(c.signature || []).map(s => s.name)
      ].join(" ").toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (state.sort === "name") {
    list.sort((a, b) => a.name.localeCompare(b.name, "th"));
  } else if (state.sort === "price") {
    list.sort((a, b) => (a.priceRef || 9999) - (b.priceRef || 9999));
  } else {
    // แนะนำก่อน: ร้านที่มีรูปจริง + ร้านแนะนำ/ยอดนิยมขึ้นต้น
    const score = c => (c.photos && c.photos.length ? 4 : 0) + (c.recommended ? 2 : 0) + (c.popular ? 1 : 0);
    list.sort((a, b) => score(b) - score(a));
  }
  return list;
}

function renderCafeGrid() {
  const list = getFilteredCafes();
  const visible = list.slice(0, state.shown);
  const favIds = getFavorites();

  const summaryEl = document.getElementById("resultSummary");
  summaryEl.innerHTML = state.lang === "en"
    ? `Showing <strong>${visible.length}</strong> of <strong>${list.length}</strong> ${t("shopUnit")}`
    : `แสดง <strong>${visible.length}</strong> จาก <strong>${list.length}</strong> ${t("shopUnit")}`;

  const activeRoutePill = document.getElementById("activeRoutePill");
  if (state.routeId) {
    const r = DATA.routes.find(x => x.id === state.routeId);
    if (r) {
      activeRoutePill.hidden = false;
      document.getElementById("activeRouteName").textContent = `${r.number} · ${state.lang === "en" ? r.titleEn : r.titleTh}`;
    }
  } else {
    activeRoutePill.hidden = true;
  }

  const hasFilters = Boolean(state.q || state.road || state.size || state.category || state.chip !== "all" || state.favOnly || state.openOnly || state.routeId);
  document.getElementById("resetFiltersBtn").hidden = !hasFilters;

  const grid = document.getElementById("cafeGrid");
  if (!visible.length) {
    grid.innerHTML = `<div class="empty-state">
      <h3>${esc(t("emptyTitle"))}</h3>
      <p>${esc(t("emptyDesc"))}</p>
      <button class="btn" type="button" id="emptyResetBtn">${esc(t("resetFilters"))}</button>
    </div>`;
    document.getElementById("loadMoreBtn").hidden = true;
    return;
  }

  grid.innerHTML = visible.map(c => {
    const isFav = favIds.includes(c.id);
    const st = openStatus(c);
    const price = priceHint(c);
    const hoursDisplay = c.hoursText || hoursOf(c, DAY_KEYS[bangkokNow().day]) || "";
    const tags = cardTags(c);
    const f = c.features || {};

    return `<article class="cafe-card">
      <div class="cafe-media">
        ${cafeMediaHTML(c, 0)}
        <button class="fav-btn${isFav ? " is-fav" : ""}" type="button" data-fav="${esc(c.id)}" aria-pressed="${isFav}" aria-label="${esc(c.name)}">
          ${heartSVG()}
        </button>
      </div>
      <div class="cafe-body">
        <h3 class="cafe-title">${esc(c.name)}</h3>
        <div class="cafe-meta">
          <span>${esc(c.road || c.area || "อ.เมืองปัตตานี")}</span>
          ${hoursDisplay ? `<span>${esc(hoursDisplay)}</span>` : ""}
        </div>
        <div class="cafe-badges">
          <span class="status-dot ${st.open ? "is-open" : ""}">${esc(st.label)}</span>
          ${f.halal ? `<span class="badge-halal">✓ ${esc(t("halalBadge"))}</span>` : ""}
          ${price ? `<span class="badge-price">${esc(price)}</span>` : ""}
        </div>
        ${tags.length ? `<div class="cafe-tags">${tags.map(tag => `<span class="tag">${esc(tag)}</span>`).join("")}</div>` : ""}
        <div class="cafe-footer-actions">
          <button class="btn btn-sm" type="button" data-open-detail="${esc(c.id)}">${esc(t("detailBtn"))}</button>
          <a class="btn btn-outline btn-sm" href="${esc(mapsDirUrl(c))}" target="_blank" rel="noopener">${esc(t("navigateBtn"))}</a>
        </div>
      </div>
    </article>`;
  }).join("");

  document.getElementById("loadMoreBtn").hidden = list.length <= state.shown;
}

function renderStoryAndStats() {
  const s = DATA.story || {};
  const totalCafes = DATA.cafes.length;
  const totalRoads = allRoads().length;
  const totalHalal = DATA.cafes.filter(c => c.features && c.features.halal).length;

  const caption = state.lang === "en" ? s.captionEn : s.captionTh;
  const quote = state.lang === "en" ? s.quoteEn : s.quoteTh;
  const author = state.lang === "en" ? s.authorEn : s.authorTh;
  const note = state.lang === "en" ? s.noteEn : s.noteTh;

  document.getElementById("storyMount").innerHTML = `
    <figure class="polaroid" style="margin:0;">
      <img src="${esc(s.image || "assets/story-local.jpg")}" alt="${esc(caption)}" loading="lazy">
      <figcaption>${esc(caption)}</figcaption>
    </figure>
    <div class="story-content">
      <div class="stats-grid">
        <div class="stat-box">
          <span class="stat-num">${totalCafes}</span>
          <span class="stat-label">${esc(t("statCafes"))}</span>
        </div>
        <div class="stat-box">
          <span class="stat-num">${totalRoads}</span>
          <span class="stat-label">${esc(t("statRoads"))}</span>
        </div>
        <div class="stat-box">
          <span class="stat-num">${totalHalal}</span>
          <span class="stat-label">${esc(t("statHalal"))}</span>
        </div>
      </div>
      <blockquote class="story-quote" style="margin:0;">
        “${esc(quote)}”
        <cite class="story-author">— ${esc(author)}</cite>
      </blockquote>
      <p class="story-note">${esc(note)}</p>
    </div>`;
}

function renderAboutAndFooter() {
  const m = DATA.meta || {};
  const prose = document.getElementById("aboutProse");
  const table = document.getElementById("criteriaTable");

  if (state.lang === "en") {
    prose.innerHTML = `
      <p><strong>Coffee in Tani</strong> is an editorial travel guide to cafes, slow bars, and traditional teahouses across Mueang Pattani. Built as a Year 3 Vocational Certificate capstone in Digital Business Technology at <strong>${esc(m.schoolEn)}</strong>.</p>
      <p>All listings are stored in a clean static JSON file so our student team can keep updating photos, seating sizes, Ramadan/Friday hours, and verified Halal statuses directly without complex server costs.</p>
      <p><strong>Project Team:</strong> ${esc(m.authorsEn)}</p>`;
    table.innerHTML = `
      <thead><tr><th>Criteria</th><th>Definition</th></tr></thead>
      <tbody>
        <tr><td>Cozy (S)</td><td>Up to 15 seats or takeaway-focused</td></tr>
        <tr><td>Medium (M)</td><td>16–40 seats</td></tr>
        <tr><td>Spacious (L)</td><td>40+ seats or multi-zone spaces</td></tr>
        <tr><td>Price Hint</td><td>Standard iced coffee reference price in THB</td></tr>
        <tr><td>Halal Badge</td><td>Displayed only when verified in local survey</td></tr>
      </tbody>`;
  } else {
    prose.innerHTML = `
      <p><strong>คอฟฟี่อินตานี</strong> พัฒนาขึ้นเพื่อเป็นคู่มือแนะนำคาเฟ่ สโลว์บาร์ และร้านน้ำชาในอำเภอเมืองปัตตานี จัดทำเป็นโครงงานจบระดับ ปวช.3 สาขาเทคโนโลยีธุรกิจดิจิทัล <strong>${esc(m.schoolTh)}</strong></p>
      <p>ข้อมูลร้านทั้งหมดจัดเก็บในรูปแบบไฟล์ข้อมูลแบบคงที่ที่อัปเดตได้สะดวก โดยเน้นการแสดงข้อมูลที่ใช้งานได้จริง เช่น เวลาเปิด-ปิดวันศุกร์ ขนาดที่นั่ง ราคาเครื่องดื่มอ้างอิง และสถานะฮาลาลที่ตรวจสอบแล้ว</p>
      <p><strong>ผู้จัดทำโครงงาน:</strong> ${esc(m.authorsTh)}</p>`;
    table.innerHTML = `
      <thead><tr><th>เกณฑ์การจัดหมวด</th><th>รายละเอียด</th></tr></thead>
      <tbody>
        <tr><td>ขนาด S (ร้านเล็ก)</td><td>ไม่เกิน 15 ที่นั่ง หรือเน้นซื้อกลับ</td></tr>
        <tr><td>ขนาด M (ร้านกลาง)</td><td>16–40 ที่นั่ง</td></tr>
        <tr><td>ขนาด L (ร้านใหญ่)</td><td>มากกว่า 40 ที่นั่ง หรือมีหลายโซน</td></tr>
        <tr><td>ราคาอ้างอิง</td><td>แสดงราคาเครื่องดื่มมาตรฐานเป็นบาท เพื่อให้เทียบระหว่างร้านได้ง่าย</td></tr>
        <tr><td>ป้ายฮาลาล</td><td>แสดงเฉพาะร้านที่ยืนยันข้อมูลจากการสำรวจจริง</td></tr>
      </tbody>`;
  }

  const emailEl = document.getElementById("footerEmail");
  emailEl.textContent = m.contactEmail || "coffeeintani@example.com";
  emailEl.href = "mailto:" + (m.contactEmail || "coffeeintani@example.com");
  document.getElementById("footerPhone").textContent = m.contactPhone || "073-331-XXX";
  document.getElementById("footerSchool").textContent = state.lang === "en" ? m.schoolEn : m.schoolTh;
  document.getElementById("footerDept").textContent = state.lang === "en" ? m.departmentEn : m.departmentTh;
  document.getElementById("footerAuthors").textContent = state.lang === "en" ? m.authorsEn : m.authorsTh;
  document.getElementById("footerCopyright").textContent = state.lang === "en"
    ? `© 2026 Coffee in Tani · ${m.schoolEn}`
    : `© 2569 Coffee in Tani | คอฟฟี่อินตานี · ${m.schoolTh}`;
  document.getElementById("footerUpdated").textContent = state.lang === "en"
    ? `${DATA.cafes.length} cafes listed · Updated ${m.updated}`
    : `ข้อมูลทั้งหมด ${DATA.cafes.length} ร้าน · อัปเดต ${m.updated}`;
}

function updateFavCounts() {
  const n = getFavorites().length;
  document.getElementById("favCountBadge").textContent = n ? ` (${n})` : "";
}

/* ---------- 7) โมดอลรายละเอียดร้าน & รีวิว ---------- */
function getReviewsMap() {
  return readStorage(STORAGE_KEYS.reviews, {});
}

function openDetailModal(id) {
  const cafe = DATA.cafes.find(c => c.id === id);
  if (!cafe) return;

  const modal = document.getElementById("detailModal");
  document.getElementById("detailModalTitle").textContent = cafe.name;

  const photos = cafe.photos || [];
  const st = openStatus(cafe);
  const price = priceHint(cafe);
  const f = cafe.features || {};
  const todayKey = DAY_KEYS[bangkokNow().day];
  const week = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];

  const galleryHTML = photos.length
    ? `<div class="detail-gallery-main"><img id="detailMainImg" src="${esc(photos[0])}" alt="${esc(cafe.name)}"></div>
       ${photos.length > 1 ? `<div class="detail-thumbs">${photos.map((p, i) =>
         `<button class="detail-thumb${i === 0 ? " is-active" : ""}" type="button" data-swap-img="${esc(p)}"><img src="${esc(p)}" alt="${esc(cafe.name)} ${i + 1}" loading="lazy"></button>`
       ).join("")}</div>` : ""}`
    : `<div class="detail-gallery-main">${cafeMediaHTML(cafe)}</div>`;

  let hoursHTML = "";
  if (cafe.statusNote) {
    hoursHTML = `<p style="color:#B83A2D;font-weight:600;">${esc(cafe.statusNote)}</p>`;
  } else if (hasHoursData(cafe)) {
    hoursHTML = `<table class="hours-tbl"><tbody>${week.map(k => {
      const h = hoursOf(cafe, k);
      return `<tr class="${k === todayKey ? "is-today" : ""}"><td>${esc(t("days")[k])}</td><td>${h ? esc(h.replace(/-/g, "–")) : esc(t("closedDay"))}</td></tr>`;
    }).join("")}</tbody></table>`;
  } else {
    hoursHTML = `<p style="color:var(--espresso-2);">${esc(cafe.hoursText || t("noHours"))}</p>`;
  }

  const menuHTML = (cafe.signature || []).length
    ? `<div class="detail-box"><h3>${esc(t("menuHeading"))}</h3><ul class="menu-rows">${cafe.signature.map(m =>
        `<li><span>${esc(m.name)}</span><strong>${m.price ? `฿${esc(m.price)}` : ""}</strong></li>`
      ).join("")}</ul></div>`
    : "";

  const activeFeatures = Object.keys(t("features")).filter(k => f[k]);
  const featuresHTML = activeFeatures.length
    ? `<div class="detail-box"><h3>${esc(t("amenitiesHeading"))}</h3><div class="cafe-tags">${activeFeatures.map(k =>
        `<span class="${k === "halal" ? "badge-halal" : "tag"}">${esc(t("features")[k])}</span>`
      ).join("")}</div></div>`
    : "";

  const reviews = getReviewsMap()[cafe.id] || [];
  const reviewsHTML = reviews.length
    ? reviews.map(r => `<div class="review-item"><div class="review-item-head"><strong>${esc(r.name)}</strong><span>${"★".repeat(r.rating)}</span></div><p>${esc(r.text)}</p></div>`).join("")
    : `<p style="color:var(--espresso-2);font-size:.92rem;margin-bottom:.75rem;">${esc(t("reviewEmpty"))}</p>`;

  document.getElementById("detailModalBody").innerHTML = `
    <div>${galleryHTML}</div>
    <div class="cafe-badges">
      <span class="status-dot ${st.open ? "is-open" : ""}">${esc(st.label)}</span>
      ${f.halal ? `<span class="badge-halal">✓ ${esc(t("halalBadge"))}</span>` : ""}
      ${price ? `<span class="badge-price">${esc(price)}</span>` : ""}
      ${cafe.category ? `<span class="tag">${esc(cafe.category)}</span>` : ""}
      ${cafe.size ? `<span class="tag">${esc(cafe.size)} · ${esc(t("sizeNames")[cafe.size])}</span>` : ""}
    </div>
    <div class="detail-cols">
      <div style="display:grid;gap:1rem;align-content:start;">
        ${cafe.description ? `<div class="detail-box"><p>${esc(cafe.description)}</p></div>` : ""}
        ${menuHTML}
        ${featuresHTML}
        <div class="detail-box">
          <h3>${esc(t("reviewsHeading"))}</h3>
          <div class="review-list" id="detailReviewList">${reviewsHTML}</div>
          <form id="reviewForm" data-cafe-id="${esc(cafe.id)}" class="form-grid">
            <div class="form-field">
              <input name="name" required type="text" placeholder="${esc(t("reviewNamePh"))}">
            </div>
            <div class="form-field">
              <select name="rating" aria-label="Rating">
                <option value="5">★★★★★ (5)</option>
                <option value="4">★★★★☆ (4)</option>
                <option value="3">★★★☆☆ (3)</option>
              </select>
            </div>
            <div class="form-field full">
              <textarea name="text" required placeholder="${esc(t("reviewTextPh"))}"></textarea>
            </div>
            <div class="form-field full">
              <button class="btn btn-sm" type="submit">${esc(t("reviewSubmit"))}</button>
            </div>
          </form>
        </div>
      </div>
      <div style="display:grid;gap:1rem;align-content:start;">
        <div class="detail-box">
          <h3>${esc(t("hoursHeading"))}</h3>
          ${hoursHTML}
        </div>
        <div class="detail-box">
          <h3>${esc(t("infoHeading"))}</h3>
          <p style="font-size:.92rem;color:var(--espresso-2);margin-bottom:.6rem;"><strong>${esc(t("addressLabel"))}:</strong> ${esc(cafe.address || cafe.road || "อ.เมืองปัตตานี")}</p>
          ${cafe.size ? `<p style="font-size:.92rem;color:var(--espresso-2);margin-bottom:.75rem;"><strong>${esc(t("sizeLabel"))}:</strong> ${esc(t("sizeNames")[cafe.size])} (${esc(t("sizeNotes")[cafe.size])})</p>` : ""}
          <div style="display:flex;gap:.5rem;flex-wrap:wrap;">
            <a class="btn btn-sm" href="${esc(mapsDirUrl(cafe))}" target="_blank" rel="noopener">${esc(t("navigateBtn"))}</a>
            <a class="btn btn-outline btn-sm" href="${esc(mapsOpenUrl(cafe))}" target="_blank" rel="noopener">${esc(t("openGmapsBtn"))}</a>
          </div>
          <iframe class="detail-map-iframe" src="${esc(mapsEmbedUrl(cafe))}" title="${esc(cafe.name)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
        </div>
      </div>
    </div>`;

  if (modal.showModal) modal.showModal();
}

/* ---------- 8) โมดอลแผนที่ ---------- */
function renderMapList() {
  const q = document.getElementById("mapSearchInput").value.trim().toLowerCase();
  const road = document.getElementById("mapRoadSelect").value;
  const items = DATA.cafes.filter(c =>
    (!road || c.road === road) &&
    (!q || (c.name + " " + c.road + " " + c.area).toLowerCase().includes(q))
  );
  const listEl = document.getElementById("mapList");
  listEl.innerHTML = items.map(c => `
    <button class="map-row${c.id === state.activeMapCafeId ? " is-active" : ""}" type="button" data-map-pick="${esc(c.id)}">
      <strong>${esc(c.name)}</strong>
      <span>${esc(c.road || c.area || "อ.เมืองปัตตานี")}${c.hoursText ? " · " + esc(c.hoursText) : ""}</span>
    </button>`).join("");
}

function selectMapCafe(id) {
  const c = DATA.cafes.find(x => x.id === id) || DATA.cafes[0];
  if (!c) return;
  state.activeMapCafeId = c.id;
  document.getElementById("mapActiveTitle").textContent = c.name;
  document.getElementById("mapActiveSub").textContent = c.address || c.road || "อ.เมืองปัตตานี";
  document.getElementById("mapDirBtn").href = mapsDirUrl(c);
  document.getElementById("mapOpenBtn").href = mapsOpenUrl(c);
  document.getElementById("mapIframe").src = mapsEmbedUrl(c);
  renderMapList();
}

function openMapModal(cafeId) {
  const modal = document.getElementById("mapModal");
  selectMapCafe(cafeId || state.activeMapCafeId || (DATA.cafes[0] && DATA.cafes[0].id));
  if (modal.showModal) modal.showModal();
}

/* ---------- 9) โมดอลแนะนำร้านใหม่ (localStorage drafts) ---------- */
function renderDrafts() {
  const drafts = readStorage(STORAGE_KEYS.drafts, []);
  const box = document.getElementById("draftsBox");
  const list = document.getElementById("draftsList");
  if (!drafts.length) {
    box.hidden = true;
    return;
  }
  box.hidden = false;
  list.innerHTML = drafts.map((d, idx) => `
    <div class="draft-item">
      <div>
        <strong>${esc(d.name)}</strong>
        <div style="font-size:.84rem;color:var(--espresso-2);">${esc(d.road)} · ${esc(d.size)}${d.category ? " · " + esc(d.category) : ""}</div>
      </div>
      <button class="btn btn-ghost btn-sm" type="button" data-delete-draft="${idx}">${esc(t("deleteBtn"))}</button>
    </div>`).join("");
}

function openSubmitModal() {
  renderDrafts();
  const modal = document.getElementById("submitModal");
  if (modal.showModal) modal.showModal();
}

/* ---------- 10) สลับภาษา TH / EN ทั้งหน้า ---------- */
function applyLanguage() {
  document.documentElement.lang = state.lang;
  document.title = t("pageTitle");

  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.getAttribute("data-i18n");
    if (I18N[state.lang][key]) el.textContent = t(key);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
    const key = el.getAttribute("data-i18n-placeholder");
    if (I18N[state.lang][key]) el.setAttribute("placeholder", t(key));
  });
  document.querySelectorAll("[data-lang]").forEach(btn => {
    btn.setAttribute("aria-pressed", String(btn.dataset.lang === state.lang));
  });

  renderFilterOptions();
  renderChips();
  renderRoutes();
  renderSpotlight();
  renderCafeGrid();
  renderStoryAndStats();
  renderAboutAndFooter();
  updateFavCounts();
}

/* ---------- 11) ผูก Event ทั้งหมด ---------- */
function bindEvents() {
  // สลับภาษา TH / EN
  document.addEventListener("click", e => {
    const langBtn = e.target.closest("[data-lang]");
    if (langBtn) {
      state.lang = langBtn.dataset.lang === "en" ? "en" : "th";
      writeStorage(STORAGE_KEYS.lang, state.lang);
      applyLanguage();
      return;
    }

    // กดหัวใจ
    const favBtn = e.target.closest("[data-fav]");
    if (favBtn) {
      toggleFavorite(favBtn.dataset.fav);
      return;
    }

    // เปิด Detail Modal
    const detailBtn = e.target.closest("[data-open-detail]");
    if (detailBtn) {
      openDetailModal(detailBtn.dataset.openDetail);
      return;
    }

    // สลับรูปใน Detail Modal
    const thumbBtn = e.target.closest("[data-swap-img]");
    if (thumbBtn) {
      const mainImg = document.getElementById("detailMainImg");
      if (mainImg) mainImg.src = thumbBtn.dataset.swapImg;
      document.querySelectorAll(".detail-thumb").forEach(b => b.classList.toggle("is-active", b === thumbBtn));
      return;
    }

    // เปิด Map Modal
    const mapTrigger = e.target.closest("[data-open-map], #navMapLink");
    if (mapTrigger) {
      e.preventDefault();
      openMapModal();
      return;
    }

    // เลือกร้านใน Map Modal
    const mapPick = e.target.closest("[data-map-pick]");
    if (mapPick) {
      selectMapCafe(mapPick.dataset.mapPick);
      return;
    }

    // เปิด Submit Modal
    if (e.target.closest("[data-open-submit]")) {
      openSubmitModal();
      return;
    }

    // ปิด Modal
    const closeBtn = e.target.closest("[data-close-modal]");
    if (closeBtn) {
      const dlg = closeBtn.closest("dialog");
      if (dlg) dlg.close();
      return;
    }

    // คลิกพื้นหลัง backdrop เพื่อปิด Modal
    if (e.target.tagName === "DIALOG") {
      e.target.close();
      return;
    }

    // ลบฉบับร่างร้านใหม่
    const delDraft = e.target.closest("[data-delete-draft]");
    if (delDraft) {
      const drafts = readStorage(STORAGE_KEYS.drafts, []);
      drafts.splice(Number(delDraft.dataset.deleteDraft), 1);
      writeStorage(STORAGE_KEYS.drafts, drafts);
      renderDrafts();
      return;
    }

    // กดการ์ดเส้นทาง 3 เส้นทาง -> กรองและเลื่อนไปที่รายการร้าน
    const routeBtn = e.target.closest("[data-route]");
    if (routeBtn) {
      const route = DATA.routes.find(r => r.id === routeBtn.dataset.route);
      if (route) {
        if (state.routeId === route.id) {
          state.routeId = "";
          state.road = "";
        } else {
          state.routeId = route.id;
          state.road = route.filterRoad;
        }
        state.shown = PAGE_SIZE;
        document.getElementById("filterRoad").value = state.road;
        renderRoutes();
        renderCafeGrid();
        document.getElementById("cafes").scrollIntoView({ behavior: "smooth" });
      }
      return;
    }

    // กด Quick Chips
    const chipBtn = e.target.closest("[data-chip]");
    if (chipBtn) {
      state.chip = chipBtn.dataset.chip;
      state.shown = PAGE_SIZE;
      renderChips();
      renderCafeGrid();
      return;
    }

    // ปุ่มล้างตัวกรอง (ใน toolbar และ empty state)
    if (e.target.closest("#resetFiltersBtn, #emptyResetBtn")) {
      resetAllFilters();
      return;
    }

    // ปิด Mobile Drawer เมื่อกดลิงก์
    if (e.target.closest("[data-close-drawer]")) {
      toggleMobileDrawer(false);
    }
  });

  // Mobile Menu & Search toggles
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const mobileSearchBtn = document.getElementById("mobileSearchBtn");
  mobileMenuBtn.addEventListener("click", () => {
    const open = !document.getElementById("mobileDrawer").classList.contains("is-open");
    toggleMobileDrawer(open);
    if (open) toggleMobileSearch(false);
  });
  mobileSearchBtn.addEventListener("click", () => {
    const open = !document.getElementById("mobileSearchBar").classList.contains("is-open");
    toggleMobileSearch(open);
    if (open) {
      toggleMobileDrawer(false);
      document.getElementById("mobileSearchInput").focus();
    }
  });

  // Sync search inputs (Navbar, Hero, Mobile)
  function applySearch(val, scrollToCafes = false) {
    state.q = val;
    state.shown = PAGE_SIZE;
    document.getElementById("filterQ").value = val;
    document.getElementById("navSearchInput").value = val;
    document.getElementById("mobileSearchInput").value = val;
    renderCafeGrid();
    if (scrollToCafes) document.getElementById("cafes").scrollIntoView({ behavior: "smooth" });
  }

  let debounce;
  document.getElementById("filterQ").addEventListener("input", e => {
    clearTimeout(debounce);
    debounce = setTimeout(() => applySearch(e.target.value, false), 180);
  });
  document.getElementById("heroFilterForm").addEventListener("submit", e => {
    e.preventDefault();
    applySearch(document.getElementById("filterQ").value, true);
  });
  document.getElementById("navSearchForm").addEventListener("submit", e => {
    e.preventDefault();
    applySearch(document.getElementById("navSearchInput").value, true);
  });
  document.getElementById("mobileSearchForm").addEventListener("submit", e => {
    e.preventDefault();
    applySearch(document.getElementById("mobileSearchInput").value, true);
    toggleMobileSearch(false);
  });

  // Dropdown filters
  document.getElementById("filterRoad").addEventListener("change", e => {
    state.road = e.target.value;
    state.routeId = "";
    state.shown = PAGE_SIZE;
    renderRoutes();
    renderCafeGrid();
  });
  document.getElementById("filterSize").addEventListener("change", e => {
    state.size = e.target.value;
    state.shown = PAGE_SIZE;
    renderCafeGrid();
  });
  document.getElementById("filterCategory").addEventListener("change", e => {
    state.category = e.target.value;
    state.shown = PAGE_SIZE;
    renderCafeGrid();
  });
  document.getElementById("sortSelect").addEventListener("change", e => {
    state.sort = e.target.value;
    renderCafeGrid();
  });

  // Directory toolbar toggles
  document.getElementById("favOnlyBtn").addEventListener("click", e => {
    state.favOnly = !state.favOnly;
    state.shown = PAGE_SIZE;
    e.currentTarget.setAttribute("aria-pressed", String(state.favOnly));
    renderCafeGrid();
  });
  document.getElementById("openNowBtn").addEventListener("click", e => {
    state.openOnly = !state.openOnly;
    state.shown = PAGE_SIZE;
    e.currentTarget.setAttribute("aria-pressed", String(state.openOnly));
    renderCafeGrid();
  });
  document.getElementById("clearRouteBtn").addEventListener("click", () => {
    state.routeId = "";
    state.road = "";
    document.getElementById("filterRoad").value = "";
    renderRoutes();
    renderCafeGrid();
  });
  document.getElementById("loadMoreBtn").addEventListener("click", () => {
    state.shown += PAGE_SIZE;
    renderCafeGrid();
  });

  // Map modal search/road filters
  document.getElementById("mapSearchInput").addEventListener("input", renderMapList);
  document.getElementById("mapRoadSelect").addEventListener("change", renderMapList);

  // Submit new cafe draft form
  document.getElementById("submitCafeForm").addEventListener("submit", e => {
    e.preventDefault();
    const form = e.currentTarget;
    const draft = {
      name: form.subName.value.trim(),
      road: form.subRoad.value.trim(),
      size: form.subSize.value,
      category: form.subCategory.value.trim(),
      hoursText: form.subHours.value.trim(),
      description: form.subDesc.value.trim(),
      features: {
        halal: form.halal.checked,
        wifi: form.wifi.checked,
        power: form.power.checked,
        parking: form.parking.checked
      },
      savedAt: new Date().toISOString().slice(0, 10)
    };
    const drafts = readStorage(STORAGE_KEYS.drafts, []);
    drafts.unshift(draft);
    writeStorage(STORAGE_KEYS.drafts, drafts);
    form.reset();
    renderDrafts();
    showToast(t("toastDraftSaved"));
  });

  document.getElementById("copyDraftsBtn").addEventListener("click", () => {
    const drafts = readStorage(STORAGE_KEYS.drafts, []);
    navigator.clipboard?.writeText(JSON.stringify(drafts, null, 2)).then(() => showToast(t("toastCopied")));
  });

  // Review submit inside Detail Modal (event delegation)
  document.getElementById("detailModalBody").addEventListener("submit", e => {
    const form = e.target.closest("#reviewForm");
    if (!form) return;
    e.preventDefault();
    const cafeId = form.dataset.cafeId;
    const map = getReviewsMap();
    const list = map[cafeId] || [];
    list.unshift({
      name: form.name.value.trim(),
      rating: Number(form.rating.value) || 5,
      text: form.text.value.trim(),
      date: new Date().toISOString().slice(0, 10)
    });
    map[cafeId] = list;
    writeStorage(STORAGE_KEYS.reviews, map);
    showToast(t("toastReviewSaved"));
    openDetailModal(cafeId);
  });
}

function toggleMobileDrawer(open) {
  document.getElementById("mobileDrawer").classList.toggle("is-open", open);
  document.getElementById("mobileMenuBtn").setAttribute("aria-expanded", String(open));
}

function toggleMobileSearch(open) {
  document.getElementById("mobileSearchBar").classList.toggle("is-open", open);
  document.getElementById("mobileSearchBtn").setAttribute("aria-expanded", String(open));
}

function resetAllFilters() {
  state.q = "";
  state.road = "";
  state.size = "";
  state.category = "";
  state.chip = "all";
  state.routeId = "";
  state.favOnly = false;
  state.openOnly = false;
  state.shown = PAGE_SIZE;

  document.getElementById("filterQ").value = "";
  document.getElementById("navSearchInput").value = "";
  document.getElementById("mobileSearchInput").value = "";
  document.getElementById("filterRoad").value = "";
  document.getElementById("filterSize").value = "";
  document.getElementById("filterCategory").value = "";
  document.getElementById("favOnlyBtn").setAttribute("aria-pressed", "false");
  document.getElementById("openNowBtn").setAttribute("aria-pressed", "false");

  renderChips();
  renderRoutes();
  renderCafeGrid();
}

/* ---------- 12) รองรับลิงก์เดิม (#cafe=a1, ?road=...) ---------- */
function handleDeepLink() {
  const hash = location.hash;
  if (hash.startsWith("#cafe=")) {
    const id = decodeURIComponent(hash.slice(6));
    openDetailModal(id);
  } else if (hash === "#map") {
    openMapModal();
  }
  const params = new URLSearchParams(location.search);
  if (params.get("q")) { state.q = params.get("q"); document.getElementById("filterQ").value = state.q; }
  if (params.get("road")) { state.road = params.get("road"); document.getElementById("filterRoad").value = state.road; }
  if (params.get("size")) { state.size = params.get("size"); document.getElementById("filterSize").value = state.size; }
  if (params.get("cat")) { state.category = params.get("cat"); document.getElementById("filterCategory").value = state.category; }
  if (params.toString()) renderCafeGrid();
}

/* ---------- เริ่มต้นทำงาน ---------- */
async function init() {
  await loadData();
  bindEvents();
  applyLanguage();
  handleDeepLink();
}

init();
