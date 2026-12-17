/* =============================================================
   detail.js — หน้ารายละเอียดร้าน (detail.html?id=...)
   -------------------------------------------------------------
   รองรับร้านที่ยังเก็บข้อมูลไม่ครบ: ช่องไหนไม่มีข้อมูลจะซ่อนไว้
   และรองรับการดูรูปเพิ่ม (ถ้ามีมากกว่า 3 รูป) พร้อมคลิกขยายรูป
   ============================================================= */

const root = document.getElementById("detail");
const id = new URLSearchParams(location.search).get("id");
const cafe = findCafe(id);

if (!cafe) {
  root.innerHTML = `<div class="empty" style="padding-block:8rem">
    <h3>ไม่พบร้านนี้</h3>
    <p>ร้านอาจถูกย้ายหรือลบออกจากคู่มือแล้ว</p>
    <p style="margin-top:1.5rem"><a class="btn" href="cafes.html">กลับไปหน้าคาเฟ่ทั้งหมด</a></p>
  </div>`;
} else {
  document.title = cafe.name + " — " + SITE.name;
  renderDetail(cafe);
}

function renderDetail(c) {
  const f = c.features || {};
  const contact = c.contact || {};
  const photos = c.photos || [];
  const todayKey = DAY_KEYS[bangkokNow().day];

  /* ----- เวลาเปิด-ปิด ----- */
  const week = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
  let hoursContent = "";
  if (c.statusNote) {
    hoursContent = `<p class="hours-note">${esc(c.statusNote)}</p>`;
  } else if (hasHoursData(c)) {
    const rows = week.map(k => {
      const h = hoursOf(c, k);
      return `<tr class="${k === todayKey ? "today" : ""}">
        <td>${DAY_TH[k]}</td>
        <td>${h ? esc(h.replace(/-/g, "–")) : '<span class="closed">ปิด</span>'}</td>
      </tr>`;
    }).join("");
    hoursContent = `<table class="hours"><tbody>${rows}</tbody></table>
      <p class="updated">ช่วงรอมฎอนและวันหยุดยาว เวลาอาจเปลี่ยน</p>`;
  } else {
    hoursContent = `<p class="muted">${esc(c.hoursText || "ยังไม่ระบุเวลาเปิด-ปิด")}</p>`;
  }

  /* ----- เมนูเด่น (รองรับทั้งเมนูที่มีราคา, ช่วงราคา และเมนูที่ยังไม่ระบุราคา) ----- */
  const menu = (c.signature || []).map(m => {
    const pricePart = m.price ? `<span class="dots"></span><span>${esc(m.price)} บาท</span>` : "";
    return `<li><b>${esc(m.name)}</b>${pricePart}</li>`;
  }).join("");

  /* ----- สิ่งอำนวยความสะดวก (แสดงเฉพาะรายการที่มีข้อมูลยืนยัน) ----- */
  const featKeys = Object.keys(FEATURE_TH);
  const recordedKeys = featKeys.filter(k => k in f);
  const feats = recordedKeys.length
    ? [...recordedKeys.filter(k => f[k]), ...recordedKeys.filter(k => !f[k] && k !== "halal")]
        .map(k => `<li class="${f[k] ? "" : "off"}">${FEATURE_TH[k]}</li>`).join("")
    : "";

  /* ----- ช่องทางติดต่อ ----- */
  const contacts = [
    contact.phone && `<a href="tel:${esc(contact.phone.replace(/\s/g, ""))}">${esc(contact.phone)}</a>`,
    contact.facebook && `<a href="${esc(contact.facebook)}" target="_blank" rel="noopener">Facebook</a>`,
    contact.instagram && `<a href="${esc(contact.instagram)}" target="_blank" rel="noopener">Instagram</a>`,
    contact.line && `<span>LINE: ${esc(contact.line)}</span>`
  ].filter(Boolean).join(" · ");

  /* ----- รูปเพิ่มเติม: ใส่ตั้งแต่รูปที่ 2 เป็นต้นไป (รูปที่ 2–3 แสดงเฉพาะบนมือถือ เพราะบนคอมโชว์ใน .gallery แล้ว) ----- */
  const extraPhotos = photos.slice(1).map((file, idx) => {
    const mobileOnly = idx < 2 ? " thumb-mobile-only" : "";
    return `<button class="thumb${mobileOnly}" type="button" data-src="${esc(photoUrl(file))}" aria-label="ดูรูปที่ ${idx + 2}">
       <img src="${esc(photoUrl(file))}" alt="${esc(c.name)} รูปที่ ${idx + 2}" loading="lazy">
     </button>`;
  }).join("");
  const extraClass = photos.length <= 3 ? "gallery-extra gallery-extra-mobile-only" : "gallery-extra";

  /* ----- ร้านอื่นบนถนนเดียวกัน (สูงสุด 3 ร้าน) ----- */
  const nearby = c.road ? CAFES.filter(x => x.road === c.road && x.id !== c.id).slice(0, 3) : [];

  root.innerHTML = `
    <nav class="crumbs" aria-label="ตำแหน่งหน้า">
      <a href="index.html">หน้าหลัก</a> / <a href="cafes.html">คาเฟ่ทั้งหมด</a>${c.road ? ` / <a href="cafes.html?road=${encodeURIComponent(c.road)}">${esc(c.road)}</a>` : (c.area ? ` / <span>${esc(c.area)}</span>` : "")}
    </nav>

    <header class="detail-head">
      <div>
        <p class="eyebrow">${esc(c.category || "คาเฟ่ในเมืองปัตตานี")}</p>
        <h1>${esc(c.name)}</h1>
        <div class="detail-tags">
          ${statusHTML(c)}
          ${c.road ? `<span>${esc(c.road)}${c.area ? " · " + esc(c.area) : ""}</span>` : ""}
          ${c.size ? `<span>${esc(SIZE_TH[c.size])} (${esc(c.size)})</span>` : ""}
          ${c.priceRef ? `<span>${priceHTML(c)} · ${esc(c.priceRef)} บาท</span>` : ""}
        </div>
      </div>
      <div class="detail-actions">
        ${favButtonHTML(c, "fav-pill")}
        <a class="btn" href="${esc(mapsDirUrl(c))}" target="_blank" rel="noopener">
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M2 8l12-6-6 12-1.5-4.5z"/></svg>
          นำทาง
        </a>
        <a class="btn btn-line" href="${esc(mapsOpenUrl(c))}" target="_blank" rel="noopener">เปิดใน Google Maps</a>
      </div>
    </header>

    <!-- แกลเลอรี 3 รูปหลัก -->
    <section class="gallery" aria-label="รูปร้าน">
      <div class="g-slot" data-has="${photos[0] ? "1" : "0"}">${mediaHTML(c, 0, true)}</div>
      <div class="g-slot" data-has="${photos[1] ? "1" : "0"}">${mediaHTML(c, 1)}</div>
      <div class="g-slot" data-has="${photos[2] ? "1" : "0"}">${mediaHTML(c, 2)}</div>
    </section>
    ${extraPhotos ? `<div class="${extraClass}" aria-label="รูปเพิ่มเติม">${extraPhotos}</div>` : ""}

    <div class="detail-body">
      <div>
        <section class="block">
          ${c.description
            ? `<p class="desc">${esc(c.description)}</p>`
            : `<p class="muted">กำลังรวบรวมรายละเอียดเพิ่มเติมของร้านนี้</p>`}
        </section>

        ${menu ? `<section class="block">
          <h2>เมนูเด่น</h2>
          <ul class="plain menu-list">${menu}</ul>
          ${c.priceRef ? `<p class="updated">ราคาเครื่องดื่มอ้างอิง ${esc(c.priceRef)} บาท</p>` : ""}
        </section>` : ""}

        ${feats ? `<section class="block">
          <h2>สิ่งอำนวยความสะดวก</h2>
          <ul class="plain feat">${feats}</ul>
        </section>` : ""}

        ${nearby.length ? `<section class="block">
          <h2>ร้านอื่นบน ${esc(c.road)}</h2>
          <div class="grid grid-3">${nearby.map(x => cardHTML(x)).join("")}</div>
        </section>` : ""}
      </div>

      <aside>
        <div class="aside">
          <h2>เวลาเปิด-ปิด</h2>
          ${hoursContent}
        </div>
        <div class="aside">
          <dl class="info-list" style="margin:0">
            ${(c.address || c.road) ? `<div><dt>ที่อยู่</dt><dd>${esc(c.address || c.road + " อ.เมืองปัตตานี")}</dd></div>` : ""}
            ${c.size ? `<div><dt>ขนาดร้าน</dt><dd>${esc(SIZE_TH[c.size])} · ${esc(SIZE_NOTE[c.size])}</dd></div>` : ""}
            ${contacts ? `<div><dt>ติดต่อ</dt><dd>${contacts}</dd></div>` : ""}
          </dl>
          <iframe class="map-embed" src="${esc(mapsEmbedUrl(c))}" title="แผนที่ ${esc(c.name)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
          ${c.updated ? `<p class="updated">ตรวจสอบข้อมูลล่าสุด ${esc(dateTH(c.updated))}</p>` : ""}
        </div>
      </aside>
    </div>

    <!-- กล่องขยายรูปเมื่อคลิก -->
    <dialog class="lightbox" id="lightbox" aria-label="ดูรูปขนาดใหญ่">
      <button class="lightbox-close" type="button" aria-label="ปิด">×</button>
      <img id="lightboxImg" alt="">
    </dialog>`;

  // ให้ปุ่มถูกใจในหัวข้อแสดงข้อความกำกับ
  const favBtn = root.querySelector(".fav-pill");
  if (favBtn) {
    const setLabel = () => {
      const pressed = favBtn.getAttribute("aria-pressed") === "true";
      favBtn.innerHTML = `${heartSVG()}<span>${pressed ? "ถูกใจแล้ว" : "ถูกใจ"}</span>`;
    };
    setLabel();
    window.addEventListener("favorites-changed", setLabel);
  }

  // คลิกที่รูปเพื่อขยายดู
  const box = document.getElementById("lightbox");
  const boxImg = document.getElementById("lightboxImg");
  root.addEventListener("click", e => {
    const img = e.target.closest(".gallery img, .gallery-extra img");
    if (!img || !box.showModal) return;
    boxImg.src = img.src;
    boxImg.alt = img.alt;
    box.showModal();
  });
  box?.addEventListener("click", e => {
    if (e.target === box || e.target.closest(".lightbox-close")) box.close();
  });
}
