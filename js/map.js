/* =============================================================
   map.js — หน้าแผนที่ (map.html)
   -------------------------------------------------------------
   ใช้ Google Maps แบบฝัง (iframe) ซึ่งไม่ต้องใช้ API Key
   คลิกร้านในรายการซ้าย → แผนที่ด้านขวาเลื่อนไปที่ร้านนั้น
   ============================================================= */

const list = document.getElementById("mapList");
const frame = document.getElementById("mapFrame");
const label = document.getElementById("mapLabel");
const openBtn = document.getElementById("mapOpenBtn");
const qInput = document.getElementById("mQ");
const roadSelect = document.getElementById("mRoad");

roadSelect.insertAdjacentHTML("beforeend", allRoads().map(r => `<option>${esc(r)}</option>`).join(""));

let activeId = null;

function renderList() {
  const q = qInput.value.trim().toLowerCase();
  const road = roadSelect.value;
  const items = CAFES
    .filter(c => (!road || c.road === road) && (!q || (c.name + " " + c.road + " " + c.area).toLowerCase().includes(q)))
    .sort((a, b) => (a.road || "ฮ").localeCompare(b.road || "ฮ", "th") || a.name.localeCompare(b.name, "th"));

  if (!items.length) {
    list.innerHTML = `<p class="empty">ไม่พบร้าน</p>`;
    return;
  }

  list.innerHTML = items.map((c, i) => `
    <article class="map-item${c.id === activeId ? " is-active" : ""}" data-id="${esc(c.id)}" tabindex="0">
      <span class="num">${String(i + 1).padStart(2, "0")}</span>
      <div>
        <h3>${esc(c.name)}</h3>
        <p>${esc(c.road || c.area || "อ.เมืองปัตตานี")}${c.category ? " · " + esc(c.category) : ""}</p>
        ${statusHTML(c)}
        <div class="acts">
          <a href="${esc(mapsDirUrl(c))}" target="_blank" rel="noopener">นำทาง</a>
          <a href="detail.html?id=${encodeURIComponent(c.id)}">รายละเอียด</a>
        </div>
      </div>
    </article>`).join("");
}

function showOnMap(id) {
  const c = findCafe(id);
  if (!c) return;
  activeId = id;
  frame.src = mapsEmbedUrl(c);
  frame.title = "แผนที่ " + c.name;
  label.textContent = c.name + (c.road ? " · " + c.road : "");
  if (openBtn) openBtn.href = mapsOpenUrl(c);
  list.querySelectorAll(".map-item").forEach(item => item.classList.toggle("is-active", item.dataset.id === id));
  if (window.matchMedia("(max-width: 960px)").matches) window.scrollTo({ top: 0, behavior: "smooth" });
}

list.addEventListener("click", e => {
  if (e.target.closest("a")) return;
  const item = e.target.closest(".map-item");
  if (item) showOnMap(item.dataset.id);
});
list.addEventListener("keydown", e => {
  const item = e.target.closest(".map-item");
  if (item && e.key === "Enter" && e.target === item) showOnMap(item.dataset.id);
});

qInput.addEventListener("input", renderList);
roadSelect.addEventListener("change", renderList);

const startId = new URLSearchParams(location.search).get("id");
renderList();
if (startId) showOnMap(startId);
else if (CAFES.length) showOnMap(CAFES[0].id);
