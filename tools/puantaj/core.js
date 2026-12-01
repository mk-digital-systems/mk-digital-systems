/* Shared, dependency-free domain logic. Included verbatim in the downloadable HTML. */
(function (root) {
  "use strict";
  const statuses = { T: "Tam gün", Y: "Yarım gün", X: "Çalışmadı", HT: "Hafta tatili", "İ": "İzinli", R: "Raporlu", D: "Devamsız", RT: "Resmî tatil" };
  const codes = Object.keys(statuses);
  const empty = () => ({ schemaVersion: 1, business: { name: "", logo: "" }, employees: [], attendance: {} });
  const isObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
  function dateValid(value) {
    if (typeof value !== "string" || !/^[1-9]\d{3}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(value + "T12:00:00Z");
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }
  const dateKey = (year, month, day) => `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  const daysInMonth = (year, month) => new Date(Date.UTC(year, month, 0)).getUTCDate();
  const eligible = (person, date) => date >= person.startDate && (!person.endDate || date <= person.endDate);
  function text(value, max, required = false) {
    return typeof value === "string" && value.length <= max && (!required || value.trim().length > 0);
  }
  function validate(data) {
    const fail = (message) => { throw new Error(message); };
    if (!isObject(data) || data.schemaVersion !== 1 || !isObject(data.business) || !Array.isArray(data.employees) || !isObject(data.attendance)) fail("Yedek dosyasının yapısı veya sürümü geçersiz.");
    if (!text(data.business.name, 160) || !text(data.business.logo, 750000) || (data.business.logo && !/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/.test(data.business.logo))) fail("İşletme bilgileri veya logosu geçersiz.");
    if (data.employees.length > 1000) fail("Bir yedekte en fazla 1000 personel olabilir.");
    const normalized = empty();
    normalized.business = { name: data.business.name, logo: data.business.logo };
    const ids = new Set();
    for (const person of data.employees) {
      if (!isObject(person) || !text(person.id, 80, true) || !/^[a-zA-Z0-9-]+$/.test(person.id) || ["constructor", "prototype", "__proto__"].includes(person.id) || ids.has(person.id)) fail("Personel kimliği geçersiz veya tekrarlanmış.");
      if (!text(person.firstName, 80, true) || !text(person.lastName, 80, true) || !text(person.role, 120) || !text(person.notes, 3000) || !text(person.salary, 20) || (person.salary !== "" && (!/^\d+(\.\d{1,2})?$/.test(person.salary) || Number(person.salary) > 1000000000))) fail("Personel bilgileri geçersiz.");
      if (!dateValid(person.startDate) || (person.endDate !== "" && (!dateValid(person.endDate) || person.endDate < person.startDate))) fail("İşe giriş veya çıkış tarihi geçersiz.");
      ids.add(person.id);
      normalized.employees.push(Object.fromEntries(["id", "firstName", "lastName", "role", "salary", "startDate", "endDate", "notes"].map((key) => [key, person[key]])));
    }
    for (const [id, records] of Object.entries(data.attendance)) {
      const person = normalized.employees.find((entry) => entry.id === id);
      if (!person || !isObject(records)) fail("Puantaj kaydının personeli bulunamadı.");
      normalized.attendance[id] = {};
      for (const [date, code] of Object.entries(records)) {
        if (!dateValid(date) || !codes.includes(code)) fail("Puantaj tarihi veya durum kodu geçersiz.");
        if (!eligible(person, date)) fail("İşe giriş/çıkış tarihinin dışında kayıt var. Önce ilgili puantajı kontrol edip temizleyin; geçmiş kayıtlar silinmedi.");
        normalized.attendance[id][date] = code;
      }
    }
    return normalized;
  }
  function totals(records = {}, year, month) {
    const result = Object.fromEntries(codes.map((code) => [code, 0]));
    const prefix = dateKey(year, month, 1).slice(0, 7);
    for (const [date, code] of Object.entries(records)) if (date.startsWith(prefix + "-") && codes.includes(code)) result[code]++;
    result.worked = result.T + result.Y * 0.5;
    return result;
  }
  function monthEmployees(data, year, month) {
    const first = dateKey(year, month, 1), last = dateKey(year, month, daysInMonth(year, month));
    return data.employees.filter((person) => person.startDate <= last && (!person.endDate || person.endDate >= first));
  }
  /** True for days after the exit date up to the end of the exit month; they are shown as "X" and locked. */
  function afterExit(person, date) {
    return !!person.endDate && date > person.endDate && date.slice(0, 7) === person.endDate.slice(0, 7);
  }
  /** Stored records plus the derived "X" (did not work) days after an exit within the exit month. Never stored. */
  function effective(person, records = {}, year, month) {
    const result = { ...records };
    for (let day = 1; day <= daysInMonth(year, month); day++) {
      const date = dateKey(year, month, day);
      if (afterExit(person, date)) result[date] = "X";
    }
    return result;
  }
  root.MkPuantajCore = { statuses, codes, empty, validate, dateValid, dateKey, daysInMonth, eligible, totals, monthEmployees, afterExit, effective };
})(globalThis);
