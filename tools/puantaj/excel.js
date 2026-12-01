/* Excel presentation only. Attendance data and calculations are supplied by app.js. */
(function (root) {
  "use strict";
  const { zip, xml, column } = root.MkFreeAppXlsx;
  const ns = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";
  const rel = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
  const packageRel = "http://schemas.openxmlformats.org/package/2006/relationships";
  const png = (url) => Uint8Array.from(atob(url.split(",")[1]), (char) => char.charCodeAt(0));

  function create({ company, period, headers, rows, dayCount, legend }) {
    const brand = root.MkFreeAppBranding, sheetName = "Aylık Puantaj";
    const count = headers.length, last = column(count - 1), middle = Math.floor(count / 2);
    const cells = [], merges = [];
    let rowNumber = 0;
    function row(values, style, height = 20) {
      rowNumber++;
      cells.push(`<row r="${rowNumber}" ht="${height}" customHeight="1">${values.map((value, col) => {
        const index = typeof style === "function" ? style(col) : style;
        const attributes = `r="${column(col)}${rowNumber}" s="${index}"`;
        if (value && typeof value === "object") return `<c ${attributes}><f>${xml(value.formula)}</f><v>${value.value}</v></c>`;
        return typeof value === "number" ? `<c ${attributes}><v>${value}</v></c>` : `<c ${attributes} t="inlineStr"><is><t xml:space="preserve">${xml(value)}</t></is></c>`;
      }).join("")}</row>`);
      return rowNumber;
    }
    function merged(value, style, height) {
      const r = row([value], style, height);
      merges.push(`A${r}:${last}${r}`);
      return r;
    }
    merged("AYLIK PERSONEL PUANTAJ CETVELİ", 1, 30);
    merged(period, 2, 22);
    if (company) merged(company, 3, 22);
    row([], 0, 8);
    const headerRow = row(headers, 4, 36);
    const firstDataRow = rowNumber + 1;
    for (const person of rows) {
      const r = rowNumber + 1, dailyRange = `B${r}:${column(dayCount)}${r}`;
      const editable = person.map((value, col) => col <= dayCount ? value : {
        formula: col === count - 1 ? `${column(dayCount + 1)}${r}+${column(dayCount + 2)}${r}*0.5` : `COUNTIF(${dailyRange},"${headers[col]}")`,
        value,
      });
      row(editable, (col) => col === 0 ? 6 : col <= dayCount ? 5 : 7, String(person[0]).length > 26 ? 30 : 20);
    }
    // A zero-person export stays a valid editable document with a blank entry row.
    if (!rows.length) row(Array(count).fill(""), (col) => col === 0 ? 6 : col <= dayCount ? 5 : 7, 20);
    row([], 0, 8);
    merged(legend, 8, 24);
    row([], 0, 12);
    const signatures = Array(count).fill(""); signatures[0] = "Hazırlayan"; signatures[middle + 1] = "Onaylayan";
    const signatureRow = row(signatures, 9, 22);
    merges.push(`A${signatureRow}:${column(middle - 1)}${signatureRow}`, `${column(middle + 1)}${signatureRow}:${last}${signatureRow}`);
    const signatureHints = Array(count).fill(""); signatureHints[0] = "Adı Soyadı / İmza"; signatureHints[middle + 1] = "Adı Soyadı / İmza";
    const hintRow = row(signatureHints, 8, 32);
    merges.push(`A${hintRow}:${column(middle - 1)}${hintRow}`, `${column(middle + 1)}${hintRow}:${last}${hintRow}`);
    row([], 0, 12);
    const noticeRow = row(["", brand.applicationNotice], 10, 24);
    const linkRow = row(["", brand.websiteLabel], 11, 20);
    merges.push(`B${noticeRow}:${last}${noticeRow}`, `B${linkRow}:${last}${linkRow}`);

    const font = (size, color, extra = "") => `<font><sz val="${size}"/><color rgb="FF${color}"/><name val="Calibri"/>${extra}</font>`;
    const thin = '<border><left style="thin"><color rgb="FFB9C3D0"/></left><right style="thin"><color rgb="FFB9C3D0"/></right><top style="thin"><color rgb="FFB9C3D0"/></top><bottom style="thin"><color rgb="FFB9C3D0"/></bottom><diagonal/></border>';
    const xf = (fontId, fillId = 0, borderId = 0, horizontal = "center", wrap = false) => `<xf numFmtId="0" fontId="${fontId}" fillId="${fillId}" borderId="${borderId}" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="${horizontal}" vertical="center"${wrap ? ' wrapText="1"' : ""}/></xf>`;
    const styles = [xf(0), xf(1), xf(2), xf(3), xf(4, 2, 1, "center", true), xf(0, 0, 1), xf(0, 0, 1, "left", true), xf(5, 3, 1), xf(6, 0, 0, "left", true), xf(5, 0, 0, "left"), xf(6, 0, 0, "left", true), xf(7, 0, 0, "left")];
    const files = {
      "[Content_Types].xml": '<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Default Extension="vml" ContentType="application/vnd.openxmlformats-officedocument.vmlDrawing"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/><Override PartName="/xl/drawings/drawing1.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/></Types>',
      "_rels/.rels": `<Relationships xmlns="${packageRel}"><Relationship Id="rId1" Type="${rel}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
      "xl/workbook.xml": `<workbook xmlns="${ns}" xmlns:r="${rel}"><sheets><sheet name="${sheetName}" sheetId="1" r:id="rId1"/></sheets><definedNames><definedName name="_xlnm.Print_Area" localSheetId="0">'${sheetName}'!$A$1:$${last}$${rowNumber}</definedName><definedName name="_xlnm.Print_Titles" localSheetId="0">'${sheetName}'!$1:$${headerRow}</definedName></definedNames><calcPr calcId="0" calcMode="auto" fullCalcOnLoad="1"/></workbook>`,
      "xl/_rels/workbook.xml.rels": `<Relationships xmlns="${packageRel}"><Relationship Id="rId1" Type="${rel}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${rel}/styles" Target="styles.xml"/></Relationships>`,
      "xl/styles.xml": `<styleSheet xmlns="${ns}"><fonts count="8">${font(10, "202320")}${font(16, "244DE0", "<b/>")}${font(12, "202320", "<b/>")}${font(10, "60665F")}${font(9, "FFFFFF", "<b/>")}${font(9, "202320", "<b/>")}${font(8, "60665F")}${font(9, "244DE0", "<u/>")}</fonts><fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF244DE0"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFEDF1FB"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="2"><border/>${thin}</borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="12">${styles.join("")}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`,
      "xl/worksheets/sheet1.xml": `<worksheet xmlns="${ns}" xmlns:r="${rel}"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><dimension ref="A1:${last}${rowNumber}"/><sheetViews><sheetView showGridLines="0" zoomScale="85" workbookViewId="0"><pane xSplit="1" ySplit="${headerRow}" topLeftCell="B${firstDataRow}" activePane="bottomRight" state="frozen"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="20"/><cols><col min="1" max="1" width="22" customWidth="1"/><col min="2" max="${dayCount + 1}" width="3.6" customWidth="1"/><col min="${dayCount + 2}" max="${count}" width="5.4" customWidth="1"/></cols><sheetData>${cells.join("")}</sheetData><mergeCells count="${merges.length}">${merges.map((ref) => `<mergeCell ref="${ref}"/>`).join("")}</mergeCells><hyperlinks><hyperlink ref="B${linkRow}" r:id="rIdWebsite"/></hyperlinks><printOptions horizontalCentered="1" gridLines="0"/><pageMargins left="0.35" right="0.35" top="0.35" bottom="0.35" header="0.1" footer="0.1"/><pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="0"/><headerFooter scaleWithDoc="0" alignWithMargins="1"><oddHeader>&amp;C&amp;G</oddHeader><oddFooter>&amp;R&amp;8&amp;P / &amp;N</oddFooter></headerFooter><drawing r:id="rIdDrawing"/><legacyDrawingHF r:id="rIdWatermark"/></worksheet>`,
      "xl/worksheets/_rels/sheet1.xml.rels": `<Relationships xmlns="${packageRel}"><Relationship Id="rIdWebsite" Type="${rel}/hyperlink" Target="${xml(brand.websiteUrl)}" TargetMode="External"/><Relationship Id="rIdDrawing" Type="${rel}/drawing" Target="../drawings/drawing1.xml"/><Relationship Id="rIdWatermark" Type="${rel}/vmlDrawing" Target="../drawings/watermark.vml"/></Relationships>`,
      "xl/drawings/drawing1.xml": `<xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><xdr:oneCellAnchor><xdr:from><xdr:col>0</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>${noticeRow - 1}</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:from><xdr:ext cx="381000" cy="381000"/><xdr:pic><xdr:nvPicPr><xdr:cNvPr id="1" name="MK Digital Systems" descr="${xml(brand.name)} logosu"/><xdr:cNvPicPr><a:picLocks noChangeAspect="1"/></xdr:cNvPicPr></xdr:nvPicPr><xdr:blipFill><a:blip xmlns:r="${rel}" r:embed="rIdLogo"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill><xdr:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="381000" cy="381000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr></xdr:pic><xdr:clientData/></xdr:oneCellAnchor></xdr:wsDr>`,
      "xl/drawings/_rels/drawing1.xml.rels": `<Relationships xmlns="${packageRel}"><Relationship Id="rIdLogo" Type="${rel}/image" Target="../media/mk-brand.png"/></Relationships>`,
      // This is Excel's own header-picture VML structure, not a floating picture over cells.
      "xl/drawings/watermark.vml": `<xml xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel"><o:shapelayout v:ext="edit"><o:idmap v:ext="edit" data="1"/></o:shapelayout><v:shapetype id="_x0000_t75" coordsize="21600,21600" o:spt="75" o:preferrelative="t" path="m@4@5l@4@11@9@11@9@5xe" filled="f" stroked="f"><v:stroke joinstyle="miter"/><v:formulas>${["if lineDrawn pixelLineWidth 0", "sum @0 1 0", "sum 0 0 @1", "prod @2 1 2", "prod @3 21600 pixelWidth", "prod @3 21600 pixelHeight", "sum @0 0 1", "prod @6 1 2", "prod @7 21600 pixelWidth", "sum @8 21600 0", "prod @7 21600 pixelHeight", "sum @10 21600 0"].map((eqn) => `<v:f eqn="${eqn}"/>`).join("")}</v:formulas><v:path o:extrusionok="f" gradientshapeok="t" o:connecttype="rect"/><o:lock v:ext="edit" aspectratio="t"/></v:shapetype><v:shape id="CH" o:spid="_x0000_s1025" type="#_x0000_t75" style="position:absolute;margin-left:0;margin-top:0;width:786pt;height:528pt;z-index:1"><v:imagedata o:relid="rId1" o:title="MK Digital Systems watermark 4 percent"/><o:lock v:ext="edit" rotation="t"/></v:shape></xml>`,
      "xl/drawings/_rels/watermark.vml.rels": `<Relationships xmlns="${packageRel}"><Relationship Id="rId1" Type="${rel}/image" Target="../media/mk-watermark.png"/></Relationships>`,
      "xl/media/mk-brand.png": png(brand.logoDataUrl),
      "xl/media/mk-watermark.png": png(brand.printWatermarkDataUrl),
    };
    return zip(files);
  }
  root.MkPuantajExcel = { create };
})(globalThis);
