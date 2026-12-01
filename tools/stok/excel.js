/* MK Stok Takip Excel export: the user's products and movements in the shared MK layout, with live formulas
 * (totals, current stock, critical status, value, product name lookup) and spare rows to keep using it in Excel. */
(function (root) {
  "use strict";
  const { S, build, intro, headerRow, serialDate } = root.MkFreeAppWorkbook;
  const C = root.MkStokCore;
  const SPARE_PRODUCTS = 50, SPARE_MOVES = 200;

  /** `spare` adds empty, formula-ready rows (the blank catalogue template uses more). */
  function sheets(state, spare = {}) {
    const spareProducts = spare.products ?? SPARE_PRODUCTS, spareMoves = spare.moves ?? SPARE_MOVES;
    const business = state.business.name.trim();
    const products = [...state.products].sort(C.sortByCode);
    const byId = new Map(products.map((p) => [p.id, p]));
    const movements = [...state.movements].sort(C.sortMovements);
    const first = 5, last = first + products.length + spareProducts - 1, totalRow = last + 1;
    const moveLast = first + movements.length + spareMoves - 1;
    const moves = (col) => `'Stok Hareketleri'!$${col}$${first}:$${col}$${moveLast}`;
    const title = (name) => (business ? `${name} · ${business}` : name);

    const top = intro(title("STOK TAKİP"), "Ürünler bu sayfada, giriş ve çıkışlar “Stok Hareketleri” sayfasındadır. Gri sütunlar otomatik hesaplanır; mevcut stok kritik seviyeye inince Durum “KRİTİK” olur. Boş satırlara yeni kayıt ekleyerek Excel’de devam edebilirsiniz.", 11);
    const list = {
      name: "Stok Listesi", selected: true, freezeRow: 4, printTitles: "4:4", link: "A3",
      widths: [12, 30, 9, 12, 12, 12, 12, 12, 11, 14, 16],
      rows: [...top.rows, headerRow(4, ["Stok Kodu", "Ürün / Malzeme Adı", "Birim", "Açılış Stoğu", "Toplam Giriş", "Toplam Çıkış", "Mevcut Stok", "Kritik Stok", "Durum", "Birim Fiyat", "Stok Değeri"])],
      merges: [...top.merges, `A${totalRow}:J${totalRow}`],
      conditional: [{ sqref: `I${first}:I${last}`, operator: "equal", formula: '"KRİTİK"', dxf: 0 }],
    };
    for (let r = first; r <= last; r++) {
      const p = products[r - first], has = `$A${r}=""`;
      list.rows.push({ r, cells: [
        { c: 0, s: S.text, v: p?.code }, { c: 1, s: S.text, v: p?.name }, { c: 2, s: S.textCenter, v: p?.unit }, { c: 3, s: S.number, v: p?.opening },
        { c: 4, s: S.calcNumber, f: `IF(${has},"",SUMIFS(${moves("E")},${moves("C")},$A${r},${moves("D")},"Giriş"))` },
        { c: 5, s: S.calcNumber, f: `IF(${has},"",SUMIFS(${moves("E")},${moves("C")},$A${r},${moves("D")},"Çıkış"))` },
        { c: 6, s: S.calcNumber, f: `IF(${has},"",N(D${r})+E${r}-F${r})` },
        { c: 7, s: S.number, v: p?.critical ?? undefined },
        { c: 8, s: S.calcText, f: `IF(OR(${has},H${r}=""),"",IF(G${r}<=H${r},"KRİTİK","Yeterli"))` },
        { c: 9, s: S.money, v: p?.price ?? undefined },
        { c: 10, s: S.calcMoney, f: `IF(OR(${has},J${r}=""),"",G${r}*J${r})` },
      ] });
    }
    list.rows.push({ r: totalRow, ht: 22, cells: [{ c: 0, s: S.totalLabel, v: "Toplam stok değeri" }, ...Array.from({ length: 9 }, (_, i) => ({ c: i + 1, s: S.totalLabel })), { c: 10, s: S.totalMoney, f: `SUM(K${first}:K${last})` }] });

    const moveTop = intro(title("STOK HAREKETLERİ"), "Her giriş ve çıkış bir satırdadır. Yeni hareket eklerken stok kodunu listeden seçin, Hareket sütununda Giriş ya da Çıkış seçip miktarı girin; ürün adı otomatik gelir.", 7);
    const movement = {
      name: "Stok Hareketleri", freezeRow: 4, printTitles: "4:4", link: "A3",
      widths: [12, 16, 12, 10, 11, 32, 30],
      rows: [...moveTop.rows, headerRow(4, ["Tarih", "Belge / Fiş No", "Stok Kodu", "Hareket", "Miktar", "Açıklama", "Ürün / Malzeme Adı"])],
      merges: moveTop.merges,
      validations: [
        { sqref: `D${first}:D${moveLast}`, list: ["Giriş", "Çıkış"], prompt: ["Hareket", "Giriş ya da Çıkış seçin."], error: ["Geçersiz hareket", "Lütfen listeden Giriş ya da Çıkış seçin."] },
        { sqref: `C${first}:C${moveLast}`, range: `'Stok Listesi'!$A$${first}:$A$${last}`, error: ["Stok kodu bulunamadı", "Bu kod Stok Listesi'nde yok. Önce ürünü Stok Listesi'ne ekleyin."] },
      ],
    };
    for (let r = first; r <= moveLast; r++) {
      const m = movements[r - first];
      movement.rows.push({ r, cells: [
        { c: 0, s: S.date, v: m ? serialDate(m.date) : undefined }, { c: 1, s: S.text, v: m?.document }, { c: 2, s: S.text, v: m ? byId.get(m.productId).code : undefined },
        { c: 3, s: S.textCenter, v: m ? (m.type === "in" ? "Giriş" : "Çıkış") : undefined }, { c: 4, s: S.number, v: m?.quantity }, { c: 5, s: S.text, v: m?.note },
        { c: 6, s: S.calcTextLeft, f: `IF($C${r}="","",IFERROR(INDEX('Stok Listesi'!$B$${first}:$B$${last},MATCH($C${r},'Stok Listesi'!$A$${first}:$A$${last},0)),"Kod bulunamadı"))` },
      ] });
    }
    return [list, movement];
  }

  /** Returns the .xlsx Blob; `deflate` is only passed by Node builds/tests. */
  function create(state, deflate, spare) { return build(sheets(state, spare), deflate); }
  root.MkStokExcel = { create, sheets };
})(globalThis);
