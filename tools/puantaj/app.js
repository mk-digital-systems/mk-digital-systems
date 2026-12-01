(function () {
  "use strict";
  const C = globalThis.MkPuantajCore;
  const STORAGE_KEY = "mk-puantaj:v1";
  const $ = (selector) => document.querySelector(selector);
  const Brand = globalThis.MkFreeAppBrand;
  // The version shown here must match content/free-resources.ts (catalogue).
  $("#app-brand").innerHTML = Brand.applicationHeader("MK Puantaj", "Personel & puantaj takibi · Ücretsiz · v1.1.0");
  $("#app-contact").outerHTML = Brand.contact();
  $("#app-brand-footer").innerHTML = Brand.applicationFooter();
  $(".workspace-watermark").innerHTML = Brand.watermark();
  const esc = (value) => String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
  const now = new Date();
  let state = C.empty(), storedRaw = null, damagedRaw = null, unreadable = false;
  let section = "employees", filter = "active", year = now.getFullYear(), month = now.getMonth() + 1;
  let confirmation = null;
  // Attendance edits wait here until the user presses "Değişiklikleri kaydet".
  // Key: `${personId}|${date}`, value: status code, or "" to clear a saved record.
  let pending = {};
  const pendingCount = () => Object.keys(pending).length;
  function records(id) {
    const merged = { ...(state.attendance[id] || {}) };
    for (const [key, code] of Object.entries(pending)) {
      const [person, date] = key.split("|");
      if (person !== id) continue;
      if (code) merged[date] = code; else delete merged[date];
    }
    return merged;
  }
  /** Runs `action` at once, or after confirming that unsaved attendance edits will be discarded. */
  function guard(action) {
    if (!pendingCount()) { action(); return; }
    ask(`Kaydedilmemiş ${pendingCount()} puantaj değişikliği var. Kaydetmeden devam ederseniz bu değişiklikler kaybolacak.`, () => { pending = {}; action(); }, "Kaydetmeden devam et");
  }
  window.addEventListener("beforeunload", (event) => { if (pendingCount()) { event.preventDefault(); event.returnValue = ""; } });
  const months = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
  const fullName = (person) => `${person.firstName} ${person.lastName}`;
  const displayDate = (date) => date ? date.split("-").reverse().join(".") : "—";
  const today = () => { const date = new Date(); return C.dateKey(date.getFullYear(), date.getMonth() + 1, date.getDate()); };
  const hasLeft = (person) => !!person.endDate && person.endDate <= today();
  function error(message) { $("#error").textContent = message; $("#error").hidden = false; }
  function notice(message) { $("#save-status").textContent = message; }
  try {
    storedRaw = localStorage.getItem(STORAGE_KEY);
    if (storedRaw !== null) {
      try { state = C.validate(JSON.parse(storedRaw)); }
      catch { damagedRaw = storedRaw; error("Kayıtlı veriler okunamadı. Eski verilerin üzerine yazılmadı. Ayarlar’dan mevcut ham veriyi indirin, ardından geçerli bir yedek yükleyin veya açık onayla sıfırlayın."); }
    }
  } catch {
    unreadable = true;
    error("Tarayıcı depolamasına erişilemiyor. Tarayıcı izinlerini kontrol edin. Kaydedilemeyen değişiklikler uygulanmayacaktır.");
  }
  function commit(candidate, recovery = false) {
    try {
      if ((damagedRaw !== null || unreadable) && !recovery) throw new Error("Veri depolaması hazır değil. Ayarlar’daki uyarıyı inceleyin; değişiklik kaydedilmedi.");
      const clean = C.validate(candidate);
      if (localStorage.getItem(STORAGE_KEY) !== storedRaw) throw new Error("Veriler başka bir sekmede değişti. Bu sayfayı yenileyip yeniden deneyin; üzerine yazılmadı.");
      const serialized = JSON.stringify(clean);
      localStorage.setItem(STORAGE_KEY, serialized);
      state = clean; storedRaw = serialized; damagedRaw = null; unreadable = false;
      $("#error").hidden = true;
      notice("Değişiklikler bu tarayıcıya kaydedildi.");
      return true;
    } catch (err) {
      const message = err.name === "QuotaExceededError" || err.name === "SecurityError"
        ? "Kayıt başarısız: tarayıcı depolaması dolu veya erişim engellendi. Değişiklik uygulanmadı. Mevcut verilerinizi JSON olarak yedekleyin."
        : (err.message || "Veriler kaydedilemedi; değişiklik uygulanmadı.");
      error(message); notice("Son değişiklik kaydedilemedi.");
      return false;
    }
  }
  const clone = () => JSON.parse(JSON.stringify(state));
  function download(blob, filename) {
    const url = URL.createObjectURL(blob), link = document.createElement("a");
    link.href = url; link.download = filename; document.body.append(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
  function ask(message, action, label = "Onayla") {
    confirmation = action;
    $("#confirm-message").textContent = message;
    $("#confirm-submit").textContent = label;
    $("#confirm-dialog").showModal();
    $("#confirm-dialog [data-close]").focus();
  }
  document.querySelectorAll("[data-close]").forEach((button) => button.addEventListener("click", () => button.closest("dialog").close()));
  $("#confirm-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const action = confirmation; confirmation = null;
    $("#confirm-dialog").close();
    if (action) action();
  });
  $("#confirm-dialog").addEventListener("close", () => { confirmation = null; });
  window.addEventListener("storage", (event) => {
    if (event.key === STORAGE_KEY || event.key === null) error("Veriler başka bir sekmede değişti. Güncel kayıtlarla çalışmak için sayfayı yenileyin.");
  });
  document.querySelectorAll("[data-section]").forEach((button) => button.addEventListener("click", () => {
    if (button.dataset.section === section) return;
    guard(() => {
      section = button.dataset.section;
      document.querySelectorAll("[data-section]").forEach((tab) => {
        if (tab === button) tab.setAttribute("aria-current", "page"); else tab.removeAttribute("aria-current");
      });
      render();
    });
  }));
  function render() {
    if (section === "employees") renderEmployees();
    else if (section === "attendance") renderAttendance();
    else renderSettings();
  }
  function renderEmployees() {
    const employees = state.employees.filter((person) => filter === "all" || (filter === "left" ? hasLeft(person) : !hasLeft(person)));
    $("#view").innerHTML = `<div class="view-heading"><div><h1>Personeller</h1><p>Ekibinizin bilgileri, tek bir yerde.</p></div><button class="primary" id="add-person">+ Personel ekle</button></div>
      <div class="filters" role="group" aria-label="Personel durumu">${[["active", "Aktif personeller"], ["left", "Ayrılmış personeller"], ["all", "Tümü"]].map(([id, label]) => `<button data-filter="${id}" aria-pressed="${filter === id}">${label}</button>`).join("")}</div>
      ${employees.length ? `<div class="employee-grid">${employees.map((person) => `<article class="person-card"><span class="badge ${hasLeft(person) ? "left" : ""}">${hasLeft(person) ? "Ayrılmış" : "Aktif"}</span><h2>${esc(fullName(person))}</h2><p class="role">${esc(person.role || "Görev belirtilmedi")}</p><dl><dt>İşe başlangıç</dt><dd>${displayDate(person.startDate)}</dd><dt>İşten ayrılış</dt><dd>${displayDate(person.endDate)}</dd><dt>Aylık maaşı</dt><dd>${person.salary ? Number(person.salary).toLocaleString("tr-TR", { style: "currency", currency: "TRY" }) : "Belirtilmedi"}</dd></dl>${person.notes ? `<p class="notes">${esc(person.notes)}</p>` : ""}<div class="actions"><button data-edit="${person.id}">Düzenle</button>${!person.endDate ? `<button data-exit="${person.id}">Çıkış ver</button>` : ""}<button data-print="${person.id}">Kartı yazdır</button></div></article>`).join("")}</div>` : `<div class="empty"><h2>${state.employees.length ? "Bu filtrede personel bulunamadı." : "Ekibinizi ekleyerek başlayın."}</h2><p>Personel eklediğinizde, çalıştığı aylarda puantaj tablosunda otomatik görünür. Günlük durumlar boş başlar.</p></div>`}`;
    $("#add-person").addEventListener("click", () => editPerson());
    $("#view").querySelectorAll("[data-filter]").forEach((button) => button.addEventListener("click", () => { filter = button.dataset.filter; renderEmployees(); }));
    $("#view").querySelectorAll("[data-edit]").forEach((button) => button.addEventListener("click", () => editPerson(button.dataset.edit)));
    $("#view").querySelectorAll("[data-exit]").forEach((button) => button.addEventListener("click", () => editPerson(button.dataset.exit, true)));
    $("#view").querySelectorAll("[data-print]").forEach((button) => button.addEventListener("click", () => printPerson(button.dataset.print)));
  }
  function editPerson(id, exit = false) {
    const form = $("#person-form"); form.reset();
    const person = state.employees.find((entry) => entry.id === id);
    $("#person-title").textContent = exit ? "İşten çıkış ver" : person ? "Personeli düzenle" : "Personel ekle";
    $("#person-error").hidden = true;
    if (person) for (const [key, value] of Object.entries(person)) if (form.elements.namedItem(key)) form.elements.namedItem(key).value = value;
    if (!person) form.elements.namedItem("startDate").value = today();
    if (exit) form.elements.namedItem("endDate").value = today();
    $("#person-dialog").showModal();
    form.elements.namedItem(exit ? "endDate" : "firstName").focus();
  }
  $("#person-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    const person = Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, String(value).trim()]));
    person.id = person.id || (globalThis.crypto?.randomUUID?.() || `p-${Date.now()}-${Math.random().toString(36).slice(2)}`);
    const next = clone(), index = next.employees.findIndex((entry) => entry.id === person.id);
    if (index < 0) next.employees.push(person); else next.employees[index] = person;
    if (commit(next)) { $("#person-dialog").close(); render(); }
    else { $("#person-error").textContent = $("#error").textContent; $("#person-error").hidden = false; }
  });
  // On screen, full day and "did not work" use check and cross marks; print and Excel keep the letter codes.
  const glyph = (code) => ({ T: "✓", X: "✕" })[code] || code;
  function legend(printing = false) { return `<div class="legend">${C.codes.map((code) => `<span class="status-${code}"><b>${printing ? code : glyph(code)}</b> ${C.statuses[code]}${!printing && glyph(code) !== code ? ` (${code})` : ""}</span>`).join("")}</div>`; }
  function tableHtml(people, printing = false) {
    const days = C.daysInMonth(year, month), todayKey = today();
    const header = Array.from({ length: days }, (_, index) => {
      const day = index + 1, weekday = new Date(Date.UTC(year, month - 1, day)).toLocaleDateString("tr-TR", { weekday: "short", timeZone: "UTC" });
      const future = !printing && C.dateKey(year, month, day) > todayKey;
      return `<th scope="col"${future ? ' class="future"' : ""}>${day}<small>${weekday}</small></th>`;
    }).join("");
    return `<table><caption>${months[month - 1]} ${year} · Aylık puantaj</caption><thead><tr><th class="person-name" scope="col">Personel</th>${header}${C.codes.map((code) => `<th scope="col" title="${C.statuses[code]}">${code}</th>`).join("")}<th scope="col">Fiilî<small>gün</small></th></tr></thead><tbody>${people.map((person) => {
      const current = C.effective(person, printing ? state.attendance[person.id] || {} : records(person.id), year, month), totals = C.totals(current, year, month);
      const exitNote = person.endDate && person.endDate.slice(0, 7) === C.dateKey(year, month, 1).slice(0, 7) ? `<small class="exit-note">Pasif · çıkış ${displayDate(person.endDate)}</small>` : "";
      return `<tr${exitNote ? ' class="exited-row"' : ""}><th scope="row" class="person-name">${esc(fullName(person))}${exitNote}</th>${Array.from({ length: days }, (_, index) => {
        const date = C.dateKey(year, month, index + 1), code = current[date] || "";
        // Days after an exit are automatically "X" (did not work) until the end of that month and cannot be edited.
        if (C.afterExit(person, date)) return printing ? "<td>X</td>" : `<td class="exited status-X" title="İşten çıkış sonrası: otomatik çalışmadı"><span class="visually-hidden">${esc(fullName(person))}, ${displayDate(date)}: işten çıkış sonrası, çalışmadı</span><span aria-hidden="true">✕</span></td>`;
        if (!C.eligible(person, date)) return '<td class="unavailable" title="Çalışma dönemi dışında">—</td>';
        if (printing) return `<td>${esc(code)}</td>`;
        const label = `${esc(fullName(person))}, ${displayDate(date)}`;
        // Days that have not come yet cannot receive a record. An older record on such a day can only be cleared.
        if (date > todayKey && !code) return `<td class="future" title="Henüz gelmeyen gün, kayıt girilemez"><span class="visually-hidden">${label}: henüz gelmeyen gün</span><span aria-hidden="true">·</span></td>`;
        const changed = `${person.id}|${date}` in pending;
        return `<td class="${date > todayKey ? "future" : ""}${changed ? " changed" : ""}">${cellButton(person, date, code)}</td>`;
      }).join("")}${C.codes.map((code) => `<td class="total" data-total="${code}">${totals[code]}</td>`).join("")}<td class="total" data-total="worked">${totals.worked.toLocaleString("tr-TR")}</td></tr>`;
    }).join("")}</tbody></table>`;
  }
  function cellButton(person, date, code) {
    const label = `${fullName(person)}, ${displayDate(date)}: ${code ? C.statuses[code] : "kayıt yok"}`;
    return `<button type="button" class="cell-btn${code ? ` status-${code}` : ""}" data-person="${person.id}" data-date="${date}" data-code="${code}" aria-haspopup="menu" aria-expanded="false" aria-label="${esc(label)}">${code ? esc(glyph(code)) : "·"}</button>`;
  }
  // One shared status menu opens next to the clicked day cell.
  const menu = document.createElement("div");
  menu.id = "status-menu"; menu.className = "status-menu"; menu.hidden = true;
  menu.setAttribute("role", "menu"); menu.setAttribute("aria-label", "Günlük durum");
  menu.innerHTML = `${C.codes.map((code) => `<button type="button" role="menuitemradio" aria-checked="false" class="menu-item" data-code="${code}" tabindex="-1"><span class="code status-${code}" aria-hidden="true">${glyph(code)}</span>${C.statuses[code]}</button>`).join("")}<hr><button type="button" role="menuitem" class="menu-item clear" data-code="" tabindex="-1">Kaydı temizle</button>`;
  document.body.append(menu);
  let menuTarget = null;
  const menuItems = () => [...menu.querySelectorAll(".menu-item")].filter((item) => !item.hidden);
  function closeMenu(focus = true) {
    if (menu.hidden) return;
    menu.hidden = true;
    const target = menuTarget; menuTarget = null;
    if (target) { target.setAttribute("aria-expanded", "false"); if (focus && target.isConnected) target.focus({ preventScroll: true }); }
  }
  function openMenu(button) {
    if (menuTarget === button) { closeMenu(); return; }
    closeMenu(false);
    const code = button.dataset.code, future = button.dataset.date > today();
    // A day that has not come yet only offers clearing an old record.
    menu.querySelectorAll(".menu-item").forEach((item) => {
      item.hidden = future && item.dataset.code !== "";
      if (item.getAttribute("role") === "menuitemradio") item.setAttribute("aria-checked", String(item.dataset.code === code));
    });
    menu.querySelector(".clear").hidden = !code;
    menu.querySelector("hr").hidden = future || !code;
    menuTarget = button; button.setAttribute("aria-expanded", "true");
    menu.hidden = false;
    positionMenu();
    (menuItems().find((item) => item.dataset.code === code) || menuItems()[0]).focus({ preventScroll: true });
  }
  /** Keeps the menu next to its cell while the page or table scrolls; closes it once the cell leaves the screen. */
  function positionMenu() {
    if (menu.hidden || !menuTarget) return;
    const rect = menuTarget.getBoundingClientRect();
    if (!menuTarget.isConnected || rect.bottom < 0 || rect.top > innerHeight || rect.right < 0 || rect.left > innerWidth) { closeMenu(false); return; }
    // Always keep the whole menu on screen: below the cell, else above it, else pinned to the
    // bottom edge (overlapping the cell). A menu taller than the window scrolls inside itself.
    menu.style.maxHeight = `${innerHeight - 16}px`;
    const width = menu.offsetWidth, height = menu.offsetHeight;
    let top = rect.bottom + 6;
    if (top + height > innerHeight - 8) top = rect.top - 6 - height >= 8 ? rect.top - 6 - height : innerHeight - 8 - height;
    menu.style.top = `${Math.max(8, top)}px`;
    menu.style.left = `${Math.min(Math.max(8, rect.left + rect.width / 2 - width / 2), innerWidth - width - 8)}px`;
  }
  menu.addEventListener("click", (event) => {
    const item = event.target.closest(".menu-item");
    if (!item || !menuTarget) return;
    const target = menuTarget;
    closeMenu();
    applyStatus(target, item.dataset.code);
  });
  menu.addEventListener("keydown", (event) => {
    const items = menuItems(), index = items.indexOf(document.activeElement);
    const move = { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: items.length - 1 }[event.key];
    if (move !== undefined) { event.preventDefault(); items[(move + items.length) % items.length].focus({ preventScroll: true }); }
    else if (event.key === "Escape") { event.preventDefault(); closeMenu(); }
    else if (event.key === "Tab") closeMenu();
  });
  document.addEventListener("pointerdown", (event) => { if (!menu.hidden && !menu.contains(event.target) && event.target !== menuTarget) closeMenu(false); });
  window.addEventListener("resize", positionMenu);
  document.addEventListener("scroll", positionMenu, true);
  function applyStatus(button, code) {
    const id = button.dataset.person, date = button.dataset.date, key = `${id}|${date}`;
    if (code && date > today()) { error(`${displayDate(date)} henüz gelmedi. İleri tarihli puantaj girilemez.`); return; }
    if (code === (state.attendance[id]?.[date] || "")) delete pending[key]; else pending[key] = code;
    const person = state.employees.find((entry) => entry.id === id), td = button.closest("td");
    td.innerHTML = cellButton(person, date, code);
    td.classList.toggle("changed", key in pending);
    const fresh = td.querySelector(".cell-btn");
    fresh.addEventListener("click", () => openMenu(fresh));
    fresh.focus({ preventScroll: true });
    const totals = C.totals(C.effective(person, records(id), year, month), year, month), row = td.closest("tr");
    for (const name of [...C.codes, "worked"]) row.querySelector(`[data-total="${name}"]`).textContent = totals[name].toLocaleString("tr-TR");
    updateSaveBar();
  }
  let bulkDay = null;
  /** Days of the viewed month that may receive records (today and earlier). */
  function bulkDays() {
    const todayKey = today();
    return Array.from({ length: C.daysInMonth(year, month) }, (_, index) => index + 1).filter((day) => C.dateKey(year, month, day) <= todayKey);
  }
  function bulkWorked(people) {
    const date = C.dateKey(year, month, bulkDay);
    if (date > today()) { error(`${displayDate(date)} henüz gelmedi. İleri tarihli puantaj girilemez.`); return; }
    let count = 0;
    for (const person of people) {
      // Only empty days of employees active on that date; existing records (e.g. İzinli) are kept.
      if (!C.eligible(person, date) || records(person.id)[date]) continue;
      const key = `${person.id}|${date}`;
      if ((state.attendance[person.id]?.[date] || "") === "T") delete pending[key]; else pending[key] = "T";
      count++;
    }
    renderAttendance();
    notice(count ? `${displayDate(date)} için ${count} aktif personel Çalıştı (T) olarak işaretlendi. İzinli veya çalışmayanları değiştirip “Değişiklikleri kaydet” ile kaydedin.` : `${displayDate(date)} için boş kayıtlı aktif personel yok; değişiklik yapılmadı.`);
  }
  function updateSaveBar() {
    const count = pendingCount();
    $("#pending-count").textContent = count ? `Kaydedilmemiş ${count} değişiklik var.` : "Tüm puantaj değişiklikleri kaydedildi.";
    $("#save-bar").classList.toggle("dirty", count > 0);
    $("#save-attendance").disabled = !count;
    $("#discard-attendance").disabled = !count;
  }
  function saveAttendance() {
    const todayKey = today(), next = clone();
    for (const [key, code] of Object.entries(pending)) {
      const [id, date] = key.split("|");
      if (code && date > todayKey) { error(`${displayDate(date)} henüz gelmedi. İleri tarihli puantaj kaydedilemez; değişiklik kaydedilmedi.`); return; }
      next.attendance[id] ||= {};
      if (code) next.attendance[id][date] = code; else delete next.attendance[id][date];
      if (!Object.keys(next.attendance[id]).length) delete next.attendance[id];
    }
    const count = pendingCount();
    if (!commit(next)) return;
    pending = {};
    renderAttendance();
    notice(`${count} puantaj değişikliği bu tarayıcıya kaydedildi.`);
  }
  function renderAttendance() {
    closeMenu(false);
    const people = C.monthEmployees(state, year, month), passive = state.employees.filter(hasLeft).length;
    const days = bulkDays(), todayKey = today();
    if (!days.includes(bulkDay)) bulkDay = days.includes(Number(todayKey.slice(8))) && todayKey.startsWith(C.dateKey(year, month, 1).slice(0, 8)) ? Number(todayKey.slice(8)) : days[days.length - 1] ?? null;
    const weekday = (day) => new Date(Date.UTC(year, month - 1, day)).toLocaleDateString("tr-TR", { weekday: "short", timeZone: "UTC" });
    $("#view").innerHTML = `<div class="view-heading"><div><h1>Puantaj</h1><p>Her günün kaydı sizin kontrolünüzde.</p></div></div>
      <div class="summary"><div><span>Aktif personel</span><strong id="active-count">${state.employees.length - passive}</strong></div><div><span>Pasif personel</span><strong id="passive-count">${passive}</strong></div></div>
      <div class="save-bar" id="save-bar"><p id="pending-count" role="status"></p><div class="actions"><button id="discard-attendance" type="button">Değişiklikleri geri al</button><button class="primary" id="save-attendance" type="button">Değişiklikleri kaydet</button></div></div>
      <div class="toolbar"><label>Ay<select id="month" aria-label="Ay">${months.map((label, index) => `<option value="${index + 1}" ${month === index + 1 ? "selected" : ""}>${label}</option>`).join("")}</select></label><label>Yıl<input type="number" id="year" value="${year}" min="1000" max="9999" step="1"></label><div class="actions"><button id="export-xlsx" ${people.length ? "" : "disabled"}>Excel indir (.xlsx)</button><button id="print-month" ${people.length ? "" : "disabled"}>Yazdır / PDF</button></div></div>
      ${people.length ? `<div class="bulk-bar"><label>Gün<select id="bulk-day" ${days.length ? "" : "disabled"}>${days.map((day) => `<option value="${day}" ${day === bulkDay ? "selected" : ""}>${String(day).padStart(2, "0")} ${weekday(day)}</option>`).join("") || "<option>Gelmedi</option>"}</select></label><button type="button" id="bulk-worked" ${days.length ? "" : "disabled"}>Tüm aktifleri Çalıştı (T) işaretle</button><p class="hint">Seçili günde kaydı boş olan aktif personeli T yapar; girilmiş kayıtlar değişmez. Kaydetmeden önce izinli veya çalışmayanları düzeltin.</p></div>` : ""}
      ${legend()}<p class="hint">Günlük durumu seçmek veya değiştirmek için güne tıklayın; açılan listeden durumu seçin. “Kaydı temizle” günü boşaltır. Değişiklikler siz “Değişiklikleri kaydet” düğmesine basana kadar kaydedilmez; değişen hücreler işaretlenir. Henüz gelmeyen günlere kayıt girilemez. Çıkış verilen personelin çıkış tarihinden sonraki günleri, o ayın sonuna kadar otomatik olarak X (Çalışmadı) gösterilir ve değiştirilemez; personel sonraki aylarda listelenmez. Tam gün = 1, yarım gün = 0,5 fiilî gün. Tatil ve izinler otomatik atanmaz.</p>
      ${people.length ? `<div class="table-wrap" tabindex="0" role="region" aria-label="Yatay kaydırılabilir aylık puantaj tablosu">${tableHtml(people)}</div>` : '<div class="empty"><h2>Bu ay için personel bulunamadı.</h2><p>Personel ekleyin veya işe giriş ve çıkış tarihlerine uygun bir ay seçin.</p></div>'}
      <p class="hint">Tabloyu yatay kaydırabilirsiniz; personel adları sabit kalır. PDF için yazdırma penceresinde “PDF olarak kaydet” seçeneğini kullanın. A4 yatay düzen hazırlanır.</p>`;
    updateSaveBar();
    $("#save-attendance").addEventListener("click", saveAttendance);
    $("#discard-attendance").addEventListener("click", () => { pending = {}; renderAttendance(); notice("Kaydedilmemiş puantaj değişiklikleri geri alındı."); });
    $("#month").addEventListener("change", (event) => {
      const value = Number(event.target.value);
      event.target.value = String(month);
      guard(() => { month = value; renderAttendance(); });
    });
    $("#year").addEventListener("change", (event) => {
      const value = Number(event.target.value);
      event.target.value = String(year);
      if (Number.isInteger(value) && value >= 1000 && value <= 9999) guard(() => { year = value; renderAttendance(); });
      else error("1000 ile 9999 arasında geçerli bir yıl girin.");
    });
    $("#view").querySelectorAll(".cell-btn").forEach((button) => button.addEventListener("click", () => openMenu(button)));
    $("#bulk-day")?.addEventListener("change", (event) => { bulkDay = Number(event.target.value); });
    $("#bulk-worked")?.addEventListener("click", () => bulkWorked(people));
    const unsaved = () => { if (!pendingCount()) return false; error("Kaydedilmemiş puantaj değişiklikleri var. Önce kaydedin veya geri alın."); return true; };
    $("#export-xlsx").addEventListener("click", () => { if (!unsaved()) exportExcel(people); });
    $("#print-month").addEventListener("click", () => {
      if (unsaved()) return;
      $("#print-area").innerHTML = `${printBrand()}<h1>Aylık puantaj</h1>${tableHtml(people, true)}${legend(true)}<p>Fiilî gün = Tam gün + Yarım gün × 0,5. Boş hücreler kayıt girilmediğini, — çalışma dönemi dışını gösterir. Çıkış sonrası günler otomatik X (Çalışmadı) olarak yazılır.</p>${Brand.documentFooter()}`;
      window.print();
    });
  }
  function exportExcel(people) {
    const days = C.daysInMonth(year, month);
    const headers = ["Adı Soyadı", ...Array.from({ length: days }, (_, index) => {
      const date = new Date(Date.UTC(year, month - 1, index + 1));
      return `${index + 1}\n${["Pz", "Pt", "Sa", "Ça", "Pe", "Cu", "Ct"][date.getUTCDay()]}`;
    }), ...C.codes, "Fiilî\ngün"];
    const rows = [];
    for (const person of people) {
      const records = C.effective(person, state.attendance[person.id] || {}, year, month), total = C.totals(records, year, month);
      rows.push([fullName(person), ...Array.from({ length: days }, (_, index) => {
        const date = C.dateKey(year, month, index + 1);
        return records[date] || "";
      }), ...C.codes.map((code) => total[code]), total.worked]);
    }
    const legendText = `${C.codes.map((code) => `${code}: ${C.statuses[code]}`).join("  ·  ")}  |  Fiilî gün = T + Y × 0,5. Boş hücre: kayıt yok.`;
    download(globalThis.MkPuantajExcel.create({ company: state.business.name, period: `${months[month - 1]} ${year}`, headers, rows, dayCount: days, legend: legendText }), `MK-Puantaj-${year}-${String(month).padStart(2, "0")}.xlsx`);
  }
  function printBrand() { return `${state.business.logo ? `<img class="logo" src="${esc(state.business.logo)}" alt="İşletme logosu">` : ""}<p><strong>${esc(state.business.name || "MK Puantaj")}</strong></p>`; }
  function printPerson(id) {
    const person = state.employees.find((entry) => entry.id === id);
    $("#print-area").innerHTML = `${printBrand()}<h1>Personel kartı</h1><dl>${[["Adı soyadı", fullName(person)], ["Görevi", person.role || "—"], ["Durumu", hasLeft(person) ? "Ayrılmış" : "Aktif"], ["Aylık maaşı (TL)", person.salary ? Number(person.salary).toLocaleString("tr-TR") : "—"], ["İşe başlangıç", displayDate(person.startDate)], ["İşten ayrılış", displayDate(person.endDate)], ["Notlar", person.notes || "—"]].map(([label, value]) => `<dt>${label}</dt><dd>${esc(value)}</dd>`).join("")}</dl><p>Maaş bilgisi yalnızca bilgi amaçlıdır.</p>${Brand.documentFooter()}`;
    window.print();
  }
  function renderSettings() {
    $("#view").innerHTML = `<div class="view-heading"><div><h1>Ayarlar</h1><p>İşletmeniz ve verileriniz.</p></div></div><div class="settings-grid">
      <form id="business-form" class="panel"><h2>İşletme bilgileri</h2><label>İşletme adı<input name="name" maxlength="160" value="${esc(state.business.name)}"></label>${state.business.logo ? `<img class="logo" src="${esc(state.business.logo)}" alt="İşletme logosu"><button id="remove-logo" type="button">Logoyu kaldır</button>` : ""}<label>İşletme logosu<input id="logo-file" type="file" accept="image/png,image/jpeg,image/webp"></label><p class="hint">PNG, JPG veya WebP, en fazla 500 KB. Logo yalnızca bu cihazda saklanır.</p><button class="primary" type="submit">İşletme bilgilerini kaydet</button></form>
      <div class="panel"><h2>Yedekleme ve geri yükleme</h2><p>Personel, puantaj ve işletme bilgilerinizi tek JSON dosyasında saklayın.</p><button id="backup">JSON yedeği indir</button>${damagedRaw !== null ? '<button id="raw-backup">Okunamayan ham veriyi indir</button>' : ""}<label>JSON yedeğinden geri yükle<input id="restore" type="file" accept=".json,application/json"></label><p class="hint">Geri yükleme mevcut verilerin yerini alır ve onayınızı ister. Önce mevcut kayıtlarınızın yedeğini indirin.</p></div>
      <div class="panel"><h2>Verileriniz bu cihazda</h2><p>Personel bilgileri hiçbir sunucuya gönderilmez. Tarayıcı verileri temizlenirse, gizli oturum kapatılırsa veya cihaz değiştirilirse kayıtlara erişiminizi kaybedebilirsiniz. Düzenli yedek alın.</p><p class="hint">Web ve indirilen HTML ayrı depolama alanları kullanır. Verileri JSON yedeğiyle taşıyın. Dosyayı taşımak veya yeniden adlandırmak depolama erişimini değiştirebilir. Masaüstünde güncel Chrome, Edge veya Firefox kullanın. Android ve iOS’ta yerel HTML açma ve kayıt desteği değişir; mobilde web sürümünü tercih edin.</p></div>
      <div class="panel"><h2>Verileri sıfırla</h2><p>Bu tarayıcıdaki tüm MK Puantaj personel, puantaj ve işletme bilgilerini siler.</p><button class="danger" id="reset">Tüm verileri sıfırla</button></div></div>`;
    $("#backup").addEventListener("click", () => {
      if (damagedRaw !== null || unreadable) { error("Kayıtlar okunamadığı için normal yedek oluşturulmadı. Varsa ham veriyi indirme seçeneğini kullanın."); return; }
      download(new Blob([JSON.stringify(state, null, 2)], { type: "application/json" }), `MK-Puantaj-Yedek-${today()}.json`);
    });
    $("#raw-backup")?.addEventListener("click", () => download(new Blob([damagedRaw], { type: "application/json" }), "MK-Puantaj-Ham-Veri.json"));
    $("#restore").addEventListener("change", async (event) => {
      const file = event.target.files[0]; if (!file) return;
      try {
        if (file.size > 10000000) throw new Error("Yedek dosyası en fazla 10 MB olabilir.");
        const restored = C.validate(JSON.parse(await file.text()));
        ask(`${restored.employees.length} personel içeren yedek, mevcut tüm personel, puantaj ve işletme bilgilerinin yerini alacak. Devam edilsin mi?`, () => { if (commit(restored, true)) render(); }, "Yedeği geri yükle");
      } catch (err) { error(`Yedek yüklenemedi. Mevcut kayıtlar korunuyor. ${err instanceof SyntaxError ? "Geçerli bir JSON dosyası seçin." : err.message}`); }
      finally { event.target.value = ""; }
    });
    $("#reset").addEventListener("click", () => ask("Tüm personel, puantaj ve işletme bilgileri bu tarayıcıdan silinecek. Bu işlem geri alınamaz; önce JSON yedeğinizi indirin. Silmeyi onaylıyor musunuz?", () => { if (commit(C.empty(), true)) { filter = "active"; render(); notice("Tüm MK Puantaj verileri sıfırlandı."); } }, "Evet, tüm verileri sil"));
    $("#remove-logo")?.addEventListener("click", () => { const next = clone(); next.business.logo = ""; if (commit(next)) renderSettings(); });
    $("#business-form").addEventListener("submit", async (event) => {
      event.preventDefault();
      const button = event.currentTarget.querySelector("button[type=submit]");
      const name = event.currentTarget.elements.namedItem("name").value.trim(), file = $("#logo-file").files[0];
      button.disabled = true;
      try {
        let logo = state.business.logo;
        if (file) {
          if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 500000) throw new Error("Logo PNG, JPG veya WebP olmalı ve 500 KB’ı aşmamalı.");
          logo = await new Promise((resolve, reject) => {
            const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.onerror = () => reject(new Error("Logo okunamadı.")); reader.readAsDataURL(file);
          });
          await new Promise((resolve, reject) => { const img = new Image(); img.onload = resolve; img.onerror = () => reject(new Error("Logo geçerli bir görsel değil.")); img.src = logo; });
        }
        const next = clone(); next.business = { name, logo };
        if (commit(next)) renderSettings();
      } catch (err) { error(err.message); }
      finally { button.disabled = false; }
    });
  }
  render();
})();
