/* =============================================================
   cafes.js — หน้าคาเฟ่ทั้งหมด (cafes.html)
   -------------------------------------------------------------
   การทำงาน
   1) อ่านค่าตัวกรองจาก URL (เช่น cafes.html?road=ถ.ปัตตานีภิรมย์)
   2) กรองตามคำค้น, ถนน, ประเภท, ขนาด S/M/L, เปิดอยู่ตอนนี้, นั่งทำงานได้ และร้านที่ถูกใจ
   3) แสดงทีละ 24 ร้าน กด "แสดงเพิ่ม" เพื่อดูต่อ (รองรับ 60–100 ร้าน)
   ============================================================= */

const PAGE_SIZE = 24;

const state = {
  q: "", road: "", cat: "", size: "",
  open: false, work: false, fav: false,
  sort: "name", shown: PAGE_SIZE
};

const el = {
  q: document.getElementById("fQ"),
  road: document.getElementById("fRoad"),
  cat: document.getElementById("fCat"),
  size: document.getElementById("fSize"),
  open: document.getElementById("fOpen"),
  work: document.getElementById("fWork"),
  fav: document.getElementById("fFav"),
  favCount: document.getElementById("fFavCount"),
  reset: document.getElementById("fReset"),
  sort: document.getElementById("fSort"),
  grid: document.getElementById("cafeGrid"),
  count: document.getElementById("resultCount"),
  more: document.getElementById("loadMore")
};

/* ----- 1) สร้างตัวเลือกใน Dropdown จากข้อมูลจริง ----- */
el.road.insertAdjacentHTML("beforeend", allRoads().map(r => `<option>${esc(r)}</option>`).join(""));
el.cat.insertAdjacentHTML("beforeend", allCategories().map(c => `<option>${esc(c)}</option>`).join(""));

/* ----- 2) อ่านค่าจาก URL ----- */
const params = new URLSearchParams(location.search);
state.q = params.get("q") || "";
state.road = params.get("road") || "";
state.cat = params.get("cat") || "";
state.size = params.get("size") || "";
state.open = params.get("open") === "1";
state.work = params.get("work") === "1";
state.fav = params.get("fav") === "1";
state.sort = params.get("sort") || "name";

/* ----- 3) กรองและเรียงข้อมูล ----- */
function getResults() {
  const q = state.q.trim().toLowerCase();
  const favIds = getFavorites();

  let list = CAFES.filter(c => {
    if (state.road && c.road !== state.road) return false;
    if (state.cat && c.category !== state.cat) return false;
    if (state.size && c.size !== state.size) return false;
    if (state.open && !openStatus(c).open) return false;
    if (state.work && !isWorkFriendly(c)) return false;
    if (state.fav && !favIds.includes(c.id)) return false;
    if (q) {
      const text = [c.name, c.road, c.area, c.category, ...(c.signature || []).map(s => s.name)]
        .join(" ").toLowerCase();
      if (!text.includes(q)) return false;
    }
    return true;
  });

  if (state.sort === "new") list.sort((a, b) => (b.opened || "").localeCompare(a.opened || ""));
  else if (state.sort === "price") list.sort((a, b) => (a.priceRef || 9999) - (b.priceRef || 9999));
  else list.sort((a, b) => a.name.localeCompare(b.name, "th"));
  return list;
}

/* ----- 4) แสดงผล ----- */
function render() {
  const list = getResults();
  const visible = list.slice(0, state.shown);

  el.count.innerHTML = `พบ <b>${list.length}</b> ร้าน${list.length !== CAFES.length ? ` จากทั้งหมด ${CAFES.length}` : ""}`;

  el.grid.innerHTML = visible.length
    ? visible.map(c => cardHTML(c)).join("")
    : `<div class="empty" style="grid-column:1/-1">
         <h3>ไม่พบร้านที่ตรงกับตัวกรอง</h3>
         <p>${state.fav ? "ยังไม่มีร้านที่กดถูกใจ หรือไม่มีร้านที่ตรงกับตัวกรองอื่น ๆ" : "ลองเอาตัวกรองบางอันออก หรือค้นด้วยคำอื่น"}</p>
       </div>`;

  el.more.hidden = list.length <= state.shown;
  el.reset.hidden = !(state.q || state.road || state.cat || state.size || state.open || state.work || state.fav);
  syncControls();
  syncUrl();
}

function syncControls() {
  el.q.value = state.q;
  el.road.value = state.road;
  el.cat.value = state.cat;
  el.sort.value = state.sort;
  el.size.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.size === state.size));
  el.open.setAttribute("aria-pressed", state.open);
  el.work.setAttribute("aria-pressed", state.work);
  el.fav.setAttribute("aria-pressed", state.fav);
  const nFav = getFavorites().length;
  el.favCount.textContent = nFav ? ` (${nFav})` : "";
}

function syncUrl() {
  const p = new URLSearchParams();
  if (state.q) p.set("q", state.q);
  if (state.road) p.set("road", state.road);
  if (state.cat) p.set("cat", state.cat);
  if (state.size) p.set("size", state.size);
  if (state.open) p.set("open", "1");
  if (state.work) p.set("work", "1");
  if (state.fav) p.set("fav", "1");
  if (state.sort !== "name") p.set("sort", state.sort);
  const qs = p.toString();
  try { history.replaceState(null, "", qs ? "?" + qs : location.pathname); } catch (e) {}
}

function update(changes) {
  Object.assign(state, changes, { shown: PAGE_SIZE });
  render();
}

/* ----- 5) ผูกเหตุการณ์ ----- */
let typing;
el.q.addEventListener("input", () => {
  clearTimeout(typing);
  typing = setTimeout(() => update({ q: el.q.value }), 200);
});
el.road.addEventListener("change", () => update({ road: el.road.value }));
el.cat.addEventListener("change", () => update({ cat: el.cat.value }));
el.sort.addEventListener("change", () => update({ sort: el.sort.value }));
el.size.addEventListener("click", e => {
  const btn = e.target.closest("button");
  if (btn) update({ size: btn.dataset.size });
});
el.open.addEventListener("click", () => update({ open: !state.open }));
el.work.addEventListener("click", () => update({ work: !state.work }));
el.fav.addEventListener("click", () => update({ fav: !state.fav }));
el.reset.addEventListener("click", () => update({ q: "", road: "", cat: "", size: "", open: false, work: false, fav: false }));
el.more.addEventListener("click", () => { state.shown += PAGE_SIZE; render(); });

// อัปเดตตัวเลข/รายการเมื่อผู้ใช้กดหัวใจบนการ์ด
window.addEventListener("favorites-changed", () => {
  if (state.fav) render();
  else syncControls();
});

render();
