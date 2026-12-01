/* Minimal OOXML workbook in a standard ZIP container. No network or runtime libraries.
 * Structure: https://learn.microsoft.com/en-us/office/open-xml/spreadsheet/structure-of-a-spreadsheetml-document
 * All user text is inlineStr, never an Excel formula. */
(function (root) {
  "use strict";
  const encoder = new TextEncoder();
  const xml = (value) => String(value).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[char]);
  function column(index) {
    let name = "";
    for (index++; index; index = Math.floor((index - 1) / 26)) name = String.fromCharCode(65 + (index - 1) % 26) + name;
    return name;
  }
  function crc32(bytes) {
    let crc = 0xffffffff;
    for (const byte of bytes) {
      crc ^= byte;
      for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
    }
    return (crc ^ 0xffffffff) >>> 0;
  }
  // `deflate` (optional, e.g. Node's zlib.deflateRawSync at build time) stores entries compressed; browsers store them as-is.
  function zip(files, deflate) {
    const local = [], central = [];
    let offset = 0, centralSize = 0;
    for (const [name, content] of Object.entries(files)) {
      const filename = encoder.encode(name), raw = content instanceof Uint8Array ? content : encoder.encode(content), crc = crc32(raw);
      const packed = deflate ? new Uint8Array(deflate(raw)) : raw, method = deflate && packed.length < raw.length ? 8 : 0, data = method ? packed : raw;
      const header = new Uint8Array(30), h = new DataView(header.buffer);
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(8, method, true); h.setUint16(12, 33, true);
      h.setUint32(14, crc, true); h.setUint32(18, data.length, true); h.setUint32(22, raw.length, true); h.setUint16(26, filename.length, true);
      local.push(header, filename, data);
      const directory = new Uint8Array(46), d = new DataView(directory.buffer);
      d.setUint32(0, 0x02014b50, true); d.setUint16(4, 20, true); d.setUint16(6, 20, true); d.setUint16(10, method, true); d.setUint16(14, 33, true);
      d.setUint32(16, crc, true); d.setUint32(20, data.length, true); d.setUint32(24, raw.length, true); d.setUint16(28, filename.length, true); d.setUint32(42, offset, true);
      central.push(directory, filename); centralSize += directory.length + filename.length;
      offset += header.length + filename.length + data.length;
    }
    const end = new Uint8Array(22), e = new DataView(end.buffer), count = Object.keys(files).length;
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, count, true); e.setUint16(10, count, true); e.setUint32(12, centralSize, true); e.setUint32(16, offset, true);
    return new Blob([...local, ...central, end], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
  }
  root.MkFreeAppXlsx = { zip, xml, column };
})(globalThis);
