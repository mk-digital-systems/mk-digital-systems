/* MK Gelir Gider: data model, validation, running balance and monthly / category summaries. Dependency-free. */
(function (root) {
  "use strict";
  const { dateValid } = root.MkFreeAppKit || { dateValid: (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) };
  const METHODS = ["Nakit", "Kredi kartı", "Banka kartı", "Havale/EFT", "Çek/Senet"];
  const CATEGORIES = { income: ["Satış", "Hizmet", "Diğer gelir"], expense: ["Kira", "Maaş", "Fatura", "Malzeme", "Ulaşım", "Vergi", "Diğer gider"] };
  const MONTHS = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
  const empty = () => ({ schemaVersion: 1, business: { name: "" }, entries: [] });
  const isObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
  const text = (value, max, required = false) => typeof value === "string" && value.length <= max && (!required || value.trim().length > 0);
  const idValid = (id) => text(id, 80, true) && /^[a-zA-Z0-9-]+$/.test(id) && !["constructor", "prototype", "__proto__"].includes(id);
  const cents = (n) => Math.round(n * 100) / 100;

  function validate(data) {
    const fail = (message) => { throw new Error(message); };
    if (!isObject(data) || data.schemaVersion !== 1 || !isObject(data.business) || !Array.isArray(data.entries)) fail("Yedek dosyasının yapısı veya sürümü geçersiz.");
    if (!text(data.business.name, 160)) fail("İşletme bilgileri geçersiz.");
    if (data.entries.length > 100000) fail("En fazla 100.000 kayıt saklanabilir.");
    const clean = empty(), ids = new Set();
    clean.business = { name: data.business.name };
    for (const e of data.entries) {
      if (!isObject(e) || !idValid(e.id) || ids.has(e.id)) fail("Kayıt kimliği geçersiz veya tekrarlanmış.");
      if (!dateValid(e.date)) fail("Kaydın tarihi geçersiz.");
      if (e.type !== "income" && e.type !== "expense") fail("Kaydın türü Gelir ya da Gider olmalıdır.");
      if (typeof e.amount !== "number" || !Number.isFinite(e.amount) || e.amount <= 0 || e.amount > 1e13) fail("Kaydın tutarı sıfırdan büyük olmalıdır.");
      if (!text(e.description, 200, true) || !text(e.category, 60) || !text(e.method, 40) || !text(e.note, 300)) fail("Kaydın açıklaması, kategorisi, ödeme şekli veya notu geçersiz.");
      ids.add(e.id);
      clean.entries.push({ id: e.id, date: e.date, type: e.type, amount: cents(e.amount), description: e.description.trim(), category: e.category.trim(), method: e.method.trim(), note: e.note.trim() });
    }
    return clean;
  }

  /** Entries in date order (same-day entries keep their entry order) with the balance after each one. */
  function ledger(state) {
    let balance = 0;
    return state.entries.map((entry, index) => ({ entry, index }))
      .sort((a, b) => (a.entry.date === b.entry.date ? a.index - b.index : a.entry.date < b.entry.date ? -1 : 1))
      .map(({ entry, index }) => { balance = cents(balance + (entry.type === "income" ? entry.amount : -entry.amount)); return { entry, index, balance }; });
  }
  function totals(entries) {
    const income = cents(entries.filter((e) => e.type === "income").reduce((s, e) => s + e.amount, 0));
    const expense = cents(entries.filter((e) => e.type === "expense").reduce((s, e) => s + e.amount, 0));
    return { income, expense, net: cents(income - expense), count: entries.length };
  }
  function monthly(state, year) {
    return MONTHS.map((name, index) => {
      const prefix = `${year}-${String(index + 1).padStart(2, "0")}-`;
      return { name, ...totals(state.entries.filter((e) => e.date.startsWith(prefix))) };
    });
  }
  function byCategory(state, year) {
    const map = new Map();
    for (const e of state.entries.filter((entry) => entry.date.startsWith(`${year}-`))) {
      const key = `${e.type}|${e.category || "Kategorisiz"}`, row = map.get(key) || { type: e.type, category: e.category || "Kategorisiz", amount: 0, count: 0 };
      row.amount = cents(row.amount + e.amount); row.count++; map.set(key, row);
    }
    return [...map.values()].sort((a, b) => (a.type === b.type ? b.amount - a.amount : a.type === "income" ? -1 : 1));
  }
  function years(state, current) {
    return [...new Set([current, ...state.entries.map((e) => Number(e.date.slice(0, 4)))])].sort((a, b) => b - a);
  }

  root.MkGelirGiderCore = { empty, validate, ledger, totals, monthly, byCategory, years, METHODS, CATEGORIES, MONTHS };
})(globalThis);
