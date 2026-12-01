(function () {
  "use strict";
  const K = globalThis.MkFreeAppKit, C = globalThis.MkStokCore, Brand = globalThis.MkFreeAppBrand;
  const { $, esc } = K;
  // The version shown here must match content/free-resources.ts (catalogue).
  const VERSION = "1.0.0";
  $("#app-brand").innerHTML = Brand.applicationHeader("MK Stok Takip", `Stok ve depo takibi · Ücretsiz · v${VERSION}`);
  $("#app-contact").outerHTML = Brand.contact();
  $("#app-brand-footer").innerHTML = Brand.applicationFooter();
  $(".workspace-watermark").innerHTML = Brand.watermark();
  K.wireDialogs();
  const data = K.store({ key: "mk-stok-takip:v1", empty: C.empty, validate: C.validate });
  let section = "products", filter = "all", query = "", moveProduct = "", moveMonth = "", lastProduct = "";
  const MOVE_LIMIT = 500;
  K.wireSections((next) => { section = next; render(); });
  function go(next) {
    section = next;
    document.querySelectorAll("[data-section]").forEach((tab) => {
      if (tab.dataset.section === next) tab.setAttribute("aria-current", "page"); else tab.removeAttribute("aria-current");
    });
    render();
  }
  function render() {
    if (section === "products") renderProducts();
    else if (section === "movements") renderMovements();
    else K.renderSettings({
      get state() { return data.state; }, get damagedRaw() { return data.damagedRaw; }, get usable() { return data.usable; },
      validate: C.validate, commit: data.commit, clone: data.clone, empty: C.empty, rerender: render,
      appName: "MK Stok Takip", backupName: "MK-Stok-Takip-Yedek", rawName: "MK-Stok-Takip-Ham-Veri.json",
      countText: (restored) => `${restored.products.length} ürün ve ${restored.movements.length} hareket`,
    });
  }
  const number = (value) => (value === null || value === undefined ? "" : String(value).replace(".", ","));
  const unit = (p) => (p.unit ? ` ${esc(p.unit)}` : "");
  const sortedSummary = () => C.summary(data.state).sort((a, b) => C.sortByCode(a.product, b.product));

  /* ---------- Stok listesi ---------- */
  function renderProducts() {
    const rows = sortedSummary();
    const critical = rows.filter((row) => row.critical).length;
    const value = rows.reduce((sum, row) => sum + (row.value || 0), 0);
    const q = query.trim().toLocaleLowerCase("tr-TR");
    const visible = rows.filter((row) => (filter === "all" || row.critical) && (!q || `${row.product.code} ${row.product.name}`.toLocaleLowerCase("tr-TR").includes(q)));
    const table = `<div class="table-wrap" tabindex="0" role="region" aria-label="Stok listesi tablosu, yatay kaydırılabilir">${productTable(visible, true)}</div>`;
    $("#view").innerHTML = `<div class="view-heading"><div><h1>Stok Listesi</h1><p>Ürünleriniz, mevcut stok ve kritik seviyeler.</p></div><button class="primary" id="add-product" type="button">+ Ürün ekle</button></div>
      <div class="summary"><div><span>Ürün</span><strong id="product-count">${rows.length}</strong></div><div><span>Kritik stok</span><strong id="critical-count">${critical}</strong></div><div><span>Toplam stok değeri</span><strong id="stock-value">${K.money(value)}</strong></div></div>
      <div class="toolbar"><label class="search">Ara<input id="search" type="search" value="${esc(query)}" placeholder="Stok kodu ya da ürün adı"></label>
        <div class="filters" role="group" aria-label="Stok durumu">${[["all", "Tümü"], ["critical", "Kritik olanlar"]].map(([id, label]) => `<button type="button" data-filter="${id}" aria-pressed="${filter === id}">${label}</button>`).join("")}</div>
        <div class="actions"><button id="export-xlsx" type="button" ${rows.length ? "" : "disabled"}>Excel indir (.xlsx)</button><button id="print" type="button" ${rows.length ? "" : "disabled"}>Yazdır / PDF</button></div></div>
      ${rows.length ? (visible.length ? table : '<div class="empty"><h2>Bu aramaya uyan ürün yok.</h2><p>Aramayı temizleyin ya da “Tümü” filtresini seçin.</p></div>') : '<div class="empty"><h2>Ürünlerinizi ekleyerek başlayın.</h2><p>Stok kodu, ürün adı, birim ve açılış stoğunu girin. Giriş ve çıkışları Hareketler bölümünden kaydedin; mevcut stok kendiliğinden hesaplanır.</p></div>'}
      <p class="hint">Mevcut stok = açılış stoğu + girişler − çıkışlar. Kritik stok girilen ürünlerde mevcut stok bu seviyeye inince ürün “Kritik” olur. Hareketi olan bir ürünü silmeden önce hareketlerini silin.</p>`;
    $("#add-product").addEventListener("click", () => editProduct());
    $("#search").addEventListener("input", (event) => { query = event.target.value; renderProducts(); const s = $("#search"); s.focus(); s.setSelectionRange(s.value.length, s.value.length); });
    $("#view").querySelectorAll("[data-filter]").forEach((button) => button.addEventListener("click", () => { filter = button.dataset.filter; renderProducts(); }));
    $("#view").querySelectorAll("[data-edit]").forEach((button) => button.addEventListener("click", () => editProduct(button.dataset.edit)));
    $("#view").querySelectorAll("[data-delete]").forEach((button) => button.addEventListener("click", () => deleteProduct(button.dataset.delete)));
    $("#view").querySelectorAll("[data-move]").forEach((button) => button.addEventListener("click", () => { lastProduct = button.dataset.move; go("movements"); }));
    $("#export-xlsx").addEventListener("click", exportExcel);
    $("#print").addEventListener("click", () => printTable("Stok listesi", productTable(visible, false)));
  }
  function productTable(rows, actions) {
    return `<table class="data-table"><caption class="visually-hidden">Stok listesi</caption><thead><tr><th scope="col">Stok kodu</th><th scope="col">Ürün / malzeme</th><th scope="col">Birim</th><th scope="col" class="num">Açılış</th><th scope="col" class="num">Giriş</th><th scope="col" class="num">Çıkış</th><th scope="col" class="num">Mevcut stok</th><th scope="col" class="num">Kritik stok</th><th scope="col">Durum</th><th scope="col" class="num">Birim fiyat</th><th scope="col" class="num">Stok değeri</th>${actions ? '<th scope="col">İşlemler</th>' : ""}</tr></thead><tbody>${rows.map((row) => {
      const p = row.product, status = p.critical === null ? "—" : row.critical ? '<span class="badge critical">Kritik</span>' : '<span class="badge">Yeterli</span>';
      return `<tr class="${row.critical ? "is-critical" : ""}" data-product="${p.id}"><td>${esc(p.code)}</td><th scope="row">${esc(p.name)}</th><td>${esc(p.unit || "—")}</td><td class="num">${K.amount(p.opening)}</td><td class="num">${K.amount(row.in)}</td><td class="num">${K.amount(row.out)}</td><td class="num current ${row.current < 0 ? "negative" : ""}">${K.amount(row.current)}</td><td class="num">${p.critical === null ? "—" : K.amount(p.critical)}</td><td>${status}</td><td class="num">${p.price === null ? "—" : K.money(p.price)}</td><td class="num">${row.value === null ? "—" : K.money(row.value)}</td>${actions ? `<td><div class="row-actions"><button type="button" data-move="${p.id}" aria-label="${esc(p.name)} için hareket ekle">+ Hareket</button><button type="button" data-edit="${p.id}" aria-label="${esc(p.name)} düzenle">Düzenle</button><button type="button" class="link-danger" data-delete="${p.id}" aria-label="${esc(p.name)} sil">Sil</button></div></td>` : ""}</tr>`;
    }).join("")}</tbody></table>`;
  }
  function editProduct(id) {
    const form = $("#product-form"); form.reset();
    const p = data.state.products.find((entry) => entry.id === id);
    $("#product-title").textContent = p ? "Ürünü düzenle" : "Ürün ekle";
    $("#product-error").hidden = true;
    if (p) for (const key of ["id", "code", "name", "unit"]) form.elements.namedItem(key).value = p[key];
    if (p) for (const key of ["opening", "critical", "price"]) form.elements.namedItem(key).value = number(p[key]);
    $("#product-dialog").showModal();
    form.elements.namedItem("code").focus();
  }
  $("#product-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.currentTarget, field = (name) => form.elements.namedItem(name).value.trim();
    const fail = (message) => { $("#product-error").textContent = message; $("#product-error").hidden = false; };
    const parse = (name, label, fallback) => {
      if (!field(name)) return fallback;
      const value = K.parseNumber(field(name));
      if (value === null || value < 0) throw new Error(`${label} sıfır ya da pozitif bir sayı olmalıdır.`);
      return value;
    };
    try {
      const id = field("id") || K.uid();
      const product = { id, code: field("code"), name: field("name"), unit: field("unit"), opening: parse("opening", "Açılış stoğu", 0), critical: parse("critical", "Kritik stok", null), price: parse("price", "Birim fiyat", null) };
      const clash = data.state.products.find((entry) => entry.id !== id && C.codeKey(entry.code) === C.codeKey(product.code));
      if (clash) throw new Error(`“${product.code}” stok kodu “${clash.name}” ürününde kullanılıyor. Farklı bir kod girin.`);
      const next = data.clone(), index = next.products.findIndex((entry) => entry.id === id);
      if (index < 0) next.products.push(product); else next.products[index] = product;
      if (data.commit(next)) { $("#product-dialog").close(); K.notice(`“${product.name}” kaydedildi.`); render(); }
      else fail($("#error").textContent);
    } catch (err) { fail(err.message); }
  });
  function deleteProduct(id) {
    const p = data.state.products.find((entry) => entry.id === id);
    const count = data.state.movements.filter((m) => m.productId === id).length;
    if (count) { K.error(`“${p.name}” ürününün ${count} stok hareketi var. Ürünü silmeden önce Hareketler bölümünden bu hareketleri silin; kayıtlar silinmedi.`); return; }
    K.ask(`“${p.code} — ${p.name}” ürünü silinecek. Devam edilsin mi?`, () => {
      const next = data.clone(); next.products = next.products.filter((entry) => entry.id !== id);
      if (data.commit(next)) { K.notice(`“${p.name}” silindi.`); render(); }
    }, "Ürünü sil");
  }

  /* ---------- Hareketler ---------- */
  function renderMovements() {
    const products = [...data.state.products].sort(C.sortByCode);
    if (!products.length) {
      $("#view").innerHTML = `<div class="view-heading"><div><h1>Stok Hareketleri</h1><p>Giriş ve çıkışlarınızı kaydedin.</p></div></div><div class="empty"><h2>Önce ürün ekleyin.</h2><p>Hareket kaydetmek için Stok Listesi’nde en az bir ürün olmalıdır.</p><button class="primary" id="go-products" type="button">Stok Listesi’ne git</button></div>`;
      $("#go-products").addEventListener("click", () => go("products"));
      return;
    }
    const byId = new Map(products.map((p) => [p.id, p]));
    const stock = new Map(C.summary(data.state).map((row) => [row.product.id, row]));
    if (!byId.has(lastProduct)) lastProduct = products[0].id;
    const indexed = data.state.movements.map((m, index) => ({ m, index }))
      .filter(({ m }) => (!moveProduct || m.productId === moveProduct) && (!moveMonth || m.date.startsWith(moveMonth)))
      .sort((a, b) => (a.m.date === b.m.date ? b.index - a.index : a.m.date < b.m.date ? 1 : -1));
    const shown = indexed.slice(0, MOVE_LIMIT).map(({ m }) => m);
    const options = (selected, blank) => `${blank ? `<option value="">${blank}</option>` : ""}${products.map((p) => `<option value="${p.id}" ${p.id === selected ? "selected" : ""}>${esc(p.code)} — ${esc(p.name)}</option>`).join("")}`;
    $("#view").innerHTML = `<div class="view-heading"><div><h1>Stok Hareketleri</h1><p>Giriş ve çıkışları kaydedin; mevcut stok kendiliğinden güncellenir.</p></div></div>
      <form id="move-form" class="panel move-form" novalidate><h2>Yeni hareket</h2><div class="form-grid move-grid">
        <label>Tarih<input type="date" name="date" required value="${K.today()}" max="${K.today()}"></label>
        <label class="wide">Ürün<select name="productId" required>${options(lastProduct)}</select></label>
        <fieldset class="segmented"><legend>Hareket</legend><div class="options"><label><input type="radio" name="type" value="in" checked>Giriş</label><label><input type="radio" name="type" value="out">Çıkış</label></div></fieldset>
        <label>Miktar<input name="quantity" required inputmode="decimal" autocomplete="off"></label>
        <label>Belge / fiş no<input name="document" maxlength="60" autocomplete="off"></label>
        <label class="wide">Açıklama<input name="note" maxlength="300" autocomplete="off"></label>
      </div><p class="hint" id="move-stock" aria-live="polite"></p><p id="move-error" class="form-error" role="alert" hidden></p><div class="actions"><button class="primary" type="submit">Hareketi kaydet</button></div></form>
      <div class="toolbar"><label>Ürün<select id="move-filter">${options(moveProduct, "Tüm ürünler")}</select></label><label>Ay<input id="move-month" type="month" value="${moveMonth}"></label>
        <div class="actions"><button id="export-xlsx" type="button">Excel indir (.xlsx)</button><button id="print" type="button" ${shown.length ? "" : "disabled"}>Yazdır / PDF</button></div></div>
      <p class="hint" id="move-count">${indexed.length} hareket${indexed.length > MOVE_LIMIT ? `; son ${MOVE_LIMIT} tanesi gösteriliyor, daha eskileri için ürün ya da ay seçin` : ""}.</p>
      ${shown.length ? `<div class="table-wrap" tabindex="0" role="region" aria-label="Stok hareketleri tablosu, yatay kaydırılabilir">${movementTable(shown, byId, true)}</div>` : '<div class="empty"><h2>Bu seçime uyan hareket yok.</h2><p>Yukarıdaki formla ilk girişinizi ya da çıkışınızı kaydedin.</p></div>'}`;
    const form = $("#move-form");
    const showStock = () => {
      const row = stock.get(form.elements.namedItem("productId").value), p = row.product;
      $("#move-stock").textContent = `Mevcut stok: ${K.amount(row.current)}${p.unit ? ` ${p.unit}` : ""}${p.critical === null ? "" : ` · Kritik stok: ${K.amount(p.critical)}`}${row.critical ? " · Kritik seviyede" : ""}`;
    };
    showStock();
    form.elements.namedItem("productId").addEventListener("change", () => { lastProduct = form.elements.namedItem("productId").value; showStock(); });
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const fail = (message) => { $("#move-error").textContent = message; $("#move-error").hidden = false; };
      const field = (name) => form.elements.namedItem(name).value.trim();
      const date = field("date"), quantity = K.parseNumber(field("quantity")), type = form.elements.namedItem("type").value, productId = field("productId");
      if (!K.dateValid(date)) return fail("Geçerli bir tarih seçin.");
      if (date > K.today()) return fail("İleri tarihli hareket girilemez.");
      if (quantity === null || quantity <= 0) return fail("Miktar sıfırdan büyük bir sayı olmalıdır (ondalık için virgül kullanabilirsiniz).");
      const movement = { id: K.uid(), date, productId, type, quantity, document: field("document"), note: field("note") };
      const row = stock.get(productId), p = byId.get(productId);
      const save = () => {
        const next = data.clone(); next.movements.push(movement);
        if (!data.commit(next)) return fail($("#error").textContent);
        lastProduct = productId;
        render();
        K.notice(`${type === "in" ? "Giriş" : "Çıkış"} kaydedildi: ${K.amount(quantity)}${p.unit ? ` ${p.unit}` : ""} — ${p.name}.`);
        $("#move-form").elements.namedItem("quantity").focus();
      };
      if (type === "out" && quantity > row.current) K.ask(`Bu çıkışla “${p.name}” stoğu eksiye düşecek (mevcut ${K.amount(row.current)}, çıkış ${K.amount(quantity)}). Yine de kaydedilsin mi?`, save, "Yine de kaydet");
      else save();
    });
    $("#move-filter").addEventListener("change", (event) => { moveProduct = event.target.value; renderMovements(); });
    $("#move-month").addEventListener("change", (event) => { moveMonth = event.target.value; renderMovements(); });
    $("#view").querySelectorAll("[data-delete-move]").forEach((button) => button.addEventListener("click", () => {
      const m = data.state.movements.find((entry) => entry.id === button.dataset.deleteMove), p = byId.get(m.productId);
      K.ask(`${K.displayDate(m.date)} tarihli ${m.type === "in" ? "giriş" : "çıkış"} (${K.amount(m.quantity)} — ${p.name}) silinecek. Mevcut stok buna göre yeniden hesaplanır. Devam edilsin mi?`, () => {
        const next = data.clone(); next.movements = next.movements.filter((entry) => entry.id !== m.id);
        if (data.commit(next)) { K.notice("Hareket silindi."); renderMovements(); }
      }, "Hareketi sil");
    }));
    $("#export-xlsx").addEventListener("click", exportExcel);
    $("#print").addEventListener("click", () => printTable("Stok hareketleri", movementTable(indexed.map(({ m }) => m), byId, false)));
  }
  function movementTable(list, byId, actions) {
    return `<table class="data-table"><caption class="visually-hidden">Stok hareketleri</caption><thead><tr><th scope="col">Tarih</th><th scope="col">Stok kodu</th><th scope="col">Ürün / malzeme</th><th scope="col">Hareket</th><th scope="col" class="num">Miktar</th><th scope="col">Belge / fiş no</th><th scope="col">Açıklama</th>${actions ? '<th scope="col">İşlem</th>' : ""}</tr></thead><tbody>${list.map((m) => {
      const p = byId.get(m.productId);
      return `<tr><td>${K.displayDate(m.date)}</td><td>${esc(p.code)}</td><th scope="row">${esc(p.name)}</th><td><span class="badge ${m.type}">${m.type === "in" ? "Giriş" : "Çıkış"}</span></td><td class="num">${m.type === "in" ? "+" : "−"}${K.amount(m.quantity)}${unit(p)}</td><td>${esc(m.document || "—")}</td><td class="note">${esc(m.note || "—")}</td>${actions ? `<td><button type="button" class="link-danger" data-delete-move="${m.id}" aria-label="${K.displayDate(m.date)} ${esc(p.name)} hareketini sil">Sil</button></td>` : ""}</tr>`;
    }).join("")}</tbody></table>`;
  }

  /* ---------- Çıktılar ---------- */
  function exportExcel() {
    if (!data.usable) { K.error("Kayıtlar okunamadığı için Excel oluşturulmadı."); return; }
    K.download(globalThis.MkStokExcel.create(data.state), `MK-Stok-Takip-${K.today()}.xlsx`);
  }
  function printTable(title, table) {
    const business = data.state.business.name.trim();
    $("#print-area").innerHTML = `<p><strong>${esc(business || "MK Stok Takip")}</strong> · ${K.displayDate(K.today())}</p><h1>${esc(title)}</h1>${table}${Brand.documentFooter()}`;
    window.print();
  }
  render();
})();
