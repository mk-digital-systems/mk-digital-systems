(function () {
  "use strict";
  const K = globalThis.MkFreeAppKit, C = globalThis.MkGelirGiderCore, Brand = globalThis.MkFreeAppBrand;
  const { $, esc } = K;
  // The version shown here must match content/free-resources.ts (catalogue).
  const VERSION = "1.0.0";
  $("#app-brand").innerHTML = Brand.applicationHeader("MK Gelir Gider", `Gelir ve gider takibi · Ücretsiz · v${VERSION}`);
  $("#app-contact").outerHTML = Brand.contact();
  $("#app-brand-footer").innerHTML = Brand.applicationFooter();
  $(".workspace-watermark").innerHTML = Brand.watermark();
  $("#entry-form").elements.namedItem("method").insertAdjacentHTML("beforeend", C.METHODS.map((m) => `<option>${esc(m)}</option>`).join(""));
  K.wireDialogs();
  const data = K.store({ key: "mk-gelir-gider:v1", empty: C.empty, validate: C.validate });
  const thisYear = () => Number(K.today().slice(0, 4));
  let section = "entries", period = "", typeFilter = "all", query = "", year = thisYear();
  const LIMIT = 500;
  K.wireSections((next) => { section = next; render(); });
  function render() {
    if (section === "entries") renderEntries();
    else if (section === "summary") renderSummary();
    else K.renderSettings({
      get state() { return data.state; }, get damagedRaw() { return data.damagedRaw; }, get usable() { return data.usable; },
      validate: C.validate, commit: data.commit, clone: data.clone, empty: C.empty, rerender: render,
      appName: "MK Gelir Gider", backupName: "MK-Gelir-Gider-Yedek", rawName: "MK-Gelir-Gider-Ham-Veri.json",
      countText: (restored) => `${restored.entries.length} kayıt`,
    });
  }
  const netClass = (n) => (n < 0 ? "negative" : n > 0 ? "positive" : "");

  /* ---------- Kayıtlar ---------- */
  function renderEntries() {
    const q = query.trim().toLocaleLowerCase("tr-TR");
    const rows = C.ledger(data.state).filter(({ entry: e }) =>
      (!period || e.date.startsWith(`${period}-`)) && (typeFilter === "all" || e.type === typeFilter)
      && (!q || `${e.description} ${e.category} ${e.method} ${e.note}`.toLocaleLowerCase("tr-TR").includes(q)));
    const sum = C.totals(rows.map((row) => row.entry));
    const shown = rows.slice().reverse().slice(0, LIMIT);
    const total = data.state.entries.length;
    $("#view").innerHTML = `<div class="view-heading"><div><h1>Kayıtlar</h1><p>Gelir ve giderleriniz, kalan bakiyeyle birlikte.</p></div><div class="actions"><button class="primary" id="add-income" type="button">+ Gelir ekle</button><button class="primary" id="add-expense" type="button">+ Gider ekle</button></div></div>
      <div class="summary"><div><span>Toplam gelir</span><strong id="sum-income" class="positive">${K.money(sum.income)}</strong></div><div><span>Toplam gider</span><strong id="sum-expense" class="negative">${K.money(sum.expense)}</strong></div><div><span>Net</span><strong id="sum-net" class="${netClass(sum.net)}">${K.money(sum.net)}</strong></div><div><span>Kayıt</span><strong id="sum-count">${sum.count}</strong></div></div>
      <div class="toolbar"><label>Dönem (ay)<input id="period" type="month" value="${period}"></label><label class="search">Ara<input id="search" type="search" value="${esc(query)}" placeholder="Açıklama, kategori, not"></label>
        <div class="filters" role="group" aria-label="Kayıt türü">${[["all", "Tümü"], ["income", "Gelir"], ["expense", "Gider"]].map(([id, label]) => `<button type="button" data-filter="${id}" aria-pressed="${typeFilter === id}">${label}</button>`).join("")}</div>
        <div class="actions"><button id="export-xlsx" type="button" ${total ? "" : "disabled"}>Excel indir (.xlsx)</button><button id="print" type="button" ${rows.length ? "" : "disabled"}>Yazdır / PDF</button></div></div>
      <p class="hint">${period ? `${C.MONTHS[Number(period.slice(5)) - 1]} ${period.slice(0, 4)} dönemi gösteriliyor; tüm kayıtlar için dönemi temizleyin.` : "Tüm dönemler gösteriliyor."} Bakiye, ilk kayıttan o satıra kadar olan gelir − gider toplamıdır.${rows.length > LIMIT ? ` En yeni ${LIMIT} kayıt listeleniyor.` : ""}</p>
      ${total ? (rows.length ? `<div class="table-wrap" tabindex="0" role="region" aria-label="Gelir gider kayıtları tablosu, yatay kaydırılabilir">${entryTable(shown, true)}</div>` : '<div class="empty"><h2>Bu seçime uyan kayıt yok.</h2><p>Dönemi, aramayı ya da tür filtresini değiştirin.</p></div>') : '<div class="empty"><h2>İlk kaydınızı ekleyin.</h2><p>“+ Gelir ekle” ya da “+ Gider ekle” ile tarih, tutar ve açıklama girin. Bakiye ve aylık özet kendiliğinden hesaplanır.</p></div>'}`;
    $("#add-income").addEventListener("click", () => editEntry("income"));
    $("#add-expense").addEventListener("click", () => editEntry("expense"));
    $("#period").addEventListener("change", (event) => { period = event.target.value; if (period) year = Number(period.slice(0, 4)); renderEntries(); });
    $("#search").addEventListener("input", (event) => { query = event.target.value; renderEntries(); const s = $("#search"); s.focus(); s.setSelectionRange(s.value.length, s.value.length); });
    $("#view").querySelectorAll("[data-filter]").forEach((button) => button.addEventListener("click", () => { typeFilter = button.dataset.filter; renderEntries(); }));
    $("#view").querySelectorAll("[data-edit]").forEach((button) => button.addEventListener("click", () => editEntry(null, button.dataset.edit)));
    $("#view").querySelectorAll("[data-delete]").forEach((button) => button.addEventListener("click", () => deleteEntry(button.dataset.delete)));
    $("#export-xlsx").addEventListener("click", () => exportExcel(period ? Number(period.slice(0, 4)) : year));
    $("#print").addEventListener("click", () => printPage(period ? `Gelir gider kayıtları · ${C.MONTHS[Number(period.slice(5)) - 1]} ${period.slice(0, 4)}` : "Gelir gider kayıtları", `${summaryLine(sum)}${entryTable(rows.slice().reverse(), false)}`));
  }
  function summaryLine(sum) {
    return `<p>Toplam gelir: <strong>${K.money(sum.income)}</strong> · Toplam gider: <strong>${K.money(sum.expense)}</strong> · Net: <strong>${K.money(sum.net)}</strong> · ${sum.count} kayıt</p>`;
  }
  function entryTable(rows, actions) {
    return `<table class="data-table"><caption class="visually-hidden">Gelir gider kayıtları</caption><thead><tr><th scope="col">Tarih</th><th scope="col">Açıklama</th><th scope="col">Kategori</th><th scope="col" class="num">Gelir</th><th scope="col" class="num">Gider</th><th scope="col" class="num">Bakiye</th><th scope="col">Ödeme şekli</th><th scope="col">Not</th>${actions ? '<th scope="col">İşlemler</th>' : ""}</tr></thead><tbody>${rows.map(({ entry: e, balance }) =>
      `<tr data-entry="${e.id}"><td>${K.displayDate(e.date)}</td><th scope="row">${esc(e.description)}</th><td>${esc(e.category || "—")}</td><td class="num money-in">${e.type === "income" ? K.money(e.amount) : ""}</td><td class="num money-out">${e.type === "expense" ? K.money(e.amount) : ""}</td><td class="num ${balance < 0 ? "negative" : ""}">${K.money(balance)}</td><td>${esc(e.method || "—")}</td><td class="note">${esc(e.note || "—")}</td>${actions ? `<td><div class="row-actions"><button type="button" data-edit="${e.id}" aria-label="${esc(e.description)} düzenle">Düzenle</button><button type="button" class="link-danger" data-delete="${e.id}" aria-label="${esc(e.description)} sil">Sil</button></div></td>` : ""}</tr>`).join("")}</tbody></table>`;
  }
  function editEntry(type, id) {
    const form = $("#entry-form"); form.reset();
    const e = data.state.entries.find((entry) => entry.id === id);
    const kind = e ? e.type : type;
    $("#entry-title").textContent = e ? "Kaydı düzenle" : kind === "income" ? "Gelir ekle" : "Gider ekle";
    $("#entry-error").hidden = true;
    form.querySelector(`input[name="type"][value="${kind}"]`).checked = true;
    form.elements.namedItem("date").max = K.today();
    form.elements.namedItem("date").value = e ? e.date : K.today();
    if (e) {
      for (const key of ["id", "description", "category", "method", "note"]) form.elements.namedItem(key).value = e[key];
      form.elements.namedItem("amount").value = String(e.amount).replace(".", ",");
    }
    fillCategories(kind);
    $("#entry-dialog").showModal();
    form.elements.namedItem(e ? "description" : "amount").focus();
  }
  function fillCategories(kind) {
    const used = data.state.entries.filter((e) => e.type === kind && e.category).map((e) => e.category);
    $("#categories").innerHTML = [...new Set([...C.CATEGORIES[kind], ...used])].map((c) => `<option value="${esc(c)}">`).join("");
  }
  $("#entry-form").addEventListener("change", (event) => { if (event.target.name === "type") fillCategories(event.target.value); });
  $("#entry-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.currentTarget, field = (name) => form.elements.namedItem(name).value.trim();
    const fail = (message) => { $("#entry-error").textContent = message; $("#entry-error").hidden = false; };
    const amount = K.parseNumber(field("amount")), date = field("date"), type = form.elements.namedItem("type").value;
    if (type !== "income" && type !== "expense") return fail("Kaydın türünü seçin: Gelir ya da Gider.");
    if (!K.dateValid(date)) return fail("Geçerli bir tarih seçin.");
    if (date > K.today()) return fail("İleri tarihli kayıt girilemez.");
    if (amount === null || amount <= 0) return fail("Tutar sıfırdan büyük bir sayı olmalıdır (ondalık için virgül kullanın).");
    if (!field("description")) return fail("Açıklama girin.");
    const id = field("id") || K.uid();
    const entry = { id, date, type, amount, description: field("description"), category: field("category"), method: field("method"), note: field("note") };
    const next = data.clone(), index = next.entries.findIndex((e) => e.id === id);
    if (index < 0) next.entries.push(entry); else next.entries[index] = entry;
    if (!data.commit(next)) return fail($("#error").textContent);
    $("#entry-dialog").close();
    K.notice(`${type === "income" ? "Gelir" : "Gider"} kaydedildi: ${K.money(amount)} — ${entry.description}.`);
    render();
  });
  function deleteEntry(id) {
    const e = data.state.entries.find((entry) => entry.id === id);
    K.ask(`${K.displayDate(e.date)} tarihli “${e.description}” (${K.money(e.amount)}) kaydı silinecek. Bakiye ve özetler yeniden hesaplanır. Devam edilsin mi?`, () => {
      const next = data.clone(); next.entries = next.entries.filter((entry) => entry.id !== id);
      if (data.commit(next)) { K.notice("Kayıt silindi."); render(); }
    }, "Kaydı sil");
  }

  /* ---------- Aylık özet ---------- */
  function renderSummary() {
    const years = C.years(data.state, thisYear());
    if (!years.includes(year)) year = years[0];
    const months = C.monthly(data.state, year), sum = C.totals(data.state.entries.filter((e) => e.date.startsWith(`${year}-`)));
    const categories = C.byCategory(data.state, year);
    const monthTable = `<table class="data-table"><caption class="visually-hidden">${year} aylık özet</caption><thead><tr><th scope="col">Ay</th><th scope="col" class="num">Gelir</th><th scope="col" class="num">Gider</th><th scope="col" class="num">Net</th><th scope="col" class="num">İşlem sayısı</th></tr></thead><tbody>${months.map((m) => `<tr><th scope="row">${m.name}</th><td class="num money-in">${K.money(m.income)}</td><td class="num money-out">${K.money(m.expense)}</td><td class="num ${m.net < 0 ? "negative" : ""}">${K.money(m.net)}</td><td class="num">${m.count}</td></tr>`).join("")}</tbody><tfoot><tr><th scope="row">Yıl toplamı</th><td class="num">${K.money(sum.income)}</td><td class="num">${K.money(sum.expense)}</td><td class="num ${sum.net < 0 ? "negative" : ""}">${K.money(sum.net)}</td><td class="num">${sum.count}</td></tr></tfoot></table>`;
    const categoryTable = categories.length ? `<table class="data-table"><caption class="visually-hidden">${year} kategoriye göre</caption><thead><tr><th scope="col">Kategori</th><th scope="col">Tür</th><th scope="col" class="num">Tutar</th><th scope="col" class="num">İşlem sayısı</th></tr></thead><tbody>${categories.map((c) => `<tr><th scope="row">${esc(c.category)}</th><td><span class="badge ${c.type}">${c.type === "income" ? "Gelir" : "Gider"}</span></td><td class="num">${K.money(c.amount)}</td><td class="num">${c.count}</td></tr>`).join("")}</tbody></table>` : "";
    $("#view").innerHTML = `<div class="view-heading"><div><h1>Aylık Özet</h1><p>Seçtiğiniz yılın aylara ve kategorilere göre dağılımı.</p></div></div>
      <div class="toolbar"><label>Yıl<select id="year">${years.map((y) => `<option value="${y}" ${y === year ? "selected" : ""}>${y}</option>`).join("")}</select></label><div class="actions"><button id="export-xlsx" type="button" ${data.state.entries.length ? "" : "disabled"}>Excel indir (.xlsx)</button><button id="print" type="button">Yazdır / PDF</button></div></div>
      <div class="summary"><div><span>${year} gelir</span><strong class="positive">${K.money(sum.income)}</strong></div><div><span>${year} gider</span><strong class="negative">${K.money(sum.expense)}</strong></div><div><span>${year} net</span><strong id="year-net" class="${netClass(sum.net)}">${K.money(sum.net)}</strong></div></div>
      <h2>Aylara göre</h2><div class="table-wrap" tabindex="0" role="region" aria-label="${year} aylık özet tablosu">${monthTable}</div>
      <h2 class="section-title">Kategorilere göre</h2>${categoryTable ? `<div class="table-wrap" tabindex="0" role="region" aria-label="${year} kategori özeti tablosu">${categoryTable}</div>` : `<p class="hint">${year} yılında kayıt yok.</p>`}`;
    $("#year").addEventListener("change", (event) => { year = Number(event.target.value); renderSummary(); });
    $("#export-xlsx").addEventListener("click", () => exportExcel(year));
    $("#print").addEventListener("click", () => printPage(`${year} aylık özet`, `${summaryLine(sum)}${monthTable}${categoryTable ? `<h2>Kategorilere göre</h2>${categoryTable}` : ""}`));
  }

  /* ---------- Çıktılar ---------- */
  function exportExcel(summaryYear) {
    if (!data.usable) { K.error("Kayıtlar okunamadığı için Excel oluşturulmadı."); return; }
    K.download(globalThis.MkGelirGiderExcel.create(data.state, summaryYear), `MK-Gelir-Gider-${K.today()}.xlsx`);
  }
  function printPage(title, content) {
    const business = data.state.business.name.trim();
    $("#print-area").innerHTML = `<p><strong>${esc(business || "MK Gelir Gider")}</strong> · ${K.displayDate(K.today())}</p><h1>${esc(title)}</h1>${content}${Brand.documentFooter()}`;
    window.print();
  }
  render();
})();
