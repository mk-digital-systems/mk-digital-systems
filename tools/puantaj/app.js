(function () {
  "use strict";
  const C = globalThis.MkPuantajCore;
  const STORAGE_KEY = "mk-puantaj:v1";
  const $ = (selector) => document.querySelector(selector);
  const Brand = globalThis.MkFreeAppBrand;
  $("#app-brand").innerHTML = Brand.applicationHeader("MK Puantaj", "Personel & puantaj takibi");
  $("#app-brand-footer").innerHTML = Brand.applicationFooter();
  $(".workspace-watermark").innerHTML = Brand.watermark();
  const esc = (value) => String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
  const now = new Date();
  let state = C.empty(), storedRaw = null, damagedRaw = null, unreadable = false;
  let section = "employees", filter = "active", year = now.getFullYear(), month = now.getMonth() + 1;
  let confirmation = null;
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
    section = button.dataset.section;
    document.querySelectorAll("[data-section]").forEach((tab) => {
      if (tab === button) tab.setAttribute("aria-current", "page"); else tab.removeAttribute("aria-current");
    });
    render();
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
  function legend() { return `<div class="legend">${C.codes.map((code) => `<span class="status-${code}"><b>${code}</b> ${C.statuses[code]}</span>`).join("")}</div>`; }
  function tableHtml(people, printing = false) {
    const days = C.daysInMonth(year, month);
    const header = Array.from({ length: days }, (_, index) => {
      const day = index + 1, weekday = new Date(Date.UTC(year, month - 1, day)).toLocaleDateString("tr-TR", { weekday: "short", timeZone: "UTC" });
      return `<th scope="col">${day}<small>${weekday}</small></th>`;
    }).join("");
    return `<table><caption>${months[month - 1]} ${year} · Aylık puantaj</caption><thead><tr><th class="person-name" scope="col">Personel</th>${header}${C.codes.map((code) => `<th scope="col" title="${C.statuses[code]}">${code}</th>`).join("")}<th scope="col">Fiilî<small>gün</small></th></tr></thead><tbody>${people.map((person) => {
      const records = state.attendance[person.id] || {}, totals = C.totals(records, year, month);
      return `<tr><th scope="row" class="person-name">${esc(fullName(person))}</th>${Array.from({ length: days }, (_, index) => {
        const date = C.dateKey(year, month, index + 1), code = records[date] || "";
        if (!C.eligible(person, date)) return '<td class="unavailable" title="Çalışma dönemi dışında">—</td>';
        if (printing) return `<td>${esc(code)}</td>`;
        return `<td><select class="${code ? `status-${code}` : ""}" data-person="${person.id}" data-date="${date}" aria-label="${esc(fullName(person))}, ${displayDate(date)}"><option value="">—</option>${C.codes.map((status) => `<option value="${status}" ${status === code ? "selected" : ""}>${status}</option>`).join("")}</select></td>`;
      }).join("")}${C.codes.map((code) => `<td class="total" data-total="${code}">${totals[code]}</td>`).join("")}<td class="total" data-total="worked">${totals.worked.toLocaleString("tr-TR")}</td></tr>`;
    }).join("")}</tbody></table>`;
  }
  function renderAttendance() {
    const people = C.monthEmployees(state, year, month);
    const worked = people.reduce((sum, person) => sum + C.totals(state.attendance[person.id], year, month).worked, 0);
    const entries = people.reduce((sum, person) => sum + C.codes.reduce((count, code) => count + C.totals(state.attendance[person.id], year, month)[code], 0), 0);
    $("#view").innerHTML = `<div class="view-heading"><div><h1>Puantaj</h1><p>Her günün kaydı sizin kontrolünüzde.</p></div></div>
      <div class="toolbar"><label>Ay<select id="month" aria-label="Ay">${months.map((label, index) => `<option value="${index + 1}" ${month === index + 1 ? "selected" : ""}>${label}</option>`).join("")}</select></label><label>Yıl<input type="number" id="year" value="${year}" min="1000" max="9999" step="1"></label><div class="actions"><button id="export-xlsx" ${people.length ? "" : "disabled"}>Excel indir (.xlsx)</button><button id="print-month" ${people.length ? "" : "disabled"}>Yazdır / PDF</button></div></div>
      <div class="summary"><div><span>Bu ayki personel</span><strong>${people.length}</strong></div><div><span>Girilen günlük kayıt</span><strong id="entry-count">${entries}</strong></div><div><span>Fiilî çalışma günü</span><strong id="worked-count">${worked.toLocaleString("tr-TR")}</strong></div></div>
      ${legend()}<p class="hint">Günlük durumu seçmek, değiştirmek veya temizlemek için hücreyi açın. Boş seçim kaydı temizler. Tam gün = 1, yarım gün = 0,5 fiilî gün. Tatil ve izinler otomatik atanmaz.</p>
      ${people.length ? `<div class="table-wrap" tabindex="0" role="region" aria-label="Yatay kaydırılabilir aylık puantaj tablosu">${tableHtml(people)}</div>` : '<div class="empty"><h2>Bu ay için personel bulunamadı.</h2><p>Personel ekleyin veya işe giriş ve çıkış tarihlerine uygun bir ay seçin.</p></div>'}
      <p class="hint">Tabloyu yatay kaydırabilirsiniz; personel adları sabit kalır. PDF için yazdırma penceresinde “PDF olarak kaydet” seçeneğini kullanın. A4 yatay düzen hazırlanır.</p>`;
    $("#month").addEventListener("change", (event) => { month = Number(event.target.value); renderAttendance(); });
    $("#year").addEventListener("change", (event) => {
      const value = Number(event.target.value);
      if (Number.isInteger(value) && value >= 1000 && value <= 9999) { year = value; renderAttendance(); }
      else { event.target.value = String(year); error("1000 ile 9999 arasında geçerli bir yıl girin."); }
    });
    $("#view").querySelectorAll("select[data-person]").forEach((select) => select.addEventListener("change", () => {
      const next = clone(), id = select.dataset.person, date = select.dataset.date;
      next.attendance[id] ||= {};
      if (select.value) next.attendance[id][date] = select.value; else delete next.attendance[id][date];
      if (!commit(next)) { select.value = state.attendance[id]?.[date] || ""; return; }
      select.className = select.value ? `status-${select.value}` : "";
      const totals = C.totals(state.attendance[id], year, month), row = select.closest("tr");
      for (const key of [...C.codes, "worked"]) row.querySelector(`[data-total="${key}"]`).textContent = totals[key].toLocaleString("tr-TR");
      $("#entry-count").textContent = String(people.reduce((sum, person) => sum + C.codes.reduce((n, code) => n + C.totals(state.attendance[person.id], year, month)[code], 0), 0));
      $("#worked-count").textContent = people.reduce((sum, person) => sum + C.totals(state.attendance[person.id], year, month).worked, 0).toLocaleString("tr-TR");
    }));
    $("#export-xlsx").addEventListener("click", () => exportExcel(people));
    $("#print-month").addEventListener("click", () => {
      $("#print-area").innerHTML = `${printBrand()}<h1>Aylık puantaj</h1>${tableHtml(people, true)}${legend()}<p>Fiilî gün = Tam gün + Yarım gün × 0,5. Boş hücreler kayıt girilmediğini, — çalışma dönemi dışını gösterir.</p>${Brand.documentFooter()}`;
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
      const records = state.attendance[person.id] || {}, total = C.totals(records, year, month);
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
