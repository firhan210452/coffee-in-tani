/* =============================================================
   home.js — สคริปต์หน้าแรก (index.html)
   ============================================================= */

/* ----- 1) ปุ่มตัวกรองด่วน 3 ปุ่มใต้แบนเนอร์ (ถนน/ซอย, ขนาดร้าน, ประเภทร้าน) ----- */
function setupQuickFilters() {
  const wrap = document.getElementById("quickFilters");
  if (!wrap) return;

  // เติมรายการถนนจากข้อมูลจริง
  const roadMenu = document.getElementById("qRoadMenu");
  roadMenu.innerHTML = allRoads().map(road => {
    const count = CAFES.filter(c => c.road === road).length;
    return `<a href="cafes.html?road=${encodeURIComponent(road)}"><span>${esc(road)}</span><small>${count} ร้าน</small></a>`;
  }).join("");

  // เติมรายการขนาดร้าน S / M / L
  const sizeMenu = document.getElementById("qSizeMenu");
  sizeMenu.innerHTML = ["S", "M", "L"].map(sz => {
    const count = CAFES.filter(c => c.size === sz).length;
    return `<a href="cafes.html?size=${sz}"><span>${sz} · ${esc(SIZE_TH[sz])} <em class="muted">(${esc(SIZE_NOTE[sz])})</em></span><small>${count} ร้าน</small></a>`;
  }).join("");

  // เติมรายการประเภทร้านจากข้อมูลจริง
  const catMenu = document.getElementById("qCatMenu");
  catMenu.innerHTML = allCategories().map(cat => {
    const count = CAFES.filter(c => c.category === cat).length;
    return `<a href="cafes.html?cat=${encodeURIComponent(cat)}"><span>${esc(cat)}</span><small>${count} ร้าน</small></a>`;
  }).join("");

  function closeAll() {
    wrap.querySelectorAll(".qdrop").forEach(d => d.classList.remove("is-open"));
    wrap.querySelectorAll(".qpill").forEach(b => b.setAttribute("aria-expanded", "false"));
  }

  // เปิด/ปิดเมนูเมื่อคลิกที่ปุ่มตัวกรอง
  wrap.addEventListener("click", e => {
    const btn = e.target.closest(".qpill");
    if (!btn) return;
    e.stopPropagation();
    const drop = btn.closest(".qdrop");
    const willOpen = !drop.classList.contains("is-open");
    closeAll();
    if (willOpen) {
      drop.classList.add("is-open");
      btn.setAttribute("aria-expanded", "true");
    }
  });

  // คลิกข้างนอกหรือกด Esc ให้ปิดเมนู
  document.addEventListener("click", e => { if (!e.target.closest("#quickFilters")) closeAll(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeAll(); });
}

setupQuickFilters();


/* ----- 2) คาเฟ่แนะนำ (ตามภาพตัวอย่าง: 3 ร้านบนสุด) ----- */
const recommended = CAFES.filter(c => c.recommended).slice(0, 6);
document.getElementById("recommendedGrid").innerHTML = recommended.map(c => cardHTML(c)).join("");


/* ----- 3) คาเฟ่ยอดนิยม (เลื่อนลงมาด้านล่าง) ----- */
const popular = CAFES.filter(c => c.popular).slice(0, 6);
document.getElementById("popularGrid").innerHTML = popular.map(c => cardHTML(c)).join("");


/* ----- 4) คาเฟ่เปิดใหม่ ----- */
const newest = [...CAFES]
  .filter(c => c.opened)
  .sort((a, b) => b.opened.localeCompare(a.opened))
  .slice(0, 3);

document.getElementById("newGrid").innerHTML = newest.length
  ? newest.map(c => cardHTML(c, "เปิดเมื่อ " + monthTH(c.opened))).join("")
  : `<div class="empty-inline" style="grid-column:1/-1">
       <p>กำลังรวบรวมข้อมูลเดือนเปิดร้าน — เมื่อเพิ่มค่า <code>opened</code> ใน <code>js/data.js</code> ร้านเปิดใหม่จะมาแสดงที่นี่อัตโนมัติ</p>
     </div>`;


/* ----- 5) ปุ่มและจำนวนร้านน้ำชา ----- */
const teaCount = CAFES.filter(c => c.category === "ร้านน้ำชา").length;
const teaEl = document.getElementById("teaCount");
if (teaEl) {
  teaEl.textContent = teaCount ? `(${teaCount})` : "";
  const teaBtn = teaEl.closest("a");
  if (teaBtn && !teaCount) teaBtn.href = "cafes.html?q=" + encodeURIComponent("ชา");
}


/* ----- 6) รายชื่อถนน + จำนวนร้าน ----- */
document.getElementById("roadList").innerHTML = allRoads().map(road => {
  const count = CAFES.filter(c => c.road === road).length;
  return `<a href="cafes.html?road=${encodeURIComponent(road)}"><b>${esc(road)}</b><span>${count} ร้าน</span></a>`;
}).join("");
