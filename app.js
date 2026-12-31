/* =============================================================
   app.js — Coffee in Tani | คอฟฟี่อินตานี
   -------------------------------------------------------------
   1) พจนานุกรม 2 ภาษา (TH / EN) ครอบคลุมข้อความและ aria-label
   2) โหลดข้อมูลจาก data/cafes.json พร้อมสถานะกำลังโหลดและกรณีผิดพลาด
   3) เวลาเปิด-ปิดด้วย Intl.DateTimeFormat (รองรับ Safari ครบถ้วน)
   4) ตัวกรองหลายชิปพร้อมกัน (AND), ค้นหาคำอำนวยความสะดวก 2 ภาษา
   5) รองรับปุ่ม Back / ลิงก์แชร์ (#cafe=...) ด้วย History API
   6) ไฮไลต์เมนูตามการเลื่อนด้วย IntersectionObserver
   ============================================================= */

"use strict";

/* ---------- 1) พจนานุกรมภาษาไทย / อังกฤษ ---------- */
const I18N = {
  th: {
    pageTitle: "Coffee in Tani | คอฟฟี่อินตานี — คู่มือเที่ยวคาเฟ่เมืองปัตตานี",
    skipToMain: "ข้ามไปยังเนื้อหาหลัก",
    navHome: "หน้าแรก",
    navCafes: "คาเฟ่ทั้งหมด",
    navMap: "แผนที่",
    navAbout: "เกี่ยวกับเรา",
    searchLabel: "ค้นหาร้านกาแฟ",
    navSearchPlaceholder: "ค้นหาร้านกาแฟ...",
    heroSearchPlaceholder: "ค้นหาชื่อร้าน ถนน เมนู หรือฮาลาล...",
    mobileSearchHint: "ค้นหาด้วยชื่อร้านหรือเมนู แตะไอคอนค้นหาด้านบน",
    addCafeBtn: "+ แนะนำร้านใหม่",
    addCafeBtnLocal: "+ จดร้านใหม่",
    heroKicker: "เสน่ห์คาเฟ่และวัฒนธรรมมลายูตานี",
    heroTitleSub: "คอฟฟี่อินตานี",
    heroSubtitle: "ค้นพบคาเฟ่และร้านกาแฟในเมืองปัตตานี ตามขนาด ถนน และประเภทร้าน",
    livePill: n => `ตอนนี้เปิดอยู่ ${n} ร้าน`,
    startHereHeading: "เริ่มจากตรงไหนดี",
    startHereSub: "เลือกสไตล์ที่กำลังมองหา ระบบจะคัดร้านที่ใช่ให้ทันที",
    startWorkTitle: "นั่งทำงานทั้งวัน",
    startWorkSub: "มีปลั๊กไฟและ Wi-Fi",
    startHalalTitle: "ฮาลาลทั้งร้าน",
    startHalalSub: "ยืนยันจากการสำรวจ",
    startSlowbarTitle: "สโลว์บาร์",
    startSlowbarSub: "กาแฟดริปและสเปเชียลตี้",
    startOpenTitle: "เปิดอยู่ตอนนี้",
    startOpenSub: "พร้อมแวะได้ทันที",
    searchBtn: "ค้นหา",
    allRoadsOpt: "ถนน/ซอย",
    allSizesOpt: "ขนาดร้าน S/M/L",
    sizeSOpt: "S · ร้านเล็ก (ไม่เกิน 15 ที่นั่ง)",
    sizeMOpt: "M · ร้านกลาง (16–40 ที่นั่ง)",
    sizeLOpt: "L · ร้านใหญ่ (มากกว่า 40 ที่นั่ง)",
    allCatsOpt: "ประเภทร้าน",
    chipAll: "ทั้งหมด",
    chipHalal: "ฮาลาล",
    chipSlowbar: "สโลว์บาร์",
    chipPower: "มีปลั๊กไฟ",
    chipWifi: "Wi-Fi",
    chipParking: "ที่จอดรถ",
    openMapBtn: "เปิดแผนที่เมืองปัตตานี",
    spotlightHeading: "คาเฟ่แนะนำอันดับหนึ่ง",
    spotlightSub: "ร้านเด่นประจำเมืองที่มีเอกลักษณ์เฉพาะตัว",
    spotlightRank: "ร้านแนะนำอันดับ 1",
    cafesHeading: "คาเฟ่น่าค้นหาในเมืองปัตตานี",
    cafesSub: "รวบรวมข้อมูลร้านจริงในอำเภอเมืองปัตตานี กดดูรายละเอียดหรือเปิดนำทางได้ทันที",
    favOnlyLabel: "ร้านที่ถูกใจ",
    openNowLabel: "เปิดอยู่ตอนนี้",
    sortFeatured: "แนะนำก่อน",
    sortName: "เรียงตามชื่อ",
    sortPrice: "ราคาน้อยไปมาก",
    resetFilters: "ล้างตัวกรอง",
    loadMore: "แสดงร้านเพิ่มเติม",
    detailBtn: "ดูรายละเอียด",
    navigateBtn: "ดูแผนที่นำทาง",
    openGmapsBtn: "เปิดในแอปแผนที่",
    allPinsBtn: "ดูแผนที่รวมทุกจุด",
    halalBadge: "ฮาลาล",
    pricePrefix: "อเมริกาโน่",
    defaultDistrict: "อ.เมืองปัตตานี",
    loadingText: "กำลังโหลดข้อมูลร้านคาเฟ่...",
    loadErrorTitle: "โหลดข้อมูลไม่สำเร็จ",
    loadErrorDesc: "ไม่สามารถโหลดรายชื่อร้านคาเฟ่ได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง",
    retryBtn: "ลองใหม่",
    emptyTitle: "ไม่พบร้านคาเฟ่ที่ตรงกับเงื่อนไข",
    emptyDesc: "ลองปรับตัวกรองบางส่วนออก หรือกดล้างตัวกรองเพื่อดูร้านทั้งหมดในปัตตานี",
    emptyNightTitle: "ตอนนี้ยังไม่มีร้านเปิด ลองดูพรุ่งนี้",
    emptyNightDesc: "ช่วงเวลานี้ร้านในคู่มือปิดให้บริการแล้ว คุณสามารถปิดตัวกรองเพื่อวางแผนไว้ล่วงหน้าได้",
    disableOpenNowBtn: "ปิดตัวกรอง \"เปิดอยู่ตอนนี้\"",
    storiesHeading: "เรื่องเล่าจากคนปัตตานีและตัวเลขของเมือง",
    storiesSub: "เสน่ห์ของการนั่งร้านน้ำชาและคาเฟ่ที่เป็นจุดนัดพบของทุกวัย",
    statCafes: "ร้านคาเฟ่",
    statRoads: "ถนนและย่าน",
    statHalal: "ร้านฮาลาลที่ยืนยัน",
    aboutHeading: "เกี่ยวกับโครงงานคอฟฟี่อินตานี",
    aboutSub: "โครงงานระดับประกาศนียบัตรวิชาชีพชั้นปีที่ 3 สาขาเทคโนโลยีธุรกิจดิจิทัล",
    footerCol1: "เกี่ยวกับและติดต่อ",
    footerCol2: "เมนูลัด",
    footerEmailLabel: "อีเมล:",
    footerPhoneLabel: "โทรศัพท์:",
    footerSuggest: "แนะนำร้านใหม่ให้ทีมงาน",
    footerSuggestLocal: "จดบันทึกร้านคาเฟ่ใหม่",
    mobileMapCta: "ดูแผนที่คาเฟ่ปัตตานี",
    mapModalTitle: "แผนที่คาเฟ่ในเมืองปัตตานี",
    mapSearchPlaceholder: "ค้นหาชื่อร้านหรือถนน...",
    submitModalTitle: "แนะนำร้านคาเฟ่ใหม่ให้ทีมงาน",
    submitModalTitleLocal: "จดบันทึกร้านคาเฟ่ใหม่ไว้ในเครื่อง",
    submitModalDesc: "กรอกข้อมูลร้านที่อยากแนะนำ แล้วส่งให้ทีมงานทางอีเมล หรือบันทึกฉบับร่างเก็บไว้ในเครื่องนี้",
    submitModalDescForm: "ส่งข้อมูลร้านใหม่ถึงทีมงานผ่านแบบฟอร์มออนไลน์ด้านล่าง หรือจดเป็นฉบับร่างไว้ในเครื่องนี้",
    submitModalDescLocal: "กรอกข้อมูลร้านที่อยากจดเก็บไว้ ข้อมูลนี้จะบันทึกเป็นฉบับร่างไว้ดูในเครื่องของคุณเท่านั้น",
    openFormBtn: "เปิดแบบฟอร์มส่งข้อมูลร้านใหม่",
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
    saveDraftBtn: "บันทึกฉบับร่างไว้ในเครื่อง",
    sendEmailBtn: "ส่งข้อมูลทางอีเมลให้ทีมงาน",
    savedDraftsHeading: "ฉบับร่างร้านที่บันทึกไว้ในเครื่องนี้",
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
    notesHeading: "บันทึกส่วนตัวสำหรับร้านนี้",
    noteEmpty: "ยังไม่มีบันทึกส่วนตัวสำหรับร้านนี้",
    noteHint: "บันทึกไว้ดูเองในเครื่องนี้เท่านั้น (ไม่ได้เผยแพร่ให้ผู้อื่นเห็น)",
    noteNamePh: "หัวข้อสั้น ๆ หรือชื่อคุณ",
    noteTextPh: "จดบันทึก เช่น เมนูที่ชอบ โต๊ะที่มีปลั๊ก...",
    noteSubmit: "บันทึกโน้ต",
    toastFavAdd: "บันทึกเข้าร้านที่ถูกใจแล้ว",
    toastFavRemove: "นำออกจากร้านที่ถูกใจแล้ว",
    toastDraftSaved: "บันทึกฉบับร่างไว้ในเครื่องนี้แล้ว",
    toastMailDraft: "บันทึกฉบับร่างไว้ในเครื่อง และเปิดแอปอีเมลแล้ว",
    toastNoteSaved: "บันทึกโน้ตส่วนตัวในเครื่องนี้แล้ว",
    toastFilterCount: n => `พบ ${n} ร้านที่ตรงกับตัวกรอง`,
    toastViewCafes: n => `ดู ${n} ร้าน`,
    ariaOpenMenu: "เปิดเมนู",
    ariaMainNav: "เมนูหลัก",
    ariaMobileNav: "เมนูมือถือ",
    ariaSwitchLang: "สลับภาษา",
    ariaQuickFilters: "ตัวกรองด่วน",
    ariaSort: "เรียงลำดับร้าน",
    ariaClose: "ปิด",
    ariaBackToTop: "กลับขึ้นด้านบน",
    cafesPageHeading: "คาเฟ่ทั้งหมดในเมืองปัตตานี",
    sidebarTitle: "ตัวกรองการค้นหา",
    halalOnlyOpt: "ร้านฮาลาลเท่านั้น",
    mapPageSub: "ค้นหาร้านกาแฟตามย่านที่ต้องการ เลือกร้านเพื่อดูพิกัดและเปิดนำทางได้ทันที",
    mapModeRoad: "แผนที่",
    mapModeSat: "ดาวเทียม",
    aboutQuoteLead: "“คาเฟ่เล็กๆ ในเมืองใหญ่ ที่เชื่อมโยงผู้คนหลากหลายวัฒนธรรมให้มาพบกัน ผ่านกาแฟแก้วหนึ่ง”",
    aboutBannerSub: "Coffee in Tani คือเว็บไซต์รวบรวมข้อมูลร้านคาเฟ่ในเมืองปัตตานี เพื่อให้ทุกคนค้นหาร้านที่ใช่ได้ง่ายขึ้น ไม่ว่าจะเป็นคนท้องถิ่น นักเดินทาง หรือผู้ที่หลงใหลในกาแฟและบรรยากาศอันอบอุ่นของเมืองพหุวัฒนธรรมแห่งนี้",
    aboutExploreBtn: "สำรวจคาเฟ่ในปัตตานี ›",
    missionHeading: "สิ่งที่เรามุ่งมั่น",
    mission1Title: "ค้นหาร้านคาเฟ่ได้ง่ายขึ้น",
    mission1Desc: "รวบรวมข้อมูลร้านคาเฟ่ในปัตตานีพร้อมแผนที่ เวลาเปิด-ปิด และรายละเอียดที่ครบถ้วน",
    mission2Title: "สนับสนุนร้านท้องถิ่น",
    mission2Desc: "ช่วยให้ร้านคาเฟ่และร้านน้ำชาในเมืองปัตตานีเป็นที่รู้จักในวงกว้างมากยิ่งขึ้น",
    mission3Title: "เชื่อมโยงผู้คนหลากหลาย",
    mission3Desc: "ผ่านกาแฟและเรื่องเล่า สร้างมิตรภาพในเมืองที่มีความหลากหลายทางวัฒนธรรม",
    statusOpenShort: "เปิดอยู่",
    statusClosedShort: "ปิดอยู่",
    recBadge: "คาเฟ่แนะนำ",
    tabDetails: "รายละเอียด",
    tabMenu: "เมนูแนะนำ",
    tabNotes: "บันทึกส่วนตัว",
    tabPhotos: "รูปภาพเพิ่มเติม",
    viewOnMapBtn: "ดูบนแผนที่",
    addToFavBtn: "เพิ่มในรายการโปรด",
    inFavBtn: "อยู่ในรายการโปรดแล้ว",
    shareLabel: "แชร์ร้านนี้",
    toastLinkCopied: "คัดลอกลิงก์ร้านแล้ว",
    foundTotal: n => `พบทั้งหมด ${n} ร้าน`,
    ariaFavAdd: name => `บันทึกร้าน ${name} เป็นร้านที่ถูกใจ`,
    ariaFavRemove: name => `นำร้าน ${name} ออกจากร้านที่ถูกใจ`,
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
    navMap: "Map",
    navAbout: "About",
    searchLabel: "Search cafes",
    navSearchPlaceholder: "Search cafes...",
    heroSearchPlaceholder: "Search cafe, street, drink, or halal...",
    mobileSearchHint: "Tap the search icon above to search by name",
    addCafeBtn: "+ Suggest a Cafe",
    addCafeBtnLocal: "+ Note a Cafe",
    heroKicker: "Pattani Malay Heritage Cafe Guide",
    heroTitleSub: "Pattani Cafe Travel Guide",
    heroSubtitle: "Discover Pattani's cafes and teahouses by street, seating size, and style.",
    livePill: n => `${n} cafes open right now`,
    startHereHeading: "Where to Start",
    startHereSub: "Pick the vibe you're after to filter cafes instantly.",
    startWorkTitle: "Work All Day",
    startWorkSub: "Power outlets & Wi-Fi",
    startHalalTitle: "Verified Halal",
    startHalalSub: "Survey-verified spots",
    startSlowbarTitle: "Slow Bar",
    startSlowbarSub: "Pour-over & specialty",
    startOpenTitle: "Open Now",
    startOpenSub: "Ready to visit right now",
    searchBtn: "Search",
    allRoadsOpt: "All Streets",
    allSizesOpt: "Size S/M/L",
    sizeSOpt: "S · Cozy (up to 15 seats)",
    sizeMOpt: "M · Medium (16–40 seats)",
    sizeLOpt: "L · Spacious (40+ seats)",
    allCatsOpt: "All Styles",
    chipAll: "All",
    chipHalal: "Halal",
    chipSlowbar: "Slow Bar",
    chipPower: "Power Outlets",
    chipWifi: "Wi-Fi",
    chipParking: "Parking",
    openMapBtn: "Open Pattani Map",
    spotlightHeading: "Featured Cafe Spotlight",
    spotlightSub: "Our top editorial highlight in Mueang Pattani.",
    spotlightRank: "#1 Featured",
    cafesHeading: "Discover Cafes in Pattani",
    cafesSub: "Verified local directory across Mueang Pattani with hours, menus, and directions.",
    favOnlyLabel: "Favorites",
    openNowLabel: "Open Now",
    sortFeatured: "Featured First",
    sortName: "Sort A–Z",
    sortPrice: "Price Low–High",
    resetFilters: "Reset Filters",
    loadMore: "Load More Cafes",
    detailBtn: "View Details",
    navigateBtn: "Directions",
    openGmapsBtn: "Open in Maps",
    allPinsBtn: "All Pins Overview",
    halalBadge: "Halal",
    pricePrefix: "Americano",
    defaultDistrict: "Mueang Pattani",
    loadingText: "Loading Pattani cafes...",
    loadErrorTitle: "Could not load cafe data",
    loadErrorDesc: "Please check your connection and try loading the directory again.",
    retryBtn: "Try Again",
    emptyTitle: "No cafes match your filters",
    emptyDesc: "Try removing a filter or reset all filters to browse every cafe in Pattani.",
    emptyNightTitle: "No cafes are open right now",
    emptyNightDesc: "Cafes in our guide are currently closed. Turn off the Open Now filter to plan for tomorrow.",
    disableOpenNowBtn: "Turn off \"Open Now\"",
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
    footerSuggestLocal: "Note a Cafe Locally",
    mobileMapCta: "Open Pattani Cafe Map",
    mapModalTitle: "Pattani Cafe Map",
    mapSearchPlaceholder: "Filter by cafe or street...",
    submitModalTitle: "Suggest a Cafe to Our Team",
    submitModalTitleLocal: "Note a Cafe on This Device",
    submitModalDesc: "Fill in cafe details to email our survey team or keep a local draft on this device.",
    submitModalDescForm: "Send a cafe suggestion to our team via the online form below, or save a local draft on this device.",
    submitModalDescLocal: "Record a cafe you'd like to remember. Drafts are saved privately on this device only.",
    openFormBtn: "Open Submission Form",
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
    saveDraftBtn: "Save Draft on Device",
    sendEmailBtn: "Email Suggestion to Team",
    savedDraftsHeading: "Drafts Saved on This Device",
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
    notesHeading: "Personal Notes",
    noteEmpty: "No personal notes saved for this cafe yet.",
    noteHint: "Saved privately on this device only (not visible to others).",
    noteNamePh: "Short title or your name",
    noteTextPh: "Jot down your favorite drink or seating tip...",
    noteSubmit: "Save Note",
    toastFavAdd: "Saved to Favorites",
    toastFavRemove: "Removed from Favorites",
    toastDraftSaved: "Draft saved on this device",
    toastMailDraft: "Draft saved locally and opened your mail app",
    toastNoteSaved: "Personal note saved on this device",
    toastFilterCount: n => `Showing ${n} matching cafes`,
    toastViewCafes: n => `View ${n} cafes`,
    ariaOpenMenu: "Open menu",
    ariaMainNav: "Main navigation",
    ariaMobileNav: "Mobile navigation",
    ariaSwitchLang: "Switch language",
    ariaQuickFilters: "Quick filters",
    ariaSort: "Sort cafes",
    ariaClose: "Close",
    ariaBackToTop: "Back to top",
    cafesPageHeading: "All Cafes in Mueang Pattani",
    sidebarTitle: "Search Filters",
    halalOnlyOpt: "Verified Halal only",
    mapPageSub: "Browse cafes across Pattani neighborhoods and open turn-by-turn directions instantly.",
    mapModeRoad: "Map",
    mapModeSat: "Satellite",
    aboutQuoteLead: "“Small cafes in a heritage city—bringing diverse cultures together over a warm cup of coffee.”",
    aboutBannerSub: "Coffee in Tani is a curated local guide to cafes and teahouses in Mueang Pattani, helping residents and visitors discover their next favorite seat with ease.",
    aboutExploreBtn: "Explore Pattani Cafes ›",
    missionHeading: "Our Mission",
    mission1Title: "Easier Cafe Discovery",
    mission1Desc: "Verified cafe details across Pattani with hours, menus, and direct map navigation.",
    mission2Title: "Support Local Shops",
    mission2Desc: "Helping independent Pattani cafes and traditional teahouses reach a wider audience.",
    mission3Title: "Connect Communities",
    mission3Desc: "Celebrating Pattani's multicultural warmth through coffee and local stories.",
    statusOpenShort: "Open",
    statusClosedShort: "Closed",
    recBadge: "Featured Cafe",
    tabDetails: "Details",
    tabMenu: "Signature Menu",
    tabNotes: "Personal Notes",
    tabPhotos: "More Photos",
    viewOnMapBtn: "View on Map",
    addToFavBtn: "Save to Favorites",
    inFavBtn: "Saved in Favorites",
    shareLabel: "Share Cafe",
    toastLinkCopied: "Cafe link copied",
    foundTotal: n => `${n} cafes found`,
    ariaFavAdd: name => `Save ${name} to favorites`,
    ariaFavRemove: name => `Remove ${name} from favorites`,
    sizeNames: { S: "Cozy", M: "Medium", L: "Spacious" },
    sizeNotes: { S: "Up to 15 seats", M: "16–40 seats", L: "40+ seats" },
    days: { mon: "Mon", tue: "Tue", wed: "Wed", thu: "Thu", fri: "Fri", sat: "Sat", sun: "Sun" },
    closedDay: "Closed",
    features: { wifi: "Wi-Fi", power: "Power Outlets", parking: "Parking", aircon: "Air-con", outdoor: "Outdoor", prayer: "Prayer Room", halal: "Halal" }
  }
};

