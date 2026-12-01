/* MK Gelir Gider Excel export: the user's records in the shared MK layout with live formulas (running balance,
 * totals, monthly summary for the chosen year) and spare rows to keep using it in Excel. */
(function (root) {
  "use strict";
  const { S, build, intro, headerRow, serialDate } = root.MkFreeAppWorkbook;
  const C = root.MkGelirGiderCore;
  const SPARE = 200;

  /** `year` null writes =YEAR(TODAY()) (blank template); `spare` adds empty, formula-ready rows. */
  function sheets(state, year, spare = SPARE) {
    const business = state.business.name.trim();
    const title = (name) => (business ? `${name} · ${business}` : name);
    const rows = C.ledger(state).map(({ entry }) => entry);
    const first = 8, last = first + rows.length + spare - 1;
    const top = intro(title("GELİR GİDER TABLOSU"), "Her işlem tarihiyle bir satırdadır; tutar Gelir ya da Gider sütunundadır. Bakiye, toplamlar ve “Aylık Özet” sayfası otomatik hesaplanır. Boş satırlara yeni kayıt ekleyerek Excel’de devam edebilirsiniz.", 8);
    const ledger = {
      name: "Gelir Gider", selected: true, freezeRow: 7, printTitles: "7:7", link: "A3",
      widths: [12, 34, 16, 15, 15, 16, 15, 24],
      rows: [
        ...top.rows,
        { r: 5, ht: 24, cells: [
          { c: 0, s: S.summaryLabel, v: "Toplam gelir" }, { c: 1, s: S.summaryMoney, f: `SUM(D${first}:D${last})` },
          { c: 2, s: S.summaryLabel, v: "Toplam gider" }, { c: 3, s: S.summaryMoney, f: `SUM(E${first}:E${last})` },
          { c: 4, s: S.summaryLabel, v: "Net" }, { c: 5, s: S.summaryMoney, f: "B5-D5" },
        ] },
        headerRow(7, ["Tarih", "Açıklama", "Kategori", "Gelir", "Gider", "Bakiye", "Ödeme Şekli", "Not"]),
      ],
      merges: top.merges,
      conditional: [{ sqref: `F5 F${first}:F${last}`, operator: "lessThan", formula: "0", dxf: 1 }],
      validations: [
        { sqref: `C${first}:C${last}`, list: [...C.CATEGORIES.income, ...C.CATEGORIES.expense] },
        { sqref: `G${first}:G${last}`, list: C.METHODS },
      ],
    };
    for (let r = first; r <= last; r++) {
      const e = rows[r - first];
      ledger.rows.push({ r, cells: [
        { c: 0, s: S.date, v: e ? serialDate(e.date) : undefined }, { c: 1, s: S.text, v: e?.description }, { c: 2, s: S.text, v: e?.category },
        { c: 3, s: S.money, v: e && e.type === "income" ? e.amount : undefined }, { c: 4, s: S.money, v: e && e.type === "expense" ? e.amount : undefined },
        { c: 5, s: S.calcMoney, f: `IF(AND(D${r}="",E${r}=""),"",SUM(D$${first}:D${r})-SUM(E$${first}:E${r}))` },
        { c: 6, s: S.text, v: e?.method }, { c: 7, s: S.text, v: e?.note },
      ] });
    }
    const g = (col) => `'Gelir Gider'!$${col}$${first}:$${col}$${last}`;
    const summaryTop = intro(title("AYLIK ÖZET"), "Yıl B4 hücresindedir (boş şablonda içinde bulunulan yıl); değiştirdiğinizde aylar “Gelir Gider” sayfasındaki tarihlere göre yeniden toplanır.", 5);
    const summary = {
      name: "Aylık Özet", freezeRow: 6, printTitles: "6:6", link: "A3",
      widths: [16, 18, 18, 18, 14],
      rows: [...summaryTop.rows, { r: 4, ht: 24, cells: [{ c: 0, s: S.summaryLabel, v: "Yıl" }, year === null ? { c: 1, s: S.summaryInput, f: "YEAR(TODAY())" } : { c: 1, s: S.summaryInput, v: year }] }, headerRow(6, ["Ay", "Gelir", "Gider", "Net", "İşlem Sayısı"])],
      merges: summaryTop.merges,
      conditional: [{ sqref: "D7:D19", operator: "lessThan", formula: "0", dxf: 1 }],
    };
    C.MONTHS.forEach((month, index) => {
      const r = 7 + index, m = index + 1;
      const range = `${g("A")},">="&DATE($B$4,${m},1),${g("A")},"<"&DATE($B$4,${m + 1},1)`;
      summary.rows.push({ r, ht: 20, cells: [
        { c: 0, s: S.text, v: month }, { c: 1, s: S.calcMoney, f: `SUMIFS(${g("D")},${range})` }, { c: 2, s: S.calcMoney, f: `SUMIFS(${g("E")},${range})` },
        { c: 3, s: S.calcMoney, f: `B${r}-C${r}` }, { c: 4, s: S.calcNumber, f: `COUNTIFS(${range})` },
      ] });
    });
    summary.rows.push({ r: 19, ht: 22, cells: [
      { c: 0, s: S.totalLabel, v: "Yıl toplamı" }, { c: 1, s: S.totalMoney, f: "SUM(B7:B18)" }, { c: 2, s: S.totalMoney, f: "SUM(C7:C18)" },
      { c: 3, s: S.totalMoney, f: "B19-C19" }, { c: 4, s: S.totalNumber, f: "SUM(E7:E18)" },
    ] });
    return [ledger, summary];
  }

  /** Returns the .xlsx Blob for all records, with the monthly summary set to `year`. */
  function create(state, year, deflate, spare) { return build(sheets(state, year, spare), deflate); }
  root.MkGelirGiderExcel = { create, sheets };
})(globalThis);
