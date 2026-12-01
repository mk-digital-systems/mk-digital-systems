/* Shared runtime for the MK free table apps (MK Stok Takip, MK Gelir Gider): local storage with the same
 * safety rules as MK Puantaj (validate before writing, never overwrite damaged or concurrently changed data)
 * and small UI helpers. No network access. */
(function (root) {
  "use strict";
  const $ = (selector) => document.querySelector(selector);
  const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
  const pad = (n) => String(n).padStart(2, "0");
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
  const displayDate = (date) => (date ? date.split("-").reverse().join(".") : "—");
  const money = (value) => Number(value || 0).toLocaleString("tr-TR", { style: "currency", currency: "TRY" });
  const amount = (value) => Number(value || 0).toLocaleString("tr-TR", { maximumFractionDigits: 3 });
  const uid = () => globalThis.crypto?.randomUUID?.() || `id-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  function dateValid(value) {
    if (typeof value !== "string" || !/^[1-9]\d{3}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(`${value}T12:00:00Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }
  /** Parses "12", "12,5", "1.234,56" or "12.5" into a finite number, or null. */
  function parseNumber(value) {
    let text = String(value ?? "").trim().replace(/\s/g, "");
    if (!text) return null;
    if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(text) || /^-?\d+,\d+$/.test(text)) text = text.replace(/\./g, "").replace(",", ".");
    return /^-?\d+(\.\d+)?$/.test(text) ? Number(text) : null;
  }
  function error(message) { $("#error").textContent = message; $("#error").hidden = false; }
  function notice(message) { $("#save-status").textContent = message; }
  function download(blob, filename) {
    const url = URL.createObjectURL(blob), link = document.createElement("a");
    link.href = url; link.download = filename; document.body.append(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
  let confirmation = null;
  function ask(message, action, label = "Onayla") {
    confirmation = action;
    $("#confirm-message").textContent = message;
    $("#confirm-submit").textContent = label;
    $("#confirm-dialog").showModal();
    $("#confirm-dialog [data-close]").focus();
  }
  function wireDialogs() {
    document.querySelectorAll("[data-close]").forEach((button) => button.addEventListener("click", () => button.closest("dialog").close()));
    $("#confirm-form").addEventListener("submit", (event) => {
      event.preventDefault();
      const action = confirmation; confirmation = null;
      $("#confirm-dialog").close();
      if (action) action();
    });
    $("#confirm-dialog").addEventListener("close", () => { confirmation = null; });
  }

  /** Validated localStorage document. `validate` throws a Turkish message for invalid data. */
  function store({ key, empty, validate }) {
    let state = empty(), storedRaw = null, damagedRaw = null, unreadable = false;
    try {
      storedRaw = localStorage.getItem(key);
      if (storedRaw !== null) {
        try { state = validate(JSON.parse(storedRaw)); }
        catch { damagedRaw = storedRaw; error("Kayıtlı veriler okunamadı. Eski verilerin üzerine yazılmadı. Ayarlar’dan mevcut ham veriyi indirin, ardından geçerli bir yedek yükleyin veya açık onayla sıfırlayın."); }
      }
    } catch {
      unreadable = true;
      error("Tarayıcı depolamasına erişilemiyor. Tarayıcı izinlerini kontrol edin. Kaydedilemeyen değişiklikler uygulanmayacaktır.");
    }
    window.addEventListener("storage", (event) => {
      if (event.key === key || event.key === null) error("Veriler başka bir sekmede değişti. Güncel kayıtlarla çalışmak için sayfayı yenileyin.");
    });
    return {
      get state() { return state; },
      get damagedRaw() { return damagedRaw; },
      get usable() { return damagedRaw === null && !unreadable; },
      clone: () => JSON.parse(JSON.stringify(state)),
      /** Validates and writes `candidate`; returns true only when it was stored. */
      commit(candidate, recovery = false) {
        try {
          if ((damagedRaw !== null || unreadable) && !recovery) throw new Error("Veri depolaması hazır değil. Ayarlar’daki uyarıyı inceleyin; değişiklik kaydedilmedi.");
          const clean = validate(candidate);
          if (localStorage.getItem(key) !== storedRaw) throw new Error("Veriler başka bir sekmede değişti. Bu sayfayı yenileyip yeniden deneyin; üzerine yazılmadı.");
          const serialized = JSON.stringify(clean);
          localStorage.setItem(key, serialized);
          state = clean; storedRaw = serialized; damagedRaw = null; unreadable = false;
          $("#error").hidden = true;
          notice("Değişiklikler bu tarayıcıya kaydedildi.");
          return true;
        } catch (err) {
          error(err.name === "QuotaExceededError" || err.name === "SecurityError"
            ? "Kayıt başarısız: tarayıcı depolaması dolu veya erişim engellendi. Değişiklik uygulanmadı. Mevcut verilerinizi JSON olarak yedekleyin."
            : (err.message || "Veriler kaydedilemedi; değişiklik uygulanmadı."));
          notice("Son değişiklik kaydedilemedi.");
          return false;
        }
      },
    };
  }

  /** Settings section shared by the apps: business name, JSON backup/restore, raw backup and reset. */
  /** `data` exposes state/damagedRaw/usable/validate/commit/clone/empty/rerender plus appName, backupName, rawName, countText. */
  function renderSettings(data) {
    const { appName, backupName, rawName, countText } = data;
    $("#view").innerHTML = `<div class="view-heading"><div><h1>Ayarlar</h1><p>İşletmeniz ve verileriniz.</p></div></div><div class="settings-grid">
      <form id="business-form" class="panel"><h2>İşletme bilgileri</h2><label>İşletme adı<input name="name" maxlength="160" value="${esc(data.state.business.name)}"></label><p class="hint">İşletme adı Excel ve PDF çıktılarının başlığında görünür.</p><button class="primary" type="submit">İşletme bilgilerini kaydet</button></form>
      <div class="panel"><h2>Yedekleme ve geri yükleme</h2><p>Bütün ${esc(appName)} kayıtlarınızı tek JSON dosyasında saklayın.</p><button id="backup" type="button">JSON yedeği indir</button>${data.damagedRaw !== null ? '<button id="raw-backup" type="button">Okunamayan ham veriyi indir</button>' : ""}<label>JSON yedeğinden geri yükle<input id="restore" type="file" accept=".json,application/json"></label><p class="hint">Geri yükleme mevcut verilerin yerini alır ve onayınızı ister. Önce mevcut kayıtlarınızın yedeğini indirin.</p></div>
      <div class="panel"><h2>Verileriniz bu cihazda</h2><p>Kayıtlar hiçbir sunucuya gönderilmez. Tarayıcı verileri temizlenirse, gizli oturum kapatılırsa veya cihaz değiştirilirse kayıtlara erişiminizi kaybedebilirsiniz. Düzenli yedek alın.</p><p class="hint">Web ve indirilen HTML ayrı depolama alanları kullanır; verileri JSON yedeğiyle taşıyın. Masaüstünde güncel Chrome, Edge veya Firefox kullanın.</p></div>
      <div class="panel"><h2>Verileri sıfırla</h2><p>Bu tarayıcıdaki tüm ${esc(appName)} kayıtlarını siler.</p><button class="danger" id="reset" type="button">Tüm verileri sıfırla</button></div></div>`;
    $("#backup").addEventListener("click", () => {
      if (!data.usable) { error("Kayıtlar okunamadığı için normal yedek oluşturulmadı. Varsa ham veriyi indirme seçeneğini kullanın."); return; }
      download(new Blob([JSON.stringify(data.state, null, 2)], { type: "application/json" }), `${backupName}-${today()}.json`);
    });
    $("#raw-backup")?.addEventListener("click", () => download(new Blob([data.damagedRaw], { type: "application/json" }), rawName));
    $("#restore").addEventListener("change", async (event) => {
      const file = event.target.files[0]; if (!file) return;
      try {
        if (file.size > 10000000) throw new Error("Yedek dosyası en fazla 10 MB olabilir.");
        const restored = data.validate(JSON.parse(await file.text()));
        ask(`${countText(restored)} içeren yedek, mevcut tüm kayıtların yerini alacak. Devam edilsin mi?`, () => { if (data.commit(restored, true)) data.rerender(); }, "Yedeği geri yükle");
      } catch (err) { error(`Yedek yüklenemedi. Mevcut kayıtlar korunuyor. ${err instanceof SyntaxError ? "Geçerli bir JSON dosyası seçin." : err.message}`); }
      finally { event.target.value = ""; }
    });
    $("#reset").addEventListener("click", () => ask("Tüm kayıtlar bu tarayıcıdan silinecek. Bu işlem geri alınamaz; önce JSON yedeğinizi indirin. Silmeyi onaylıyor musunuz?", () => { if (data.commit(data.empty(), true)) { data.rerender(); notice("Tüm veriler sıfırlandı."); } }, "Evet, tüm verileri sil"));
    $("#business-form").addEventListener("submit", (event) => {
      event.preventDefault();
      const next = data.clone(); next.business = { name: event.currentTarget.elements.namedItem("name").value.trim() };
      if (data.commit(next)) data.rerender();
    });
  }

  /** Section navigation; `guard(action)` may postpone switching (e.g. unsaved edits). */
  function wireSections(onChange) {
    document.querySelectorAll("[data-section]").forEach((button) => button.addEventListener("click", () => {
      if (button.getAttribute("aria-current") === "page") return;
      document.querySelectorAll("[data-section]").forEach((tab) => {
        if (tab === button) tab.setAttribute("aria-current", "page"); else tab.removeAttribute("aria-current");
      });
      onChange(button.dataset.section);
    }));
  }

  root.MkFreeAppKit = { $, esc, today, displayDate, money, amount, uid, dateValid, parseNumber, error, notice, download, ask, wireDialogs, store, renderSettings, wireSections };
})(globalThis);