// คำค้นสองภาษาสำหรับสิ่งอำนวยความสะดวก (ใช้ในการค้นหา)
const FEATURE_KEYWORDS = {
  halal: "ฮาลาล halal มุสลิม",
  wifi: "wifi ไวไฟ อินเทอร์เน็ต",
  power: "ปลั๊ก ปลั๊กไฟ มีปลั๊กไฟ power outlet นั่งทำงาน",
  parking: "ที่จอดรถ จอดรถ parking",
  aircon: "ห้องแอร์ แอร์ aircon indoor",
  outdoor: "โซนนอกร้าน นอกร้าน outdoor",
  prayer: "ละหมาด มุมละหมาด ห้องละหมาด prayer"
};

/* ---------- 2) สถานะของแอปพลิเคชัน ---------- */
const STORAGE_KEYS = {
  lang: "coffeeInTani_lang",
  favs: "coffeeInTani_favorites",
  drafts: "coffeeInTani_submissions",
  notes: "coffeeInTani_reviews"
};

const PAGE_SIZE = 12;
const DAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
const WEEKDAY_MAP = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

let DATA = { meta: {}, story: {}, cafes: [] };
let dataLoadFailed = false;
let pushedModalHistory = false;

const state = {
  lang: readStorage(STORAGE_KEYS.lang, "th") === "en" ? "en" : "th",
  q: "",
  road: "",
  size: "",
  category: "",
  chips: new Set(),       // เลือกได้หลายชิปพร้อมกันแบบ AND
  favOnly: false,
  openOnly: false,
  sort: "featured",
  shown: PAGE_SIZE,
  activeMapCafeId: null,
  openDetailId: null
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
let activeToastAction = null;

function hideToast() {
  const el = document.getElementById("toast");
  clearTimeout(toastTimer);
  activeToastAction = null;
  if (typeof el.hidePopover === "function") {
    try { el.hidePopover(); } catch (e) {}
  }
  el.hidden = true;
}

function showToast(msg, action = null) {
  const el = document.getElementById("toast");
  const textEl = document.getElementById("toastText");
  const actionBtn = document.getElementById("toastActionBtn");

  if (textEl) textEl.textContent = msg;
  else el.textContent = msg;

  if (actionBtn) {
    if (action && action.label && typeof action.onClick === "function") {
      activeToastAction = action.onClick;
      actionBtn.textContent = action.label;
      actionBtn.hidden = false;
    } else {
      activeToastAction = null;
      actionBtn.hidden = true;
    }
  }

  el.hidden = false;
  // ใช้ Popover API เพื่อให้ Toast แสดงบน top layer เหนือ <dialog> เสมอ
  if (typeof el.showPopover === "function") {
    try { el.showPopover(); } catch (e) {}
  }
  clearTimeout(toastTimer);
  toastTimer = setTimeout(hideToast, action ? 4800 : 2800);
}

/* ---------- 4) เวลาเปิด-ปิดแบบ Safari-safe (Intl.DateTimeFormat) ---------- */
function bangkokNow() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Bangkok",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23"
  }).formatToParts(new Date());
  const map = {};
  for (const p of parts) map[p.type] = p.value;
  const day = WEEKDAY_MAP[map.weekday] ?? 0;
  const hour = Number(map.hour) % 24;
  const minute = Number(map.minute) || 0;
  return { day, minutes: hour * 60 + minute };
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
  const cafe = DATA.cafes.find(c => c.id === id);
  const list = getFavorites();
  const idx = list.indexOf(id);
  const added = idx === -1;
  if (added) list.push(id);
  else list.splice(idx, 1);
  writeStorage(STORAGE_KEYS.favs, list);
  showToast(added ? t("toastFavAdd") : t("toastFavRemove"));
  updateFavCounts();
  if (state.favOnly) {
    renderCafeGrid();
  } else {
    document.querySelectorAll(`.fav-btn[data-fav="${CSS.escape(id)}"]`).forEach(btn => {
      btn.classList.toggle("is-fav", added);
      btn.setAttribute("aria-pressed", String(added));
      if (cafe) btn.setAttribute("aria-label", added ? t("ariaFavRemove")(cafe.name) : t("ariaFavAdd")(cafe.name));
    });
  }
}

