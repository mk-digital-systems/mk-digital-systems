/* Shared Excel layout for the MK free table apps: styled header row, input and calculated (grey) columns,
 * live formulas, drop-down lists, conditional colours, frozen header, A4 landscape printing and the
 * MK Digital Systems footer. Plain OOXML through MkFreeAppXlsx.zip; runs in the browser and in Node.
 * Formulas use English function names; Excel shows them in the user's language. */
(function (root) {
  "use strict";
  const NS = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";
  const REL = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
  const PKG = "http://schemas.openxmlformats.org/package/2006/relationships";

  /* Cell styles (index into cellXfs). */
  const S = {
    plain: 0, title: 1, notice: 2, header: 3, text: 4, date: 5, number: 6, money: 7,
    calcNumber: 8, calcMoney: 9, calcText: 10, totalLabel: 11, totalMoney: 12, link: 13,
    summaryLabel: 14, summaryMoney: 15, textCenter: 16, calcTextLeft: 17, summaryInput: 18, totalNumber: 19,
  };

  function stylesXml() {
    const font = (size, color, extra = "") => `<font>${extra}<sz val="${size}"/><color rgb="FF${color}"/><name val="Calibri"/><family val="2"/></font>`;
    const fonts = [font(10, "202320"), font(16, "244DE0", "<b/>"), font(9, "60665F"), font(10, "FFFFFF", "<b/>"), font(10, "202320", "<b/>"), font(9, "244DE0", "<u/>"), font(12, "202320", "<b/>")];
    const solid = (rgb) => `<fill><patternFill patternType="solid"><fgColor rgb="FF${rgb}"/><bgColor indexed="64"/></patternFill></fill>`;
    const fills = ['<fill><patternFill patternType="none"/></fill>', '<fill><patternFill patternType="gray125"/></fill>', solid("244DE0"), solid("F3F5F8"), solid("EDF1FB")];
    const side = (name) => `<${name} style="thin"><color rgb="FFB9C3D0"/></${name}>`;
    const borders = ["<border><left/><right/><top/><bottom/><diagonal/></border>", `<border>${side("left")}${side("right")}${side("top")}${side("bottom")}<diagonal/></border>`];
    // [numFmt, font, fill, border, horizontal, wrap]
    const xfs = [
      [0, 0, 0, 0, "general", false], // plain
      [0, 1, 0, 0, "left", false], // title
      [0, 2, 0, 0, "left", true], // notice
      [0, 3, 2, 1, "center", true], // header
      [49, 0, 0, 1, "left", false], // text (text format keeps codes such as 007)
      [164, 0, 0, 1, "center", false], // date
      [0, 0, 0, 1, "right", false], // number (General keeps decimals such as 2,5)
      [165, 0, 0, 1, "right", false], // money
      [0, 0, 3, 1, "right", false], // calcNumber
      [165, 0, 3, 1, "right", false], // calcMoney
      [0, 4, 3, 1, "center", false], // calcText
      [0, 4, 4, 1, "right", false], // totalLabel
      [165, 4, 4, 1, "right", false], // totalMoney
      [0, 5, 0, 0, "left", false], // link
      [0, 4, 4, 1, "left", false], // summaryLabel
      [165, 6, 0, 1, "right", false], // summaryMoney
      [0, 0, 0, 1, "center", false], // textCenter
      [0, 0, 3, 1, "left", false], // calcTextLeft
      [1, 6, 0, 1, "center", false], // summaryInput (year)
      [0, 4, 4, 1, "right", false], // totalNumber
    ];
    const cellXfs = xfs.map(([numFmt, fontId, fillId, borderId, horizontal, wrap]) =>
      `<xf numFmtId="${numFmt}" fontId="${fontId}" fillId="${fillId}" borderId="${borderId}" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="${horizontal}" vertical="center"${wrap ? ' wrapText="1"' : ""}/></xf>`).join("");
    const dxfs = [
      '<dxf><font><b/><color rgb="FF9B1C1C"/></font><fill><patternFill patternType="solid"><bgColor rgb="FFFDE4E4"/></patternFill></fill></dxf>', // 0: critical
      '<dxf><font><color rgb="FFB42318"/></font></dxf>', // 1: negative amount
    ];
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="${NS}"><numFmts count="2"><numFmt numFmtId="164" formatCode="dd.mm.yyyy"/><numFmt numFmtId="165" formatCode="#,##0.00 &quot;₺&quot;"/></numFmts><fonts count="${fonts.length}">${fonts.join("")}</fonts><fills count="${fills.length}">${fills.join("")}</fills><borders count="${borders.length}">${borders.join("")}</borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="${xfs.length}">${cellXfs}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles><dxfs count="${dxfs.length}">${dxfs.join("")}</dxfs></styleSheet>`;
  }

  /* Excel serial date of a YYYY-MM-DD string (1900 system). */
  function serialDate(date) {
    const [y, m, d] = date.split("-").map(Number);
    return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(1899, 11, 30)) / 86400000);
  }

  function sheetXml(sheet, brand, xml, column) {
    const rows = [...sheet.rows].sort((a, b) => a.r - b.r);
    const lastCol = column(sheet.widths.length - 1);
    const lastRow = rows[rows.length - 1].r;
    const cell = ({ c, s, v, f }, r) => {
      const ref = `${column(c)}${r}`;
      if (f !== undefined) return `<c r="${ref}" s="${s}"><f>${xml(f)}</f></c>`;
      if (typeof v === "number" && Number.isFinite(v)) return `<c r="${ref}" s="${s}"><v>${v}</v></c>`;
      if (v !== undefined && v !== null && v !== "") return `<c r="${ref}" s="${s}" t="inlineStr"><is><t xml:space="preserve">${xml(v)}</t></is></c>`;
      return `<c r="${ref}" s="${s}"/>`;
    };
    const data = rows.map((row) => `<row r="${row.r}"${row.ht ? ` ht="${row.ht}" customHeight="1"` : ""}>${row.cells.map((c) => cell(c, row.r)).join("")}</row>`).join("");
    const cols = sheet.widths.map((width, index) => `<col min="${index + 1}" max="${index + 1}" width="${width}" customWidth="1"/>`).join("");
    const validations = (sheet.validations || []).map((v) => {
      const formula = v.list ? `"${v.list.join(",")}"` : v.range;
      return `<dataValidation type="list" allowBlank="1" showInputMessage="${v.prompt ? 1 : 0}" showErrorMessage="1" errorStyle="warning"${v.prompt ? ` promptTitle="${xml(v.prompt[0])}" prompt="${xml(v.prompt[1])}"` : ""}${v.error ? ` errorTitle="${xml(v.error[0])}" error="${xml(v.error[1])}"` : ""} sqref="${v.sqref}"><formula1>${xml(formula)}</formula1></dataValidation>`;
    }).join("");
    const conditional = (sheet.conditional || []).map((rule, index) =>
      `<conditionalFormatting sqref="${rule.sqref}"><cfRule type="cellIs" dxfId="${rule.dxf}" priority="${index + 1}" operator="${rule.operator}"><formula>${xml(rule.formula)}</formula></cfRule></conditionalFormatting>`).join("");
    const footer = `&amp;L&amp;8${xml(brand.applicationNotice)}&amp;R&amp;8${xml(brand.websiteLabel)} · &amp;P / &amp;N`;
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="${NS}" xmlns:r="${REL}"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><dimension ref="A1:${lastCol}${lastRow}"/><sheetViews><sheetView showGridLines="0" workbookViewId="0"${sheet.selected ? ' tabSelected="1"' : ""}><pane ySplit="${sheet.freezeRow}" topLeftCell="A${sheet.freezeRow + 1}" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="A${sheet.freezeRow + 1}" sqref="A${sheet.freezeRow + 1}"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="18"/><cols>${cols}</cols><sheetData>${data}</sheetData>${sheet.merges.length ? `<mergeCells count="${sheet.merges.length}">${sheet.merges.map((ref) => `<mergeCell ref="${ref}"/>`).join("")}</mergeCells>` : ""}${conditional}${validations ? `<dataValidations count="${sheet.validations.length}">${validations}</dataValidations>` : ""}${sheet.link ? `<hyperlinks><hyperlink ref="${sheet.link}" r:id="rIdWebsite" tooltip="${xml(brand.websiteLabel)}"/></hyperlinks>` : ""}<printOptions horizontalCentered="1"/><pageMargins left="0.4" right="0.4" top="0.5" bottom="0.6" header="0.3" footer="0.3"/><pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="0"/><headerFooter><oddFooter>${footer}</oddFooter></headerFooter></worksheet>`;
  }

  /**
   * sheets: [{ name, widths, rows: [{ r, ht?, cells: [{ c, s, v?, f? }] }], merges, freezeRow, printTitles: "4:4",
   * validations?, conditional?, link?: "A3", selected? }]. Returns a Blob (.xlsx).
   * `deflate` is optional (Node's zlib at build/test time); browsers store entries uncompressed.
   */
  function build(sheets, deflate) {
    const { zip, xml, column } = root.MkFreeAppXlsx, brand = root.MkFreeAppBranding;
    const files = {
      "[Content_Types].xml": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>${sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("")}<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`,
      "_rels/.rels": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="${PKG}"><Relationship Id="rId1" Type="${REL}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
      "xl/workbook.xml": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="${NS}" xmlns:r="${REL}"><bookViews><workbookView activeTab="0"/></bookViews><sheets>${sheets.map((sheet, i) => `<sheet name="${xml(sheet.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join("")}</sheets><definedNames>${sheets.map((sheet, i) => `<definedName name="_xlnm.Print_Titles" localSheetId="${i}">'${xml(sheet.name)}'!$${sheet.printTitles.replace(":", ":$")}</definedName>`).join("")}</definedNames><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>`,
      "xl/_rels/workbook.xml.rels": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="${PKG}">${sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${REL}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join("")}<Relationship Id="rId${sheets.length + 1}" Type="${REL}/styles" Target="styles.xml"/></Relationships>`,
      "xl/styles.xml": stylesXml(),
    };
    sheets.forEach((sheet, i) => {
      files[`xl/worksheets/sheet${i + 1}.xml`] = sheetXml(sheet, brand, xml, column);
      if (sheet.link) files[`xl/worksheets/_rels/sheet${i + 1}.xml.rels`] = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="${PKG}"><Relationship Id="rIdWebsite" Type="${REL}/hyperlink" Target="${xml(brand.websiteUrl)}" TargetMode="External"/></Relationships>`;
    });
    return zip(files, deflate);
  }

  /* Top block shared by every sheet: title (with the business name), how-to line and the MK notice/link. */
  function intro(title, notice, width) {
    const brand = root.MkFreeAppBranding, last = root.MkFreeAppXlsx.column(width - 1);
    return {
      rows: [
        { r: 1, ht: 28, cells: [{ c: 0, s: S.title, v: title }] },
        { r: 2, ht: 32, cells: [{ c: 0, s: S.notice, v: notice }] },
        { r: 3, ht: 18, cells: [{ c: 0, s: S.link, v: `${brand.applicationNotice} ${brand.websiteLabel}` }] },
      ],
      merges: [`A1:${last}1`, `A2:${last}2`, `A3:${last}3`],
    };
  }
  const headerRow = (r, labels) => ({ r, ht: 32, cells: labels.map((v, c) => ({ c, s: S.header, v })) });

  root.MkFreeAppWorkbook = { S, build, intro, headerRow, serialDate };
})(globalThis);
