/* MK Stok Takip: data model, validation and stock calculations. Dependency-free; included in the HTML build. */
(function (root) {
  "use strict";
  const { dateValid } = root.MkFreeAppKit || { dateValid: (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) };
  const empty = () => ({ schemaVersion: 1, business: { name: "" }, products: [], movements: [] });
  const isObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
  const text = (value, max, required = false) => typeof value === "string" && value.length <= max && (!required || value.trim().length > 0);
  const number = (value, allowNull = false) => (allowNull && value === null) || (typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= 1e12);
  const idValid = (id) => text(id, 80, true) && /^[a-zA-Z0-9-]+$/.test(id) && !["constructor", "prototype", "__proto__"].includes(id);
  const codeKey = (code) => code.trim().toLocaleUpperCase("tr-TR");

  function validate(data) {
    const fail = (message) => { throw new Error(message); };
    if (!isObject(data) || data.schemaVersion !== 1 || !isObject(data.business) || !Array.isArray(data.products) || !Array.isArray(data.movements)) fail("Yedek dosyasının yapısı veya sürümü geçersiz.");
    if (!text(data.business.name, 160)) fail("İşletme bilgileri geçersiz.");
    if (data.products.length > 2000) fail("En fazla 2000 ürün kaydedilebilir.");
    if (data.movements.length > 50000) fail("En fazla 50.000 stok hareketi kaydedilebilir.");
    const clean = empty(), ids = new Set(), codes = new Set();
    clean.business = { name: data.business.name };
    for (const p of data.products) {
      if (!isObject(p) || !idValid(p.id) || ids.has(p.id)) fail("Ürün kimliği geçersiz veya tekrarlanmış.");
      if (!text(p.code, 40, true) || !text(p.name, 160, true) || !text(p.unit, 20)) fail("Ürün kodu, adı veya birimi geçersiz.");
      if (codes.has(codeKey(p.code))) fail(`“${p.code}” stok kodu birden fazla üründe kullanılmış. Stok kodları benzersiz olmalıdır.`);
      if (!number(p.opening) || !number(p.critical, true) || !number(p.price, true)) fail(`“${p.code}” ürününün açılış stoğu, kritik stoğu veya birim fiyatı geçersiz.`);
      ids.add(p.id); codes.add(codeKey(p.code));
      clean.products.push({ id: p.id, code: p.code.trim(), name: p.name.trim(), unit: p.unit.trim(), opening: p.opening, critical: p.critical, price: p.price });
    }
    const moveIds = new Set();
    for (const m of data.movements) {
      if (!isObject(m) || !idValid(m.id) || moveIds.has(m.id)) fail("Stok hareketi kimliği geçersiz veya tekrarlanmış.");
      if (!dateValid(m.date)) fail("Stok hareketinin tarihi geçersiz.");
      if (!ids.has(m.productId)) fail("Stok hareketinin ürünü bulunamadı.");
      if (m.type !== "in" && m.type !== "out") fail("Stok hareketinin türü Giriş ya da Çıkış olmalıdır.");
      if (!number(m.quantity) || m.quantity <= 0) fail("Stok hareketinin miktarı sıfırdan büyük olmalıdır.");
      if (!text(m.document, 60) || !text(m.note, 300)) fail("Stok hareketinin belge numarası veya açıklaması geçersiz.");
      moveIds.add(m.id);
      clean.movements.push({ id: m.id, date: m.date, productId: m.productId, type: m.type, quantity: m.quantity, document: m.document.trim(), note: m.note.trim() });
    }
    return clean;
  }

  /** Per-product totals: in, out, current = opening + in − out, value, critical flag. */
  function summary(state) {
    const totals = new Map(state.products.map((p) => [p.id, { in: 0, out: 0 }]));
    for (const m of state.movements) totals.get(m.productId)[m.type] += m.quantity;
    const round = (n) => Math.round(n * 1e6) / 1e6;
    return state.products.map((p) => {
      const t = totals.get(p.id), current = round(p.opening + t.in - t.out);
      return { product: p, in: round(t.in), out: round(t.out), current, value: p.price === null ? null : round(current * p.price), critical: p.critical !== null && current <= p.critical };
    });
  }
  const sortByCode = (a, b) => a.code.localeCompare(b.code, "tr-TR", { numeric: true });
  const sortMovements = (a, b) => (a.date === b.date ? 0 : a.date < b.date ? -1 : 1);

  root.MkStokCore = { empty, validate, summary, codeKey, sortByCode, sortMovements };
})(globalThis);