/* ---------- 5) โหลดข้อมูลจาก data/cafes.json (แยกกรณีโหลดล้มเหลว) ---------- */
async function loadData() {
  dataLoadFailed = false;
  try {
    const res = await fetch("data/cafes.json", { cache: "no-cache" });
    if (!res.ok) throw new Error("HTTP " + res.status);
    DATA = await res.json();
  } catch (e) {
    if (window.COFFEE_IN_TANI_DATA && Array.isArray(window.COFFEE_IN_TANI_DATA.cafes)) {
      DATA = window.COFFEE_IN_TANI_DATA;
    } else {
      dataLoadFailed = true;
      DATA = { meta: {}, story: {}, cafes: [] };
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

function archPlaceholderHTML() {
  return `<div class="cafe-placeholder" aria-hidden="true"><svg viewBox="0 0 40 48"><path d="M6 46 V20 a14 14 0 0 1 28 0 V46"/><path d="M2 46 H38"/></svg></div>`;
}

// ฟังก์ชัน Global สำหรับ onerror ของ <img> เพื่อสลับเป็นกรอบสำรองเมื่อรูปโหลดไม่ได้
window.handleCafeImgError = function (imgEl) {
  imgEl.outerHTML = archPlaceholderHTML();
};

function monogramText(name) {
  const clean = String(name || "").replace(/^[^\p{L}\p{N}]+/u, "").trim();
  return Array.from(clean).slice(0, 2).join("").toUpperCase() || "C";
}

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
  const subSizeSel = document.getElementById("subSize");

  const roads = allRoads();
  const cats = allCategories();

  if (roadSel) {
    roadSel.innerHTML = `<option value="">${esc(t("allRoadsOpt"))}</option>` +
      roads.map(r => `<option value="${esc(r)}">${esc(r)}</option>`).join("");
    roadSel.value = state.road;
  }
  if (sizeSel) {
    sizeSel.innerHTML = `
      <option value="">${esc(t("allSizesOpt"))}</option>
      <option value="S">${esc(t("sizeSOpt"))}</option>
      <option value="M">${esc(t("sizeMOpt"))}</option>
      <option value="L">${esc(t("sizeLOpt"))}</option>`;
    sizeSel.value = state.size;
  }
  if (subSizeSel) {
    const prevSubSize = subSizeSel.value || "M";
    subSizeSel.innerHTML = `
      <option value="S">${esc(t("sizeSOpt"))}</option>
      <option value="M" selected>${esc(t("sizeMOpt"))}</option>
      <option value="L">${esc(t("sizeLOpt"))}</option>`;
    subSizeSel.value = prevSubSize;
  }
  if (catSel) {
    catSel.innerHTML = `<option value="">${esc(t("allCatsOpt"))}</option>` +
      cats.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join("");
    catSel.value = state.category;
  }
  if (sortSel) {
    sortSel.innerHTML = `
      <option value="featured">${esc(t("sortFeatured"))}</option>
      <option value="name">${esc(t("sortName"))}</option>
      <option value="price">${esc(t("sortPrice"))}</option>`;
    sortSel.value = state.sort;
  }
  if (mapRoadSel) {
    const prevMapRoad = mapRoadSel.value;
    mapRoadSel.innerHTML = `<option value="">${esc(t("allRoadsOpt"))}</option>` +
      roads.map(r => `<option value="${esc(r)}">${esc(r)}</option>`).join("");
    mapRoadSel.value = prevMapRoad;
  }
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
  const html = chips.map(ch => {
    const active = ch.id === "all" ? state.chips.size === 0 : state.chips.has(ch.id);
    return `<button class="chip" type="button" data-chip="${ch.id}" aria-pressed="${active}">${esc(ch.label)}</button>`;
  }).join("");
  const d = document.getElementById("desktopChips");
  const m = document.getElementById("mobileChips");
  if (d) d.innerHTML = html;
  if (m) m.innerHTML = html;
}

function photoAlt(cafe, index = 0) {
  const entry = Array.isArray(cafe.photoAlts) ? cafe.photoAlts[index] : null;
  if (entry && typeof entry === "object") {
    return entry[state.lang] || entry.th || entry.en || cafe.name;
  }
  if (typeof entry === "string" && entry) return entry;
  return index > 0 ? `${cafe.name} ${index + 1}` : cafe.name;
}

function photoFocus(cafe, index = 0) {
  if (Array.isArray(cafe.photoFocus) && cafe.photoFocus[index]) return cafe.photoFocus[index];
  if (typeof cafe.photoFocus === "string" && cafe.photoFocus && index === 0) return cafe.photoFocus;
  return "";
}

function photoFocusAttr(cafe, index = 0) {
  const pos = photoFocus(cafe, index);
  return pos ? ` style="object-position:${esc(pos)}"` : "";
}

function photoCreditText(cafe) {
  const c = cafe.photoCredit;
  if (!c) return "";
  if (typeof c === "string") return c;
  return c[state.lang] || c.th || c.en || "";
}

function photoCountBadgeHTML(cafe) {
  const n = (cafe.photos || []).length;
  if (n <= 1) return "";
  return `<span class="photo-count-badge" aria-hidden="true"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2.5" y="4.5" width="15" height="11" rx="2"/><circle cx="7.5" cy="9" r="1.3"/><path d="M3.5 14l4-3.5 3 2.5 2.5-2 3.5 3"/></svg>${n}</span>`;
}

function getSpotlightCafe() {
  return DATA.cafes.find(c => c.spotlight) || DATA.cafes[0] || null;
}

function renderSpotlight() {
  const mount = document.getElementById("spotlightMount");
  if (!mount) return;
  const cafe = getSpotlightCafe();
  if (!cafe) { mount.innerHTML = ""; return; }
  const st = openStatus(cafe);
  const price = priceHint(cafe);
  const f = cafe.features || {};
  const photo = (cafe.photos || [])[0] || "";
  const hoursDisplay = cafe.hoursText || hoursOf(cafe, DAY_KEYS[bangkokNow().day]) || "";
  const areaBadge = cafe.area || cafe.road || t("defaultDistrict");

  mount.innerHTML = `
    <article class="spotlight-card">
      <div class="spotlight-media">
        ${photo ? `<img src="${esc(photo)}" alt="${esc(photoAlt(cafe, 0))}"${photoFocusAttr(cafe, 0)} onerror="handleCafeImgError(this)">${photoCountBadgeHTML(cafe)}` : archPlaceholderHTML()}
      </div>
      <div class="spotlight-body">
        <span class="spotlight-badge">★ ${esc(t("spotlightRank"))} · ${esc(areaBadge)}</span>
        <h3 class="spotlight-title">${esc(cafe.name)}</h3>
        <p class="spotlight-summary">${esc(cafe.description)}</p>
        <div class="meta-row">
          <span class="meta-item">
            <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M10 2a6 6 0 0 0-6 6c0 4.5 6 10 6 10s6-5.5 6-10a6 6 0 0 0-6-6zm0 8a2 2 0 1 1 0-4 2 2 0 0 1 0 4z"/></svg>
            ${esc(cafe.road || cafe.area || t("defaultDistrict"))}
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
          <a class="btn" href="detail.html?id=${encodeURIComponent(cafe.id)}">${esc(t("detailBtn"))}</a>
          <a class="btn btn-outline" href="${esc(mapsDirUrl(cafe))}" target="_blank" rel="noopener">${esc(t("navigateBtn"))}</a>
        </div>
      </div>
    </article>`;
}

function hasActiveFilters() {
  return Boolean(state.q || state.road || state.size || state.category || state.chips.size > 0 || state.favOnly || state.openOnly);
}

function matchesCafe(c, { ignoreOpen = false, favIds, spotlight, filtering, tokens }) {
  // ซ่อนร้านแนะนำอันดับ 1 จากรายการตั้งต้นเพื่อไม่ให้ซ้ำกับการ์ดใหญ่ด้านบน (แต่ยังเจอเมื่อค้นหา/กรอง)
  if (!filtering && spotlight && c.id === spotlight.id) return false;
  if (state.road && c.road !== state.road) return false;
  if (state.size && c.size !== state.size) return false;
  if (state.category && c.category !== state.category) return false;
  if (state.favOnly && !favIds.includes(c.id)) return false;
  if (!ignoreOpen && state.openOnly && !openStatus(c).open) return false;

  const f = c.features || {};
  // กรองชิปหลายอันพร้อมกันแบบ AND
  for (const chip of state.chips) {
    if (chip === "halal" && !f.halal) return false;
    if (chip === "slowbar" && !(c.category || "").toLowerCase().includes("สโลว์บาร์") && !(c.name || "").toLowerCase().includes("slow")) return false;
    if (chip === "power" && !f.power) return false;
    if (chip === "wifi" && !f.wifi) return false;
    if (chip === "parking" && !f.parking) return false;
  }

  if (tokens.length) {
    const featureText = Object.keys(FEATURE_KEYWORDS).filter(k => f[k]).map(k => FEATURE_KEYWORDS[k]).join(" ");
    const hay = [
      c.name, c.road, c.area, c.address, c.category, c.description, featureText,
      ...(c.signature || []).map(s => s.name)
    ].join(" ").toLowerCase();
    if (!tokens.every(tok => hay.includes(tok))) return false;
  }
  return true;
}

function getFilteredCafes() {
  const tokens = state.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const favIds = getFavorites();
  const spotlight = getSpotlightCafe();
  const filtering = hasActiveFilters();

  let list = DATA.cafes.filter(c => matchesCafe(c, { ignoreOpen: false, favIds, spotlight, filtering, tokens }));

  if (state.sort === "name") {
    list.sort((a, b) => a.name.localeCompare(b.name, "th"));
  } else if (state.sort === "price") {
    list.sort((a, b) => (a.priceRef || 9999) - (b.priceRef || 9999));
  } else {
    const score = c => (c.photos && c.photos.length ? 4 : 0) + (c.recommended ? 2 : 0) + (c.popular ? 1 : 0);
    list.sort((a, b) => score(b) - score(a));
  }
  return list;
}

function renderCafeGrid() {
  const grid = document.getElementById("cafeGrid");
  if (!grid) return;
  const summaryEl = document.getElementById("resultSummary");
  const loadMoreBtn = document.getElementById("loadMoreBtn");
  grid.setAttribute("aria-busy", "false");

  if (dataLoadFailed) {
    summaryEl.textContent = "";
    loadMoreBtn.hidden = true;
    grid.innerHTML = `<div class="empty-state">
      <h3>${esc(t("loadErrorTitle"))}</h3>
      <p>${esc(t("loadErrorDesc"))}</p>
      <button class="btn" type="button" id="retryLoadBtn">${esc(t("retryBtn"))}</button>
    </div>`;
    return;
  }

  const list = getFilteredCafes();
  const visible = list.slice(0, state.shown);
  const favIds = getFavorites();

  summaryEl.innerHTML = state.lang === "en"
    ? `Showing <strong>${visible.length}</strong> of <strong>${list.length}</strong> ${t("shopUnit")}`
    : `แสดง <strong>${visible.length}</strong> จาก <strong>${list.length}</strong> ${t("shopUnit")}`;

  document.getElementById("resetFiltersBtn").hidden = !hasActiveFilters();

  if (!visible.length) {
    loadMoreBtn.hidden = true;
    const tokens = state.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const spotlight = getSpotlightCafe();
    const filtering = hasActiveFilters();
    const closedOnlyReason = state.openOnly && DATA.cafes.some(c =>
      matchesCafe(c, { ignoreOpen: true, favIds, spotlight, filtering, tokens })
    );
    if (closedOnlyReason) {
      grid.innerHTML = `<div class="empty-state">
        <h3>${esc(t("emptyNightTitle"))}</h3>
        <p>${esc(t("emptyNightDesc"))}</p>
        <button class="btn" type="button" id="disableOpenNowBtn">${esc(t("disableOpenNowBtn"))}</button>
      </div>`;
    } else {
      grid.innerHTML = `<div class="empty-state">
        <h3>${esc(t("emptyTitle"))}</h3>
        <p>${esc(t("emptyDesc"))}</p>
        <button class="btn" type="button" id="emptyResetBtn">${esc(t("resetFilters"))}</button>
      </div>`;
    }
    return;
  }

  grid.innerHTML = visible.map((c, idx) => {
    const isFav = favIds.includes(c.id);
    const favLabel = isFav ? t("ariaFavRemove")(c.name) : t("ariaFavAdd")(c.name);
    const st = openStatus(c);
    const price = priceHint(c);
    const hoursDisplay = c.hoursText || hoursOf(c, DAY_KEYS[bangkokNow().day]) || "";
    const tags = cardTags(c);
    const f = c.features || {};
    const hasPhoto = Boolean(c.photos && c.photos.length);
    const toneClass = idx % 3 === 1 ? " tone-2" : (idx % 3 === 2 ? " tone-3" : "");

    const topBlock = hasPhoto
      ? `<div class="cafe-media">
           <img src="${esc(c.photos[0])}" alt="${esc(photoAlt(c, 0))}"${photoFocusAttr(c, 0)} loading="lazy" onerror="handleCafeImgError(this)">
           <span class="card-status-pill${st.open ? " is-open" : ""}">${esc(st.open ? t("statusOpenShort") : t("statusClosedShort"))}</span>
           ${photoCountBadgeHTML(c)}
           <button class="fav-btn${isFav ? " is-fav" : ""}" type="button" data-fav="${esc(c.id)}" aria-pressed="${isFav}" aria-label="${esc(favLabel)}">${heartSVG()}</button>
         </div>`
      : `<div class="cafe-compact-head">
           <div class="cafe-monogram${toneClass}" aria-hidden="true">${esc(monogramText(c.name))}</div>
           <button class="fav-btn is-inline${isFav ? " is-fav" : ""}" type="button" data-fav="${esc(c.id)}" aria-pressed="${isFav}" aria-label="${esc(favLabel)}">${heartSVG()}</button>
         </div>`;

    return `<article class="cafe-card${hasPhoto ? "" : " is-compact"}">
      ${topBlock}
      <div class="cafe-body">
        <h3 class="cafe-title">${esc(c.name)}</h3>
        <div class="cafe-meta">
          <span>${esc(c.road || c.area || t("defaultDistrict"))}</span>
          ${hoursDisplay ? `<span>${esc(hoursDisplay)}</span>` : ""}
        </div>
        <div class="cafe-badges">
          <span class="status-dot ${st.open ? "is-open" : ""}">${esc(st.label)}</span>
          ${f.halal ? `<span class="badge-halal">✓ ${esc(t("halalBadge"))}</span>` : ""}
          ${price ? `<span class="badge-price">${esc(price)}</span>` : ""}
        </div>
        ${tags.length ? `<div class="cafe-tags">${tags.map(tag => `<span class="tag">${esc(tag)}</span>`).join("")}</div>` : ""}
        <div class="cafe-footer-actions">
          <a class="btn btn-sm" href="detail.html?id=${encodeURIComponent(c.id)}">${esc(t("detailBtn"))}</a>
          <a class="btn btn-outline btn-sm" href="${esc(mapsDirUrl(c))}" target="_blank" rel="noopener">${esc(t("navigateBtn"))}</a>
        </div>
      </div>
    </article>`;
  }).join("");

  loadMoreBtn.hidden = list.length <= state.shown;
}

let statsCounted = false;
function renderStoryAndStats() {
  const mount = document.getElementById("storyMount");
  if (!mount) return;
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
      <img src="${esc(s.image || "assets/story-local.jpg")}" alt="${esc(caption)}" loading="lazy" onerror="handleCafeImgError(this)">
      <figcaption>${esc(caption)}</figcaption>
    </figure>
    <div class="story-content">
      <div class="stats-grid">
        <div class="stat-box">
          <span class="stat-num" data-count="${totalCafes}">${totalCafes}</span>
          <span class="stat-label">${esc(t("statCafes"))}</span>
        </div>
        <div class="stat-box">
          <span class="stat-num" data-count="${totalRoads}">${totalRoads}</span>
          <span class="stat-label">${esc(t("statRoads"))}</span>
        </div>
        <div class="stat-box">
          <span class="stat-num" data-count="${totalHalal}">${totalHalal}</span>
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

function setupStatsCountUp() {
  if (statsCounted || dataLoadFailed) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    statsCounted = true;
    return;
  }
  const section = document.getElementById("stories");
  if (!section) return;

  function runCountUp() {
    if (statsCounted) return;
    statsCounted = true;
    const els = section.querySelectorAll(".stat-num[data-count]");
    const duration = 1000;
    const start = performance.now();
    function tick(now) {
      const p = Math.min(1, (now - start) / duration);
      const ease = 1 - Math.pow(1 - p, 3);
      els.forEach(el => {
        const target = Number(el.dataset.count) || 0;
        el.textContent = String(p >= 1 ? target : Math.round(target * ease));
      });
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(entries => {
      if (entries.some(en => en.isIntersecting)) {
        io.disconnect();
        runCountUp();
      }
    }, { threshold: 0.25 });
    io.observe(section);
  } else {
    runCountUp();
  }
}

function updateLivePill() {
  const pill = document.getElementById("livePill");
  const textEl = document.getElementById("livePillText");
  if (!pill || !textEl) return;
  if (dataLoadFailed || !DATA.cafes.length) {
    pill.hidden = true;
    return;
  }
  const openCount = DATA.cafes.filter(c => openStatus(c).open).length;
  if (openCount <= 0) {
    pill.hidden = true;
    return;
  }
  textEl.textContent = t("livePill")(openCount);
  pill.hidden = false;
}

function syncStartCards() {
  const active =
    state.openOnly && state.chips.size === 0 ? "open" :
    !state.openOnly && state.chips.size === 2 && state.chips.has("power") && state.chips.has("wifi") ? "work" :
    !state.openOnly && state.chips.size === 1 && state.chips.has("halal") ? "halal" :
    !state.openOnly && state.chips.size === 1 && state.chips.has("slowbar") ? "slowbar" : "";
  document.querySelectorAll("[data-start]").forEach(btn => {
    btn.setAttribute("aria-pressed", String(btn.dataset.start === active));
  });
}

function renderAboutAndFooter() {
  const m = DATA.meta || {};
  const schoolTh = m.schoolTh || "วิทยาลัยเทคโนโลยีอาซิซสถานพณิชยการ";
  const schoolEn = m.schoolEn || "Azizstan Commercial Technological College";
  const deptTh = m.departmentTh || "สาขาเทคโนโลยีธุรกิจดิจิทัล ปวช.3";
  const deptEn = m.departmentEn || "Digital Business Technology (Year 3)";
  const authorsTh = m.authorsTh || "";
  const authorsEn = m.authorsEn || "";

  const prose = document.getElementById("aboutProse");
  const table = document.getElementById("criteriaTable");

  if (prose && table) {
  if (state.lang === "en") {
    prose.innerHTML = `
      <p><strong>Coffee in Tani</strong> is an editorial travel guide to cafes, slow bars, and traditional teahouses across Mueang Pattani, created as a Year 3 Vocational Certificate capstone in Digital Business Technology at <strong>${esc(schoolEn)}</strong>.</p>
      <p>We gathered local shop details from field surveys across Pattani—covering seating sizes, Friday prayer hours, signature drinks, and verified Halal spots—to help residents and visitors choose where to sit with ease.</p>
      ${authorsEn ? `<p><strong>Project Team:</strong> ${esc(authorsEn)}</p>` : ""}`;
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
      <p><strong>คอฟฟี่อินตานี</strong> พัฒนาขึ้นเพื่อเป็นคู่มือแนะนำคาเฟ่ สโลว์บาร์ และร้านน้ำชาในอำเภอเมืองปัตตานี จัดทำเป็นโครงงานระดับ ปวช.3 สาขาเทคโนโลยีธุรกิจดิจิทัล <strong>${esc(schoolTh)}</strong></p>
      <p>ทีมงานลงพื้นที่สำรวจและรวบรวมข้อมูลที่ใช้งานได้จริง เช่น เวลาเปิด-ปิดวันศุกร์ ขนาดที่นั่ง ราคาเครื่องดื่มอ้างอิง และสถานะฮาลาลที่ตรวจสอบแล้ว เพื่อให้ทั้งคนในพื้นที่และผู้มาเยือนเลือกร้านนั่งได้ง่ายขึ้น</p>
      ${authorsTh ? `<p><strong>ผู้จัดทำโครงงาน:</strong> ${esc(authorsTh)}</p>` : ""}`;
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
  }

  // ซ่อนแถวอีเมล/โทรศัพท์เมื่อยังไม่มีข้อมูลติดต่อจริง (ไม่แสดงค่าตัวอย่าง example.com / XXX)
  const emailRow = document.getElementById("footerEmailRow");
  const phoneRow = document.getElementById("footerPhoneRow");
  if (m.contactEmail) {
    emailRow.hidden = false;
    const emailEl = document.getElementById("footerEmail");
    emailEl.textContent = m.contactEmail;
    emailEl.href = "mailto:" + m.contactEmail;
  } else {
    emailRow.hidden = true;
  }
  if (m.contactPhone) {
    phoneRow.hidden = false;
    document.getElementById("footerPhone").textContent = m.contactPhone;
  } else {
    phoneRow.hidden = true;
  }

  // แสดง/ซ่อนข้อความจาวีจาก meta (ถ้าฟิลด์ว่างหรือไม่มีให้ซ่อนป้าย)
  const heroJawiEl = document.getElementById("heroJawi");
  if (heroJawiEl) {
    heroJawiEl.textContent = m.heroJawi || "";
    heroJawiEl.hidden = !m.heroJawi;
  }
  const footerJawiEl = document.getElementById("footerJawi");
  if (footerJawiEl) {
    footerJawiEl.textContent = m.footerJawi || "";
    footerJawiEl.hidden = !m.footerJawi;
  }

  document.getElementById("footerSchool").textContent = state.lang === "en" ? schoolEn : schoolTh;
  document.getElementById("footerDept").textContent = state.lang === "en" ? deptEn : deptTh;
  document.getElementById("footerAuthors").textContent = state.lang === "en" ? authorsEn : authorsTh;
  document.getElementById("footerCopyright").textContent = state.lang === "en"
    ? `© 2026 Coffee in Tani · ${schoolEn}`
    : `© 2569 Coffee in Tani | คอฟฟี่อินตานี · ${schoolTh}`;

  const updatedEl = document.getElementById("footerUpdated");
  if (dataLoadFailed) {
    updatedEl.textContent = "";
  } else if (m.updated) {
    updatedEl.textContent = state.lang === "en"
      ? `${DATA.cafes.length} cafes listed · Updated ${m.updated}`
      : `ข้อมูลทั้งหมด ${DATA.cafes.length} ร้าน · อัปเดต ${m.updated}`;
  } else {
    updatedEl.textContent = state.lang === "en"
      ? `${DATA.cafes.length} cafes listed`
      : `ข้อมูลทั้งหมด ${DATA.cafes.length} ร้าน`;
  }
}

function updateFavCounts() {
  const el = document.getElementById("favCountBadge");
  if (!el) return;
  const n = getFavorites().length;
  el.textContent = n ? ` (${n})` : "";
}

/* ---------- 7) โมดอลรายละเอียดร้าน & บันทึกส่วนตัว ---------- */
function getNotesMap() {
  return readStorage(STORAGE_KEYS.notes, {});
}

function openDetailModal(id, skipHistory = false) {
  const cafe = DATA.cafes.find(c => c.id === id);
  if (!cafe) return;
  state.openDetailId = id;

  const modal = document.getElementById("detailModal");
  document.getElementById("detailModalTitle").textContent = cafe.name;

  const photos = cafe.photos || [];
  const st = openStatus(cafe);
  const price = priceHint(cafe);
  const f = cafe.features || {};
  const todayKey = DAY_KEYS[bangkokNow().day];
  const week = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];

  const credit = photoCreditText(cafe);
  const galleryHTML = photos.length
    ? `<div class="detail-gallery-main"><img id="detailMainImg" src="${esc(photos[0])}" alt="${esc(photoAlt(cafe, 0))}"${photoFocusAttr(cafe, 0)} onerror="handleCafeImgError(this)"></div>
       ${photos.length > 1 ? `<div class="detail-thumbs">${photos.map((p, i) =>
         `<button class="detail-thumb${i === 0 ? " is-active" : ""}" type="button" data-swap-img="${esc(p)}" data-swap-alt="${esc(photoAlt(cafe, i))}" data-swap-focus="${esc(photoFocus(cafe, i))}"><img src="${esc(p)}" alt="${esc(photoAlt(cafe, i))}"${photoFocusAttr(cafe, i)} loading="lazy" onerror="handleCafeImgError(this)"></button>`
       ).join("")}</div>` : ""}
       ${credit ? `<p class="gallery-credit">${esc(credit)}</p>` : ""}`
    : "";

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

  const notes = getNotesMap()[cafe.id] || [];
  const notesHTML = notes.length
    ? notes.map(r => `<div class="review-item"><div class="review-item-head"><strong>${esc(r.name)}</strong><span>${"★".repeat(r.rating)}</span></div><p>${esc(r.text)}</p></div>`).join("")
    : `<p style="color:var(--espresso-2);font-size:.92rem;margin-bottom:.75rem;">${esc(t("noteEmpty"))}</p>`;

  document.getElementById("detailModalBody").innerHTML = `
    ${galleryHTML ? `<div>${galleryHTML}</div>` : ""}
    <div class="cafe-badges">
      <span class="status-dot ${st.open ? "is-open" : ""}">${esc(st.label)}</span>
      ${f.halal ? `<span class="badge-halal">✓ ${esc(t("halalBadge"))}</span>` : ""}
      ${price ? `<span class="badge-price">${esc(price)}</span>` : ""}
      ${cafe.category ? `<span class="tag">${esc(cafe.category)}</span>` : ""}
      ${cafe.size ? `<span class="tag">${esc(cafe.size)} · ${esc(t("sizeNames")[cafe.size])}</span>` : ""}
    </div>
    <!-- ปุ่มนำทางอยู่ด้านบนใต้สถานะ เพื่อให้บนมือถือกดได้ทันทีไม่ต้องเลื่อนลงล่างสุด -->
    <div class="detail-quick-actions">
      <a class="btn btn-sm" href="${esc(mapsDirUrl(cafe))}" target="_blank" rel="noopener">${esc(t("navigateBtn"))}</a>
      <a class="btn btn-outline btn-sm" href="${esc(mapsOpenUrl(cafe))}" target="_blank" rel="noopener">${esc(t("openGmapsBtn"))}</a>
    </div>
    <div class="detail-cols">
      <div style="display:grid;gap:1rem;align-content:start;">
        ${cafe.description ? `<div class="detail-box"><p>${esc(cafe.description)}</p></div>` : ""}
        ${menuHTML}
        ${featuresHTML}
        <div class="detail-box">
          <h3>${esc(t("notesHeading"))}</h3>
          <div class="review-list">${notesHTML}</div>
          <form id="noteForm" data-cafe-id="${esc(cafe.id)}" class="form-grid">
            <div class="form-field">
              <input name="name" required type="text" placeholder="${esc(t("noteNamePh"))}">
            </div>
            <div class="form-field">
              <select name="rating" aria-label="Rating">
                <option value="5">★★★★★ (5)</option>
                <option value="4">★★★★☆ (4)</option>
                <option value="3">★★★☆☆ (3)</option>
              </select>
            </div>
            <div class="form-field full">
              <textarea name="text" required placeholder="${esc(t("noteTextPh"))}"></textarea>
            </div>
            <div class="form-field full">
              <button class="btn btn-sm" type="submit">${esc(t("noteSubmit"))}</button>
              <p class="local-note-hint">${esc(t("noteHint"))}</p>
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
          <p style="font-size:.92rem;color:var(--espresso-2);margin-bottom:.6rem;"><strong>${esc(t("addressLabel"))}:</strong> ${esc(cafe.address || cafe.road || t("defaultDistrict"))}</p>
          ${cafe.size ? `<p style="font-size:.92rem;color:var(--espresso-2);margin-bottom:.75rem;"><strong>${esc(t("sizeLabel"))}:</strong> ${esc(t("sizeNames")[cafe.size])} (${esc(t("sizeNotes")[cafe.size])})</p>` : ""}
          <iframe class="detail-map-iframe" src="${esc(mapsEmbedUrl(cafe))}" title="${esc(cafe.name)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
        </div>
      </div>
    </div>`;

  if (!modal.open && modal.showModal) modal.showModal();
  if (!skipHistory) {
    const targetHash = "#cafe=" + encodeURIComponent(id);
    if (location.hash !== targetHash) {
      try { history.pushState({ modal: "detail", id }, "", targetHash); pushedModalHistory = true; } catch (e) {}
    }
  }
}

/* ---------- 8) โมดอลแผนที่ (วางแผนที่ไว้เหนือรายการบนมือถือ + รองรับ Google My Maps) ---------- */
function renderMapList() {
  const tokens = document.getElementById("mapSearchInput").value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const road = document.getElementById("mapRoadSelect").value;
  const items = DATA.cafes.filter(c => {
    if (road && c.road !== road) return false;
    if (tokens.length) {
      const hay = (c.name + " " + (c.road || "") + " " + (c.area || "")).toLowerCase();
      if (!tokens.every(tok => hay.includes(tok))) return false;
    }
    return true;
  });
  const listEl = document.getElementById("mapList");
  listEl.innerHTML = items.map(c => `
    <button class="map-row${c.id === state.activeMapCafeId ? " is-active" : ""}" type="button" data-map-pick="${esc(c.id)}">
      <strong>${esc(c.name)}</strong>
      <span>${esc(c.road || c.area || t("defaultDistrict"))}${c.hoursText ? " · " + esc(c.hoursText) : ""}</span>
    </button>`).join("");
}

function showAllPinsMap() {
  const myMaps = DATA.meta && DATA.meta.myMapsEmbedUrl;
  if (!myMaps) return;
  state.activeMapCafeId = null;
  document.getElementById("mapActiveTitle").textContent = t("mapModalTitle");
  document.getElementById("mapActiveSub").textContent = `${DATA.cafes.length} ${t("shopUnit")}`;
  document.getElementById("mapDirBtn").hidden = true;
  document.getElementById("mapOpenBtn").hidden = true;
  document.getElementById("mapIframe").src = myMaps;
  renderMapList();
}

function selectMapCafe(id, scrollMapIntoView = false) {
  const c = DATA.cafes.find(x => x.id === id) || DATA.cafes[0];
  if (!c) return;
  state.activeMapCafeId = c.id;
  document.getElementById("mapActiveTitle").textContent = c.name;
  document.getElementById("mapActiveSub").textContent = c.address || c.road || t("defaultDistrict");
  const dirBtn = document.getElementById("mapDirBtn");
  const openBtn = document.getElementById("mapOpenBtn");
  dirBtn.href = mapsDirUrl(c);
  openBtn.href = mapsOpenUrl(c);
  dirBtn.hidden = false;
  openBtn.hidden = false;
  document.getElementById("mapIframe").src = mapsEmbedUrl(c);
  renderMapList();
  if (scrollMapIntoView && window.matchMedia("(max-width: 1024px)").matches) {
    document.getElementById("mapModalBody").scrollTo({ top: 0, behavior: "smooth" });
  }
}

function openMapModal(cafeId, skipHistory = false) {
  const modal = document.getElementById("mapModal");
  const allPinsBtn = document.getElementById("mapAllPinsBtn");
  const hasMyMaps = Boolean(DATA.meta && DATA.meta.myMapsEmbedUrl);
  allPinsBtn.hidden = !hasMyMaps;

  if (!cafeId && hasMyMaps) {
    showAllPinsMap();
  } else {
    selectMapCafe(cafeId || state.activeMapCafeId || (DATA.cafes[0] && DATA.cafes[0].id), false);
  }
  if (!modal.open && modal.showModal) modal.showModal();
  if (!skipHistory && location.hash !== "#map") {
    try { history.pushState({ modal: "map" }, "", "#map"); pushedModalHistory = true; } catch (e) {}
  }
}

/* ---------- 9) โมดอลแนะนำร้านใหม่ (รองรับ Google Form / mailto / บันทึกฉบับร่าง) ---------- */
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

function hasSubmissionChannel() {
  const m = DATA.meta || {};
  return Boolean(m.suggestFormUrl || m.contactEmail);
}

function syncSubmitChannelUI() {
  const m = DATA.meta || {};
  const hasChannel = hasSubmissionChannel();

  // อัปเดตข้อความปุ่ม/หัวข้อให้ตรงกับช่องทางรับข้อมูลที่ตั้งค่าไว้จริง (ไม่หลอกว่าส่งให้ทีมงานถ้ายังไม่ได้ตั้งค่า)
  document.querySelectorAll('[data-open-submit][data-i18n="addCafeBtn"]').forEach(el => {
    el.textContent = hasChannel ? t("addCafeBtn") : t("addCafeBtnLocal");
  });
  document.querySelectorAll('[data-open-submit][data-i18n="footerSuggest"]').forEach(el => {
    el.textContent = hasChannel ? t("footerSuggest") : t("footerSuggestLocal");
  });

  const titleEl = document.getElementById("submitModalTitle");
  const descEl = document.getElementById("submitModalDesc");
  const extWrap = document.getElementById("externalSuggestWrap");
  const extLink = document.getElementById("externalSuggestLink");
  const submitBtn = document.getElementById("submitCafeBtn");

  if (titleEl) titleEl.textContent = hasChannel ? t("submitModalTitle") : t("submitModalTitleLocal");
  if (m.suggestFormUrl) {
    extWrap.hidden = false;
    extLink.href = m.suggestFormUrl;
    descEl.textContent = t("submitModalDescForm");
    submitBtn.textContent = m.contactEmail ? t("sendEmailBtn") : t("saveDraftBtn");
  } else if (m.contactEmail) {
    extWrap.hidden = true;
    descEl.textContent = t("submitModalDesc");
    submitBtn.textContent = t("sendEmailBtn");
  } else {
    extWrap.hidden = true;
    descEl.textContent = t("submitModalDescLocal");
    submitBtn.textContent = t("saveDraftBtn");
  }
}

function openSubmitModal() {
  syncSubmitChannelUI();
  renderDrafts();
  const modal = document.getElementById("submitModal");
  if (!modal.open && modal.showModal) modal.showModal();
}

/* ---------- 10) ปิด Modal + ล้าง Hash ให้ปุ่ม Back ทำงานลื่น ---------- */
function cleanupModalHash() {
  if (location.hash.startsWith("#cafe=") || location.hash === "#map") {
    if (pushedModalHistory) {
      pushedModalHistory = false;
      history.back();
    } else {
      try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
    }
  }
}

function syncRouteWithHash() {
  const hash = location.hash;
  const detailModal = document.getElementById("detailModal");
  const mapModal = document.getElementById("mapModal");
  if (!detailModal && !mapModal) return;

  if (hash.startsWith("#cafe=") && detailModal) {
    if (mapModal && mapModal.open) mapModal.close();
    openDetailModal(decodeURIComponent(hash.slice(6)), true);
  } else if (hash === "#map" && mapModal) {
    if (detailModal && detailModal.open) detailModal.close();
    openMapModal(null, true);
  } else {
    if (detailModal && detailModal.open) detailModal.close();
    if (mapModal && mapModal.open) mapModal.close();
  }
}

/* ---------- 11) ไฮไลต์เมนูตามส่วนที่กำลังอ่านด้วย IntersectionObserver ---------- */
function setupScrollSpy() {
  function setActiveNav(id) {
    document.querySelectorAll("[data-nav]").forEach(link => {
      link.classList.toggle("is-active", link.dataset.nav === id);
    });
  }

  // เลื่อนกลับบนสุดให้ไฮไลต์ "หน้าแรก" เสมอ + แสดง/ซ่อนปุ่มกลับขึ้นด้านบน
  const btt = document.getElementById("backToTop");
  const isHome = (document.body.dataset.page || "home") === "home";
  function syncScrollTopUI() {
    if (isHome && window.scrollY < 80) setActiveNav("top");
    if (btt) btt.hidden = window.scrollY <= 520;
  }
  window.addEventListener("scroll", syncScrollTopUI, { passive: true });
  syncScrollTopUI();

  if (!isHome || !("IntersectionObserver" in window)) return;
  const sections = ["hero", "cafes", "about"]
    .map(id => document.getElementById(id))
    .filter(Boolean);

  const observer = new IntersectionObserver(entries => {
    const visible = entries
      .filter(en => en.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
    if (window.scrollY < 80) { setActiveNav("top"); return; }
    if (visible.length) {
      const targetId = visible[0].target.id;
      setActiveNav(targetId === "hero" ? "top" : targetId);
    }
  }, { rootMargin: "-25% 0px -55% 0px", threshold: [0, 0.25, 0.5] });

  sections.forEach(sec => observer.observe(sec));
}

/* ---------- 12) สลับภาษา TH / EN ทั้งหน้า ---------- */
function applyLanguage() {
  document.documentElement.lang = state.lang;
  document.title = t("pageTitle");

  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.getAttribute("data-i18n");
    if (typeof I18N[state.lang][key] === "string") el.textContent = t(key);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
    const key = el.getAttribute("data-i18n-placeholder");
    if (typeof I18N[state.lang][key] === "string") el.setAttribute("placeholder", t(key));
  });
  document.querySelectorAll("[data-i18n-aria]").forEach(el => {
    const key = el.getAttribute("data-i18n-aria");
    if (typeof I18N[state.lang][key] === "string") el.setAttribute("aria-label", t(key));
  });
  document.querySelectorAll("[data-lang]").forEach(btn => {
    btn.setAttribute("aria-pressed", String(btn.dataset.lang === state.lang));
  });

  // ซ่อนส่วนที่ต้องอาศัยข้อมูลร้านหากโหลดข้อมูลล้มเหลว เพื่อไม่ให้เห็นกรอบว่างหรือตัวเลข 0/0/0
  ["startHere", "spotlight", "stories"].forEach(id => {
    const sec = document.getElementById(id);
    if (sec) sec.hidden = dataLoadFailed;
  });

  renderFilterOptions();
  renderChips();
  if (!dataLoadFailed) {
    renderSpotlight();
    renderStoryAndStats();
  }
  renderCafeGrid();
  renderAboutAndFooter();
  syncSubmitChannelUI();
  updateLivePill();
  syncStartCards();
  updateFavCounts();

  const page = document.body.dataset.page || "home";
  if (page === "cafes") renderDirectoryPage();
  else if (page === "detail") renderDetailPage();
  else if (page === "map") renderMapPage();

  // หากกำลังเปิด Detail Modal อยู่ อัปเดตภาษาข้างในทันที
  const dm = document.getElementById("detailModal");
  if (dm && dm.open && state.openDetailId) {
    openDetailModal(state.openDetailId, true);
  }
}

/* ---------- 13) ผูก Event ทั้งหมด ---------- */
function bindEvents() {
  document.addEventListener("click", e => {
    if (e.target.closest("#backToTop")) {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduced ? "instant" : "smooth" });
      return;
    }

    const topLink = e.target.closest('a[href="#top"]');
    if (topLink) {
      e.preventDefault();
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduced ? "instant" : "smooth" });
      if (location.hash) {
        try { history.replaceState(null, "", location.pathname + location.search); } catch (err) {}
      }
      if (topLink.hasAttribute("data-close-drawer")) toggleMobileDrawer(false);
      return;
    }

    const langBtn = e.target.closest("[data-lang]");
    if (langBtn) {
      state.lang = langBtn.dataset.lang === "en" ? "en" : "th";
      writeStorage(STORAGE_KEYS.lang, state.lang);
      applyLanguage();
      return;
    }

    const favBtn = e.target.closest("[data-fav]");
    if (favBtn) {
      toggleFavorite(favBtn.dataset.fav);
      return;
    }

    const detailBtn = e.target.closest("[data-open-detail]");
    if (detailBtn) {
      openDetailModal(detailBtn.dataset.openDetail);
      return;
    }

    const thumbBtn = e.target.closest("[data-swap-img]");
    if (thumbBtn) {
      const mainImg = document.getElementById("detailMainImg");
      if (mainImg) {
        mainImg.src = thumbBtn.dataset.swapImg;
        if (thumbBtn.dataset.swapAlt) mainImg.alt = thumbBtn.dataset.swapAlt;
        mainImg.style.objectPosition = thumbBtn.dataset.swapFocus || "";
      }
      document.querySelectorAll(".detail-thumb").forEach(b => b.classList.toggle("is-active", b === thumbBtn));
      return;
    }

    const mapTrigger = e.target.closest("[data-open-map], #navMapLink");
    if (mapTrigger) {
      e.preventDefault();
      openMapModal();
      return;
    }

    const mapPick = e.target.closest("[data-map-pick]");
    if (mapPick) {
      selectMapCafe(mapPick.dataset.mapPick, true);
      return;
    }

    if (e.target.closest("#mapAllPinsBtn")) {
      showAllPinsMap();
      return;
    }

    if (e.target.closest("[data-open-submit]")) {
      openSubmitModal();
      return;
    }

    const closeBtn = e.target.closest("[data-close-modal]");
    if (closeBtn) {
      const dlg = closeBtn.closest("dialog");
      if (dlg) {
        dlg.close();
        if (dlg.id === "detailModal" || dlg.id === "mapModal") cleanupModalHash();
      }
      return;
    }

    if (e.target.tagName === "DIALOG") {
      const dlg = e.target;
      dlg.close();
      if (dlg.id === "detailModal" || dlg.id === "mapModal") cleanupModalHash();
      return;
    }

    const delDraft = e.target.closest("[data-delete-draft]");
    if (delDraft) {
      const drafts = readStorage(STORAGE_KEYS.drafts, []);
      drafts.splice(Number(delDraft.dataset.deleteDraft), 1);
      writeStorage(STORAGE_KEYS.drafts, drafts);
      renderDrafts();
      return;
    }

    // ชิปด่วน: รองรับเลือกหลายอันพร้อมกัน (AND) โดยไม่ดึงหน้าหนี และให้ปุ่ม "ดู N ร้าน" ใน Toast
    const chipBtn = e.target.closest("[data-chip]");
    if (chipBtn) {
      const id = chipBtn.dataset.chip;
      if (id === "all") {
        state.chips.clear();
      } else if (state.chips.has(id)) {
        state.chips.delete(id);
      } else {
        state.chips.add(id);
      }
      state.shown = PAGE_SIZE;
      renderChips();
      syncStartCards();
      renderCafeGrid();
      const count = getFilteredCafes().length;
      showToast(t("toastFilterCount")(count), {
        label: t("toastViewCafes")(count),
        onClick: () => document.getElementById("cafes").scrollIntoView({ behavior: "smooth" })
      });
      return;
    }

    // ป้าย "ตอนนี้เปิดอยู่ N ร้าน" ใน Hero
    if (e.target.closest("#livePill")) {
      if (!state.openOnly) document.getElementById("openNowBtn").click();
      document.getElementById("cafes").scrollIntoView({ behavior: "smooth" });
      return;
    }

    // การ์ด "เริ่มจากตรงไหนดี" 4 ใบ: ล้างชิป/openOnly เดิมแล้วตั้งเฉพาะเงื่อนไขของการ์ดนั้น
    const startBtn = e.target.closest("[data-start]");
    if (startBtn) {
      const mode = startBtn.dataset.start;
      state.chips.clear();
      state.openOnly = false;
      if (mode === "work") { state.chips.add("power"); state.chips.add("wifi"); }
      else if (mode === "halal") { state.chips.add("halal"); }
      else if (mode === "slowbar") { state.chips.add("slowbar"); }
      else if (mode === "open") { state.openOnly = true; }
      state.shown = PAGE_SIZE;
      document.getElementById("openNowBtn").setAttribute("aria-pressed", String(state.openOnly));
      renderChips();
      syncStartCards();
      renderCafeGrid();
      document.getElementById("cafes").scrollIntoView({ behavior: "smooth" });
      return;
    }

    if (e.target.closest("#toastActionBtn")) {
      const cb = activeToastAction;
      hideToast();
      if (typeof cb === "function") cb();
      return;
    }

    if (e.target.closest("#resetFiltersBtn, #emptyResetBtn")) {
      resetAllFilters();
      return;
    }

    if (e.target.closest("#disableOpenNowBtn")) {
      state.openOnly = false;
      document.getElementById("openNowBtn").setAttribute("aria-pressed", "false");
      renderCafeGrid();
      return;
    }

    if (e.target.closest("#retryLoadBtn")) {
      init();
      return;
    }

    // Pagination (cafes.html & map.html)
    const dirPageBtn = e.target.closest("[data-dir-page]");
    if (dirPageBtn) {
      dirState.page = Number(dirPageBtn.dataset.dirPage) || 1;
      renderDirectoryPage();
      window.scrollTo({ top: 180, behavior: "smooth" });
      return;
    }
    const mapPageBtn = e.target.closest("[data-map-page]");
    if (mapPageBtn) {
      mapPageState.page = Number(mapPageBtn.dataset.mapPage) || 1;
      renderMapPage();
      return;
    }
    const mapChipBtn = e.target.closest("[data-map-chip]");
    if (mapChipBtn) {
      mapPageState.chip = mapChipBtn.dataset.mapChip;
      mapPageState.page = 1;
      renderMapPage();
      return;
    }
    const mapCardBtn = e.target.closest("[data-map-card]");
    if (mapCardBtn) {
      mapPageState.activeId = mapCardBtn.dataset.mapCard;
      renderMapPage();
      return;
    }

    // detail.html tabs, gallery thumb swap & copy link
    const tabBtn = e.target.closest("[data-detail-tab]");
    if (tabBtn) {
      detailTabState = tabBtn.dataset.detailTab;
      renderDetailPage();
      return;
    }
    const pageThumb = e.target.closest("[data-page-thumb]");
    if (pageThumb) {
      const idx = Number(pageThumb.dataset.pageThumb) || 0;
      const img = document.getElementById("detailPageMainImg");
      const counter = document.getElementById("detailPhotoCounter");
      if (img) {
        img.src = pageThumb.dataset.src;
        if (pageThumb.dataset.alt) img.alt = pageThumb.dataset.alt;
        img.style.objectPosition = pageThumb.dataset.focus || "";
      }
      if (counter) counter.textContent = `${idx + 1} / ${pageThumb.dataset.total}`;
      document.querySelectorAll("[data-page-thumb]").forEach(b => b.classList.toggle("is-active", b === pageThumb));
      return;
    }
    const nextPhotoBtn = e.target.closest("[data-next-photo]");
    if (nextPhotoBtn) {
      const thumbs = [...document.querySelectorAll("[data-page-thumb]")];
      if (thumbs.length) {
        const curIdx = thumbs.findIndex(b => b.classList.contains("is-active"));
        const nextBtn = thumbs[(curIdx + 1) % thumbs.length];
        if (nextBtn) nextBtn.click();
      }
      return;
    }

    if (e.target.closest("[data-copy-link]")) {
      const url = location.href;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(() => showToast(t("toastLinkCopied"))).catch(() => showToast(url));
      } else {
        showToast(url);
      }
      return;
    }

    if (e.target.closest("[data-close-drawer]")) {
      toggleMobileDrawer(false);
    }
  });

  // รองรับกด Esc เพื่อปิด Modal และล้าง Hash
  ["detailModal", "mapModal"].forEach(id => {
    const dlg = document.getElementById(id);
    if (dlg) dlg.addEventListener("cancel", () => setTimeout(cleanupModalHash, 0));
  });

  // ปุ่ม Back / แชร์ลิงก์ผ่าน hash
  window.addEventListener("popstate", () => {
    pushedModalHistory = false;
    syncRouteWithHash();
  });
  window.addEventListener("hashchange", syncRouteWithHash);

  // Mobile Menu & Search toggles + คำใบ้ค้นหาบน Hero มือถือ
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  if (mobileMenuBtn) mobileMenuBtn.addEventListener("click", () => {
    const open = !document.getElementById("mobileDrawer").classList.contains("is-open");
    toggleMobileDrawer(open);
    if (open) toggleMobileSearch(false);
  });
  function openMobileSearchPanel() {
    toggleMobileSearch(true);
    toggleMobileDrawer(false);
    document.getElementById("mobileSearchInput").focus();
  }
  const mobileSearchBtn = document.getElementById("mobileSearchBtn");
  if (mobileSearchBtn) mobileSearchBtn.addEventListener("click", () => {
    const open = !document.getElementById("mobileSearchBar").classList.contains("is-open");
    if (open) openMobileSearchPanel();
    else toggleMobileSearch(false);
  });
  const mobileSearchHintBtn = document.getElementById("mobileSearchHintBtn");
  if (mobileSearchHintBtn) mobileSearchHintBtn.addEventListener("click", openMobileSearchPanel);

  // Sync search inputs (on non-home/non-cafes pages, navigate to cafes.html?q=...)
  function applySearch(val, scrollToCafes = false) {
    const page = document.body.dataset.page || "home";
    if (page !== "home" && page !== "cafes") {
      location.href = "cafes.html?q=" + encodeURIComponent(val.trim());
      return;
    }
    state.q = val;
    state.shown = PAGE_SIZE;
    dirState.page = 1;
    ["filterQ", "sideQ", "navSearchInput", "mobileSearchInput"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.value = val;
    });
    if (page === "cafes") renderDirectoryPage();
    else {
      renderCafeGrid();
      if (scrollToCafes) {
        const c = document.getElementById("cafes");
        if (c) c.scrollIntoView({ behavior: "smooth" });
      }
    }
  }

  let debounce;
  const filterQEl = document.getElementById("filterQ");
  if (filterQEl) filterQEl.addEventListener("input", e => {
    clearTimeout(debounce);
    debounce = setTimeout(() => applySearch(e.target.value, false), 180);
  });
  const sideQEl = document.getElementById("sideQ");
  if (sideQEl) sideQEl.addEventListener("input", e => {
    clearTimeout(debounce);
    debounce = setTimeout(() => applySearch(e.target.value, false), 180);
  });
  const heroForm = document.getElementById("heroFilterForm");
  if (heroForm) heroForm.addEventListener("submit", e => {
    e.preventDefault();
    applySearch(document.getElementById("filterQ").value, true);
  });
  const navSearchForm = document.getElementById("navSearchForm");
  if (navSearchForm) navSearchForm.addEventListener("submit", e => {
    e.preventDefault();
    applySearch(document.getElementById("navSearchInput").value, true);
  });
  const mobileSearchForm = document.getElementById("mobileSearchForm");
  if (mobileSearchForm) mobileSearchForm.addEventListener("submit", e => {
    e.preventDefault();
    applySearch(document.getElementById("mobileSearchInput").value, true);
    toggleMobileSearch(false);
  });

  // Dropdown filters (works on both home and cafes.html)
  const onDirOrHomeFilter = () => {
    state.shown = PAGE_SIZE;
    dirState.page = 1;
    if ((document.body.dataset.page || "home") === "cafes") renderDirectoryPage();
    else renderCafeGrid();
  };
  const fRoad = document.getElementById("filterRoad");
  if (fRoad) fRoad.addEventListener("change", e => { state.road = e.target.value; onDirOrHomeFilter(); });
  const fSize = document.getElementById("filterSize");
  if (fSize) fSize.addEventListener("change", e => { state.size = e.target.value; onDirOrHomeFilter(); });
  const fCat = document.getElementById("filterCategory");
  if (fCat) fCat.addEventListener("change", e => { state.category = e.target.value; onDirOrHomeFilter(); });
  const sortSel = document.getElementById("sortSelect");
  if (sortSel) sortSel.addEventListener("change", e => { state.sort = e.target.value; onDirOrHomeFilter(); });

  // Toolbar toggles (home)
  const favBtn = document.getElementById("favOnlyBtn");
  if (favBtn) favBtn.addEventListener("click", e => {
    state.favOnly = !state.favOnly;
    state.shown = PAGE_SIZE;
    e.currentTarget.setAttribute("aria-pressed", String(state.favOnly));
    renderCafeGrid();
  });
  const openBtn = document.getElementById("openNowBtn");
  if (openBtn) openBtn.addEventListener("click", e => {
    state.openOnly = !state.openOnly;
    state.shown = PAGE_SIZE;
    e.currentTarget.setAttribute("aria-pressed", String(state.openOnly));
    syncStartCards();
    renderCafeGrid();
  });
  const loadMoreBtn = document.getElementById("loadMoreBtn");
  if (loadMoreBtn) loadMoreBtn.addEventListener("click", () => {
    state.shown += PAGE_SIZE;
    renderCafeGrid();
  });

  // Map modal filters
  const mapSearchInput = document.getElementById("mapSearchInput");
  if (mapSearchInput) mapSearchInput.addEventListener("input", renderMapList);
  const mapRoadSelect = document.getElementById("mapRoadSelect");
  if (mapRoadSelect) mapRoadSelect.addEventListener("change", renderMapList);

  // cafes.html sidebar checkboxes & view toggle
  const bindSideCheck = (id, fn) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener("change", () => { fn(el.checked); onDirOrHomeFilter(); });
  };
  bindSideCheck("sideHalal", v => v ? state.chips.add("halal") : state.chips.delete("halal"));
  bindSideCheck("sideWifi", v => v ? state.chips.add("wifi") : state.chips.delete("wifi"));
  bindSideCheck("sidePower", v => v ? state.chips.add("power") : state.chips.delete("power"));
  bindSideCheck("sideParking", v => v ? state.chips.add("parking") : state.chips.delete("parking"));
  bindSideCheck("sideOpenNow", v => { state.openOnly = v; });
  bindSideCheck("sideFavOnly", v => { state.favOnly = v; });
  const sideResetBtn = document.getElementById("sideResetBtn");
  if (sideResetBtn) sideResetBtn.addEventListener("click", () => {
    resetAllFilters();
    ["sideQ"].forEach(id => { const el = document.getElementById(id); if (el) el.value = ""; });
    ["sideHalal","sideWifi","sidePower","sideParking","sideOpenNow","sideFavOnly"].forEach(id => {
      const el = document.getElementById(id); if (el) el.checked = false;
    });
    dirState.page = 1;
    renderDirectoryPage();
  });
  const vg = document.getElementById("viewGridBtn");
  const vl = document.getElementById("viewListBtn");
  if (vg && vl) {
    vg.addEventListener("click", () => { dirState.view = "grid"; vg.setAttribute("aria-pressed", "true"); vl.setAttribute("aria-pressed", "false"); renderDirectoryPage(); });
    vl.addEventListener("click", () => { dirState.view = "list"; vl.setAttribute("aria-pressed", "true"); vg.setAttribute("aria-pressed", "false"); renderDirectoryPage(); });
  }

  // map.html controls
  const mapPageSearch = document.getElementById("mapPageSearch");
  if (mapPageSearch) mapPageSearch.addEventListener("input", e => { mapPageState.q = e.target.value; mapPageState.page = 1; renderMapPage(); });
  const mtRoad = document.getElementById("mapTypeRoad");
  const mtSat = document.getElementById("mapTypeSat");
  if (mtRoad && mtSat) {
    mtRoad.addEventListener("click", () => { mapPageState.mode = "m"; mtRoad.setAttribute("aria-pressed", "true"); mtSat.setAttribute("aria-pressed", "false"); updateMapPageStage(); });
    mtSat.addEventListener("click", () => { mapPageState.mode = "k"; mtSat.setAttribute("aria-pressed", "true"); mtRoad.setAttribute("aria-pressed", "false"); updateMapPageStage(); });
  }

  // ฟอร์มแนะนำร้านใหม่: บันทึกฉบับร่าง + เปิด mailto: อัตโนมัติหากตั้งค่า contactEmail ไว้
  const submitForm = document.getElementById("submitCafeForm");
  if (submitForm) submitForm.addEventListener("submit", e => {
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
    form.subSize.value = "M";
    renderDrafts();

    const email = DATA.meta && DATA.meta.contactEmail;
    if (email) {
      showToast(t("toastMailDraft"));
      const subject = `แนะนำร้านคาเฟ่ใหม่: ${draft.name}`;
      const body = [
        `ชื่อร้าน: ${draft.name}`,
        `ถนน/ย่าน: ${draft.road}`,
        `ขนาด: ${draft.size}`,
        `ประเภท: ${draft.category || "-"}`,
        `เวลาเปิด-ปิด: ${draft.hoursText || "-"}`,
        `จุดเด่น: ${Object.keys(draft.features).filter(k => draft.features[k]).join(", ") || "-"}`,
        `รายละเอียด: ${draft.description || "-"}`
      ].join("\n");
      location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    } else {
      showToast(t("toastDraftSaved"));
    }
  });

  // บันทึกโน้ตส่วนตัว (รองรับทั้ง Detail Modal และ detail.html)
  document.addEventListener("submit", e => {
    const form = e.target.closest("#noteForm");
    if (!form) return;
    e.preventDefault();
    const cafeId = form.dataset.cafeId;
    const map = getNotesMap();
    const list = map[cafeId] || [];
    list.unshift({
      name: form.name.value.trim(),
      rating: Number(form.rating.value) || 5,
      text: form.text.value.trim(),
      date: new Date().toISOString().slice(0, 10)
    });
    map[cafeId] = list;
    writeStorage(STORAGE_KEYS.notes, map);
    showToast(t("toastNoteSaved"));
    if ((document.body.dataset.page || "home") === "detail") renderDetailPage();
    else openDetailModal(cafeId, true);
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
  state.chips.clear();
  state.favOnly = false;
  state.openOnly = false;
  state.shown = PAGE_SIZE;

  ["filterQ", "sideQ", "navSearchInput", "mobileSearchInput", "filterRoad", "filterSize", "filterCategory"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = "";
  });
  ["favOnlyBtn", "openNowBtn"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.setAttribute("aria-pressed", "false");
  });

  renderChips();
  syncStartCards();
  renderCafeGrid();
}

function handleInitialParams() {
  const params = new URLSearchParams(location.search);
  const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
  if (params.get("q")) { state.q = params.get("q"); setVal("filterQ", state.q); setVal("sideQ", state.q); setVal("navSearchInput", state.q); }
  if (params.get("road")) { state.road = params.get("road"); setVal("filterRoad", state.road); }
  if (params.get("size")) { state.size = params.get("size"); setVal("filterSize", state.size); }
  if (params.get("cat")) { state.category = params.get("cat"); setVal("filterCategory", state.category); }
  if (params.toString()) {
    const page = document.body.dataset.page || "home";
    if (page === "cafes") renderDirectoryPage();
    else renderCafeGrid();
  }
  syncRouteWithHash();

  // หากเข้าลิงก์พร้อม anchor เช่น index.html#about หรือ index.html#cafes ให้เลื่อนซ้ำหลัง JS เรนเดอร์เสร็จ
  if (/^#(spotlight|cafes|stories|about)$/.test(location.hash)) {
    const scrollToHash = () => {
      const target = document.querySelector(location.hash);
      if (target && !target.hidden) target.scrollIntoView({ behavior: "instant" });
    };
    requestAnimationFrame(scrollToHash);
    if (document.readyState !== "complete") {
      window.addEventListener("load", () => requestAnimationFrame(scrollToHash), { once: true });
    }
  }
}

/* ---------- 15) Dedicated Subpages: cafes.html / detail.html / map.html ---------- */
const dirState = { page: 1, perPage: 9, view: "grid" };
let detailTabState = "details";
const mapPageState = { q: "", chip: "all", page: 1, perPage: 6, activeId: null, mode: "m" };

function renderPaginationHTML(cur, totalPages, attrName) {
  if (totalPages <= 1) return "";
  const btns = [];
  btns.push(`<button class="page-btn" type="button" ${attrName}="${cur - 1}" ${cur <= 1 ? "disabled" : ""} aria-label="Previous">←</button>`);
  const start = Math.max(1, cur - 2);
  const end = Math.min(totalPages, start + 4);
  for (let i = start; i <= end; i++) {
    btns.push(`<button class="page-btn${i === cur ? " is-active" : ""}" type="button" ${attrName}="${i}" aria-current="${i === cur ? "page" : "false"}">${i}</button>`);
  }
  btns.push(`<button class="page-btn" type="button" ${attrName}="${cur + 1}" ${cur >= totalPages ? "disabled" : ""} aria-label="Next">→</button>`);
  return btns.join("");
}

function renderDirectoryPage() {
  const grid = document.getElementById("dirCafeGrid");
  const countEl = document.getElementById("dirResultCount");
  const pagEl = document.getElementById("dirPagination");
  if (!grid) return;
  grid.setAttribute("aria-busy", "false");
  grid.classList.toggle("is-list", dirState.view === "list");

  const tokens = state.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const favIds = getFavorites();
  let list = DATA.cafes.filter(c => matchesCafe(c, { ignoreOpen: false, favIds, spotlight: null, filtering: true, tokens }));
  if (state.sort === "name") list.sort((a, b) => a.name.localeCompare(b.name, "th"));
  else if (state.sort === "price") list.sort((a, b) => (a.priceRef || 9999) - (b.priceRef || 9999));
  else {
    const score = c => (c.photos && c.photos.length ? 4 : 0) + (c.recommended ? 2 : 0) + (c.popular ? 1 : 0);
    list.sort((a, b) => score(b) - score(a));
  }

  if (countEl) countEl.textContent = t("foundTotal")(list.length);
  const totalPages = Math.max(1, Math.ceil(list.length / dirState.perPage));
  if (dirState.page > totalPages) dirState.page = totalPages;
  const slice = list.slice((dirState.page - 1) * dirState.perPage, dirState.page * dirState.perPage);

  if (!slice.length) {
    grid.innerHTML = `<div class="empty-state"><h3>${esc(t("emptyTitle"))}</h3><p>${esc(t("emptyDesc"))}</p></div>`;
    if (pagEl) pagEl.innerHTML = "";
    return;
  }

  grid.innerHTML = slice.map((c, idx) => {
    const isFav = favIds.includes(c.id);
    const favLabel = isFav ? t("ariaFavRemove")(c.name) : t("ariaFavAdd")(c.name);
    const st = openStatus(c);
    const price = priceHint(c);
    const tags = cardTags(c);
    const f = c.features || {};
    const hasPhoto = Boolean(c.photos && c.photos.length);
    const toneClass = idx % 3 === 1 ? " tone-2" : (idx % 3 === 2 ? " tone-3" : "");
    const detailHref = "detail.html?id=" + encodeURIComponent(c.id);

    const topBlock = hasPhoto
      ? `<div class="cafe-media">
           <img src="${esc(c.photos[0])}" alt="${esc(photoAlt(c, 0))}"${photoFocusAttr(c, 0)} loading="lazy" onerror="handleCafeImgError(this)">
           <span class="card-status-pill${st.open ? " is-open" : ""}">${esc(st.open ? t("statusOpenShort") : t("statusClosedShort"))}</span>
           ${photoCountBadgeHTML(c)}
           <button class="fav-btn${isFav ? " is-fav" : ""}" type="button" data-fav="${esc(c.id)}" aria-pressed="${isFav}" aria-label="${esc(favLabel)}">${heartSVG()}</button>
         </div>`
      : `<div class="cafe-compact-head">
           <div class="cafe-monogram${toneClass}" aria-hidden="true">${esc(monogramText(c.name))}</div>
           <button class="fav-btn is-inline${isFav ? " is-fav" : ""}" type="button" data-fav="${esc(c.id)}" aria-pressed="${isFav}" aria-label="${esc(favLabel)}">${heartSVG()}</button>
         </div>`;

    return `<article class="cafe-card${hasPhoto ? "" : " is-compact"}">
      ${topBlock}
      <div class="cafe-body">
        <h3 class="cafe-title"><a href="${esc(detailHref)}" style="text-decoration:none;">${esc(c.name)}</a></h3>
        <div class="cafe-meta">
          <span>${esc(c.road || c.area || t("defaultDistrict"))}</span>
          ${price ? `<span>${esc(price)}</span>` : ""}
        </div>
        <div class="cafe-badges">
          ${!hasPhoto ? `<span class="status-dot ${st.open ? "is-open" : ""}">${esc(st.label)}</span>` : ""}
          ${f.halal ? `<span class="badge-halal">✓ ${esc(t("halalBadge"))}</span>` : ""}
        </div>
        <div class="card-bottom-row">
          <div class="cafe-tags">${tags.map(tag => `<span class="tag">${esc(tag)}</span>`).join("")}</div>
          <a class="card-arrow-btn" href="${esc(detailHref)}" aria-label="${esc(t("detailBtn"))} ${esc(c.name)}">
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 10h10M11 6l4 4-4 4"/></svg>
          </a>
        </div>
      </div>
    </article>`;
  }).join("");

  if (pagEl) pagEl.innerHTML = renderPaginationHTML(dirState.page, totalPages, "data-dir-page");
}

function amenityIconSVG(key) {
  const map = {
    wifi: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 8a10 10 0 0 1 14 0M6 11a6 6 0 0 1 8 0M9 14.5a1.5 1.5 0 0 1 2 0"/><circle cx="10" cy="15.5" r=".8" fill="currentColor"/></svg>`,
    power: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 2L5 11h5l-1 7 6-9h-5l1-7z"/></svg>`,
    parking: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="3" width="14" height="14" rx="3"/><path d="M8 14V6h3a2.5 2.5 0 0 1 0 5H8"/></svg>`,
    aircon: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="2.5" y="4" width="15" height="7" rx="2"/><path d="M6 14.5c0 1 .8 1.5.8 2.5M10 14.5c0 1 .8 1.5.8 2.5M14 14.5c0 1 .8 1.5.8 2.5"/></svg>`,
    outdoor: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M10 17V9M4 9c0-3.3 2.7-6 6-6s6 2.7 6 6H4z"/><path d="M5 17h10"/></svg>`,
    prayer: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M13 3.5a6.5 6.5 0 1 0 3.5 11.5A5.2 5.2 0 1 1 13 3.5z"/></svg>`,
    halal: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2.5l6 3v4.5c0 3.8-2.5 6.6-6 7.5-3.5-.9-6-3.7-6-7.5V5.5l6-3z"/><path d="M7.5 10l1.8 1.8 3.4-3.6"/></svg>`
  };
  return map[key] || map.wifi;
}

function renderDetailPage() {
  const banner = document.getElementById("detailBannerMount");
  const mount = document.getElementById("detailPageMount");
  if (!mount || !DATA.cafes.length) return;
  const params = new URLSearchParams(location.search);
  const id = params.get("id") || (DATA.cafes[0] && DATA.cafes[0].id);
  const cafe = DATA.cafes.find(c => c.id === id) || DATA.cafes[0];
  if (!cafe) return;

  document.title = `${cafe.name} — Coffee in Tani`;
  const st = openStatus(cafe);
  const price = priceHint(cafe);
  const f = cafe.features || {};
  const photos = cafe.photos || [];
  const credit = photoCreditText(cafe);
  const isFav = getFavorites().includes(cafe.id);
  const todayKey = DAY_KEYS[bangkokNow().day];
  const week = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];

  if (banner) {
    banner.innerHTML = `
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="index.html">${esc(t("navHome"))}</a><span aria-hidden="true">›</span>
        <a href="cafes.html">${esc(t("navCafes"))}</a><span aria-hidden="true">›</span>
        <span>${esc(cafe.name)}</span>
      </nav>
      <div class="detail-hero-head">
        ${cafe.recommended || cafe.spotlight ? `<span class="detail-rec-badge">★ ${esc(t("recBadge"))}</span>` : ""}
        <h1 class="page-banner-title" style="margin:0;">${esc(cafe.name)}</h1>
      </div>
      <div class="meta-row" style="margin-bottom:.65rem;">
        <span class="meta-item"><svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M10 2a6 6 0 0 0-6 6c0 4.5 6 10 6 10s6-5.5 6-10a6 6 0 0 0-6-6zm0 8a2 2 0 1 1 0-4 2 2 0 0 1 0 4z"/></svg>${esc(cafe.road || cafe.area || t("defaultDistrict"))}</span>
        <span class="status-dot ${st.open ? "is-open" : ""}">${esc(st.label)}</span>
        ${price ? `<span class="badge-price">${esc(price)}</span>` : ""}
        ${f.halal ? `<span class="badge-halal">✓ ${esc(t("halalBadge"))}</span>` : ""}
      </div>
      <div class="cafe-tags">${cardTags(cafe).map(tag => `<span class="tag">${esc(tag)}</span>`).join("")}</div>`;
  }

  const galleryHTML = photos.length
    ? `<div>
        <div class="detail-gallery-split${photos.length === 1 ? " single-photo" : ""}">
          <div class="detail-main-stage">
            <img id="detailPageMainImg" src="${esc(photos[0])}" alt="${esc(photoAlt(cafe, 0))}"${photoFocusAttr(cafe, 0)} onerror="handleCafeImgError(this)">
            <span class="detail-photo-counter" id="detailPhotoCounter">1 / ${photos.length}</span>
          </div>
          ${photos.length > 1 ? `<div class="detail-thumb-col-wrap">
            <div class="detail-thumb-col">${photos.map((p, i) => `
              <button class="detail-thumb${i === 0 ? " is-active" : ""}" type="button" data-page-thumb="${i}" data-src="${esc(p)}" data-alt="${esc(photoAlt(cafe, i))}" data-focus="${esc(photoFocus(cafe, i))}" data-total="${photos.length}">
                <img src="${esc(p)}" alt="${esc(photoAlt(cafe, i))}"${photoFocusAttr(cafe, i)} loading="lazy" onerror="handleCafeImgError(this)">
              </button>`).join("")}</div>
            <button class="detail-next-btn" type="button" data-next-photo aria-label="Next photo">›</button>
          </div>` : ""}
        </div>
        ${credit ? `<p class="gallery-credit">${esc(credit)}</p>` : ""}
      </div>`
    : `<div class="detail-main-stage">${archPlaceholderHTML()}</div>`;

  const activeFeatures = Object.keys(t("features")).filter(k => f[k]);
  const hoursTbl = cafe.statusNote
    ? `<p style="color:#B83A2D;font-weight:600;">${esc(cafe.statusNote)}</p>`
    : hasHoursData(cafe)
      ? `<table class="hours-tbl"><tbody>${week.map(k => {
          const h = hoursOf(cafe, k);
          return `<tr class="${k === todayKey ? "is-today" : ""}"><td>${esc(t("days")[k])}</td><td>${h ? esc(h.replace(/-/g, "–")) : esc(t("closedDay"))}</td></tr>`;
        }).join("")}</tbody></table>`
      : `<p style="color:var(--espresso-2);">${esc(cafe.hoursText || t("noHours"))}</p>`;

  const notes = getNotesMap()[cafe.id] || [];
  const notesHTML = notes.length
    ? notes.map(r => `<div class="review-item"><div class="review-item-head"><strong>${esc(r.name)}</strong><span>${"★".repeat(r.rating)}</span></div><p>${esc(r.text)}</p></div>`).join("")
    : `<p style="color:var(--espresso-2);margin-bottom:.75rem;">${esc(t("noteEmpty"))}</p>`;

  let tabPanelHTML = "";
  if (detailTabState === "menu") {
    tabPanelHTML = (cafe.signature || []).length
      ? `<ul class="menu-rows">${cafe.signature.map(m => `<li><span>${esc(m.name)}</span><strong>${m.price ? `฿${esc(m.price)}` : ""}</strong></li>`).join("")}</ul>`
      : `<p style="color:var(--espresso-2);">${esc(price || t("noHours"))}</p>`;
  } else if (detailTabState === "notes") {
    tabPanelHTML = `
      <div class="review-list">${notesHTML}</div>
      <form id="noteForm" data-cafe-id="${esc(cafe.id)}" class="form-grid">
        <div class="form-field"><input name="name" required type="text" placeholder="${esc(t("noteNamePh"))}"></div>
        <div class="form-field"><select name="rating" aria-label="Rating"><option value="5">★★★★★ (5)</option><option value="4">★★★★☆ (4)</option><option value="3">★★★☆☆ (3)</option></select></div>
        <div class="form-field full"><textarea name="text" required placeholder="${esc(t("noteTextPh"))}"></textarea></div>
        <div class="form-field full"><button class="btn btn-sm" type="submit">${esc(t("noteSubmit"))}</button><p class="local-note-hint">${esc(t("noteHint"))}</p></div>
      </form>`;
  } else if (detailTabState === "photos") {
    tabPanelHTML = photos.length
      ? `<div class="detail-photos-grid">${photos.map((p, i) => `<img src="${esc(p)}" alt="${esc(photoAlt(cafe, i))}"${photoFocusAttr(cafe, i)} loading="lazy" onerror="handleCafeImgError(this)">`).join("")}</div>${credit ? `<p class="gallery-credit">${esc(credit)}</p>` : ""}`
      : `<p style="color:var(--espresso-2);">${esc(t("emptyTitle"))}</p>`;
  } else {
    tabPanelHTML = `
      <div class="detail-cols">
        <div>
          <h3 class="detail-about-title"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M16 4c-5 0-9 3-10 8-1 3 1 5 4 4 5-1 8-5 8-10 0-1-1-2-2-2z"/><path d="M4 16l5-5"/></svg>${esc(state.lang === "en" ? "About this Cafe" : "เกี่ยวกับร้าน")}</h3>
          <p style="color:var(--espresso-2);line-height:1.78;">${esc(cafe.description || cafe.address || cafe.name)}</p>
        </div>
        <div>
          <h3 style="margin-bottom:.6rem;">${esc(t("hoursHeading"))}</h3>
          ${hoursTbl}
        </div>
      </div>`;
  }

  const shareUrl = encodeURIComponent(location.href);
  mount.innerHTML = `
    <div class="detail-top-grid">
      ${galleryHTML}
      <div class="detail-card">
        <div class="detail-card-head">
          <span class="detail-head-icon"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 8h10v4a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V8z"/><path d="M14 9h1.5a2 2 0 0 1 0 4H14"/></svg>${esc(t("infoHeading"))}</span>
        </div>
        <div class="detail-info-list">
          <div class="detail-info-row"><svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M10 2a6 6 0 0 0-6 6c0 4.5 6 10 6 10s6-5.5 6-10a6 6 0 0 0-6-6zm0 8a2 2 0 1 1 0-4 2 2 0 0 1 0 4z"/></svg><span>${esc(cafe.address || cafe.road || t("defaultDistrict"))}</span></div>
          <div class="detail-info-row"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="10" cy="10" r="7.5"/><path d="M10 5.5V10l3 2" stroke-linecap="round"/></svg><span><strong class="${st.open ? "is-open-text" : ""}">${esc(st.open ? t("statusOpenShort") : t("statusClosedShort"))}</strong> · ${esc(cafe.hoursText || st.label)}</span></div>
          ${cafe.size ? `<div class="detail-info-row"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="4" width="14" height="12" rx="2"/><path d="M3 9h14"/></svg><span>${esc(t("sizeNames")[cafe.size])} (${esc(t("sizeNotes")[cafe.size])})</span></div>` : ""}
        </div>
        ${activeFeatures.length ? `<div class="amenity-grid">${activeFeatures.map(k => `<div class="amenity-tile${k === "halal" ? " is-halal" : ""}"><span class="amenity-icon-circle">${amenityIconSVG(k)}</span><span>${esc(t("features")[k])}</span></div>`).join("")}</div>` : ""}
      </div>
      <div class="detail-card">
        <div class="detail-card-head">
          <span class="detail-head-icon"><svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M10 2a6 6 0 0 0-6 6c0 4.5 6 10 6 10s6-5.5 6-10a6 6 0 0 0-6-6zm0 8a2 2 0 1 1 0-4 2 2 0 0 1 0 4z"/></svg>${esc(state.lang === "en" ? "Location" : "พิกัดร้าน")}</span>
          <a class="btn btn-outline btn-sm" style="min-height:36px;padding:.25rem .75rem;font-size:.82rem;" href="${esc(mapsOpenUrl(cafe))}" target="_blank" rel="noopener">${esc(t("viewOnMapBtn"))}</a>
        </div>
        <iframe class="detail-map-iframe" style="margin-top:0;height:210px;" src="${esc(mapsEmbedUrl(cafe))}" title="${esc(cafe.name)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
        <a class="btn btn-sm" href="${esc(mapsDirUrl(cafe))}" target="_blank" rel="noopener">${esc(t("navigateBtn"))}</a>
      </div>
    </div>

    <div class="detail-bottom-grid">
      <div class="detail-tabs-wrap" style="margin-top:0;">
        <div class="detail-tabs" role="tablist">
          <button class="detail-tab-btn" type="button" role="tab" data-detail-tab="details" aria-selected="${detailTabState === "details"}">${esc(t("tabDetails"))}</button>
          <button class="detail-tab-btn" type="button" role="tab" data-detail-tab="menu" aria-selected="${detailTabState === "menu"}">${esc(t("tabMenu"))}</button>
          <button class="detail-tab-btn" type="button" role="tab" data-detail-tab="notes" aria-selected="${detailTabState === "notes"}">${esc(t("tabNotes"))}</button>
          <button class="detail-tab-btn" type="button" role="tab" data-detail-tab="photos" aria-selected="${detailTabState === "photos"}">${esc(t("tabPhotos"))}</button>
        </div>
        <div class="detail-tab-panel">${tabPanelHTML}</div>
      </div>

      <aside class="detail-side-actions">
        <button class="detail-fav-card${isFav ? " is-fav" : ""}" type="button" data-fav="${esc(cafe.id)}" aria-pressed="${isFav}">
          ${heartSVG()}
          <span>${esc(isFav ? t("inFavBtn") : t("addToFavBtn"))}</span>
        </button>
        <div class="share-bar">
          <span>${esc(t("shareLabel"))}</span>
          <div class="share-btns">
            <button class="share-icon-btn" type="button" data-copy-link aria-label="Copy link">🔗</button>
            <a class="share-icon-btn" href="https://social-plugins.line.me/lineit/share?url=${shareUrl}" target="_blank" rel="noopener" aria-label="Share on LINE">L</a>
            <a class="share-icon-btn" href="https://www.facebook.com/sharer/sharer.php?u=${shareUrl}" target="_blank" rel="noopener" aria-label="Share on Facebook">f</a>
          </div>
        </div>
      </aside>
    </div>`;
}

function updateMapPageStage() {
  const iframe = document.getElementById("mapPageIframe");
  const floatCard = document.getElementById("mapFloatCard");
  if (!iframe) return;
  const c = DATA.cafes.find(x => x.id === mapPageState.activeId) || DATA.cafes[0];
  if (!c) return;
  mapPageState.activeId = c.id;
  const q = encodeURIComponent(mapsQuery(c));
  const tParam = mapPageState.mode === "k" ? "&t=k" : "";
  iframe.src = `https://www.google.com/maps?q=${q}&z=17${tParam}&output=embed`;

  if (floatCard) {
    const hasPhoto = Boolean(c.photos && c.photos.length);
    const st = openStatus(c);
    floatCard.hidden = false;
    floatCard.innerHTML = `
      <div class="map-float-thumb">${hasPhoto ? `<img src="${esc(c.photos[0])}" alt="${esc(c.name)}">` : esc(monogramText(c.name))}</div>
      <div style="min-width:0;">
        <strong style="display:block;font-size:.98rem;">${esc(c.name)}</strong>
        <div style="font-size:.82rem;color:var(--espresso-2);">${esc(c.road || c.area || t("defaultDistrict"))} · ${esc(st.open ? t("statusOpenShort") : t("statusClosedShort"))}</div>
        <div class="map-float-actions">
          <a class="btn btn-emerald" href="detail.html?id=${encodeURIComponent(c.id)}">${esc(t("detailBtn"))} →</a>
          <a class="btn btn-outline" href="${esc(mapsDirUrl(c))}" target="_blank" rel="noopener">${esc(t("navigateBtn"))}</a>
        </div>
      </div>`;
  }
}

function renderMapPage() {
  const chipsEl = document.getElementById("mapPageChips");
  const listEl = document.getElementById("mapPageList");
  const pagEl = document.getElementById("mapPagePagination");
  if (!listEl) return;

  if (chipsEl) {
    const mChips = [
      { id: "all", label: t("chipAll") },
      { id: "halal", label: t("chipHalal") },
      { id: "slowbar", label: t("chipSlowbar") },
      { id: "power", label: t("chipPower") },
      { id: "wifi", label: t("chipWifi") },
      { id: "open", label: t("openNowLabel") }
    ];
    chipsEl.innerHTML = mChips.map(ch =>
      `<button class="chip" type="button" data-map-chip="${ch.id}" aria-pressed="${mapPageState.chip === ch.id}">${esc(ch.label)}</button>`
    ).join("");
  }

  const tokens = mapPageState.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const items = DATA.cafes.filter(c => {
    const f = c.features || {};
    if (mapPageState.chip === "halal" && !f.halal) return false;
    if (mapPageState.chip === "slowbar" && !(c.category || "").toLowerCase().includes("สโลว์บาร์")) return false;
    if (mapPageState.chip === "power" && !f.power) return false;
    if (mapPageState.chip === "wifi" && !f.wifi) return false;
    if (mapPageState.chip === "open" && !openStatus(c).open) return false;
    if (tokens.length) {
      const hay = `${c.name} ${c.road || ""} ${c.area || ""} ${c.category || ""}`.toLowerCase();
      if (!tokens.every(tok => hay.includes(tok))) return false;
    }
    return true;
  });

  if (!mapPageState.activeId || !items.some(x => x.id === mapPageState.activeId)) {
    mapPageState.activeId = items[0] ? items[0].id : null;
  }

  const totalPages = Math.max(1, Math.ceil(items.length / mapPageState.perPage));
  if (mapPageState.page > totalPages) mapPageState.page = totalPages;
  const slice = items.slice((mapPageState.page - 1) * mapPageState.perPage, mapPageState.page * mapPageState.perPage);

  listEl.innerHTML = slice.length
    ? slice.map(c => {
        const st = openStatus(c);
        const hasPhoto = Boolean(c.photos && c.photos.length);
        return `<button class="map-cafe-card${c.id === mapPageState.activeId ? " is-active" : ""}" type="button" data-map-card="${esc(c.id)}">
          <div class="map-cafe-thumb">${hasPhoto ? `<img src="${esc(c.photos[0])}" alt="${esc(c.name)}" loading="lazy">` : esc(monogramText(c.name))}</div>
          <div class="map-cafe-info">
            <div class="map-cafe-head">
              <strong>${esc(c.name)}</strong>
              <span class="map-status-mini${st.open ? " is-open" : ""}">${esc(st.open ? t("statusOpenShort") : t("statusClosedShort"))}</span>
            </div>
            <span style="font-size:.82rem;color:var(--espresso-2);">${esc(c.road || c.area || t("defaultDistrict"))}</span>
            <div class="cafe-tags">${cardTags(c).slice(0, 2).map(tag => `<span class="tag" style="font-size:.76rem;padding:.12rem .5rem;">${esc(tag)}</span>`).join("")}</div>
          </div>
        </button>`;
      }).join("")
    : `<div class="empty-state" style="padding:1.5rem;"><p>${esc(t("emptyTitle"))}</p></div>`;

  if (pagEl) pagEl.innerHTML = renderPaginationHTML(mapPageState.page, totalPages, "data-map-page");
  updateMapPageStage();
}

/* ---------- 14) Reveal ตอนเลื่อนถึงแต่ละ section ---------- */
function setupReveal() {
  const targets = document.querySelectorAll("#startHere .wrap, #spotlight .wrap, #cafes .section-head, #stories .wrap, #about .wrap");
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let pending = [];
  targets.forEach(el => {
    // ไม่ซ่อนส่วนที่อยู่ในจอหรือกำลังโผล่ขอบล่าง (เช่น เข้าจากลิงก์ #about หรือ #startHere ใต้ hero)
    if (el.getBoundingClientRect().top < window.innerHeight + 80) return;
    el.classList.add("reveal");
    pending.push(el);
  });
  if (!pending.length) return;

  // ใช้การเช็กตำแหน่งตอนเลื่อน (ทำงานแน่นอนทุกเบราว์เซอร์) แทนการพึ่ง IntersectionObserver อย่างเดียว
  let ticking = false;
  function check() {
    ticking = false;
    const limit = window.innerHeight * 0.92;
    pending = pending.filter(el => {
      if (el.getBoundingClientRect().top < limit) { el.classList.add("is-visible"); return false; }
      return true;
    });
    if (!pending.length) {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    }
  }
  function onScroll() {
    if (!ticking) { ticking = true; requestAnimationFrame(check); }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  // กันพลาด: ถ้าผ่านไป 4 วินาทีแล้วยังมีส่วนค้างซ่อนอยู่ในจอ ให้แสดงทันที
  setTimeout(check, 4000);
}

let eventsBound = false;
let livePillTimer = null;
async function init() {
  await loadData();
  if (!eventsBound) {
    bindEvents();
    setupScrollSpy();
    livePillTimer = setInterval(updateLivePill, 60000);
    eventsBound = true;
  }
  applyLanguage();
  handleInitialParams();
  if (!init.revealDone) {
    init.revealDone = true;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      setupReveal();
      setupStatsCountUp();
    }));
  }
}

init();
