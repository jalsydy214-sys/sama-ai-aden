/**
 * سما AI — Studio-Grade OpenXML Engine (Zero External Dependencies)
 * 1. Editorial Arabic RTL DOCX Builder (Official Sama Aden Header, Metadata Grid,
 *    Zebra Tables with Soft Borders, Callout Boxes, Exam Circles, Page-Break Answer Key)
 * 2. Pro 8-Layout Cinematic Arabic RTL PPTX Builder (Hero Cover, Asymmetric Split 40/60,
 *    Bento 3-Column Cards, Visual Process Flow with Arrows, Smart Comparison,
 *    Spotlight Big Fact, 2x2 Interactive Quiz Grid, Visual Recap — with click animations)
 */
(function (global) {
  const encoder = new TextEncoder();

  // Precompute CRC32 table
  const CRC_TABLE = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    CRC_TABLE[i] = c >>> 0;
  }

  function crc32(bytes) {
    let crc = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
    return (crc ^ 0xffffffff) >>> 0;
  }

  function escapeXml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  function clipText(str, maxChars) {
    const s = String(str ?? '').trim();
    if (!maxChars || s.length <= maxChars) return s;
    return s.slice(0, maxChars - 1).trim() + '…';
  }

  function cleanHex(hex, fallback = '163A5F') {
    const h = String(hex || fallback).replace('#', '').trim();
    return /^[0-9A-Fa-f]{6}$/.test(h) ? h.toUpperCase() : fallback;
  }

  function createZipBytes(entries) {
    const localParts = [];
    const centralParts = [];
    let offset = 0;

    for (const entry of entries) {
      const nameBytes = encoder.encode(entry.name);
      const dataBytes = typeof entry.data === 'string' ? encoder.encode(entry.data) : entry.data;
      const crc = crc32(dataBytes);
      const size = dataBytes.length;

      const localHeader = new Uint8Array(30 + nameBytes.length);
      const lv = new DataView(localHeader.buffer);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true);
      lv.setUint16(6, 0x0800, true);
      lv.setUint16(8, 0, true);
      lv.setUint16(10, 0, true);
      lv.setUint16(12, 0x5421, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, size, true);
      lv.setUint32(22, size, true);
      lv.setUint16(26, nameBytes.length, true);
      lv.setUint16(28, 0, true);
      localHeader.set(nameBytes, 30);

      localParts.push(localHeader, dataBytes);

      const centralHeader = new Uint8Array(46 + nameBytes.length);
      const cv = new DataView(centralHeader.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, 0, true);
      cv.setUint16(14, 0x5421, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, size, true);
      cv.setUint32(24, size, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint16(30, 0, true);
      cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true);
      cv.setUint16(36, 0, true);
      cv.setUint32(38, 0, true);
      cv.setUint32(42, offset, true);
      centralHeader.set(nameBytes, 46);

      centralParts.push(centralHeader);
      offset += localHeader.length + dataBytes.length;
    }

    const centralOffset = offset;
    let centralSize = 0;
    for (const p of centralParts) centralSize += p.length;

    const eocd = new Uint8Array(22);
    const ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, entries.length, true);
    ev.setUint16(10, entries.length, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, centralOffset, true);
    ev.setUint16(20, 0, true);

    const totalLen = offset + centralSize + eocd.length;
    const out = new Uint8Array(totalLen);
    let pos = 0;
    for (const p of localParts) { out.set(p, pos); pos += p.length; }
    for (const p of centralParts) { out.set(p, pos); pos += p.length; }
    out.set(eocd, pos);
    return out;
  }

  function bytesToBase64(bytes) {
    let binary = '';
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(binary);
  }

  // ==================== 1. EDITORIAL ARABIC RTL DOCX BUILDER ====================
  function docxParagraph(text, opts = {}) {
    const sizeHalfPt = Math.round((opts.sizePt || 11.5) * 2);
    const color = cleanHex(opts.color, '1E293B');
    const boldXml = opts.bold ? '<w:b/><w:bCs/>' : '';
    const align = opts.align || 'right';
    const spaceBefore = opts.spaceBefore != null ? opts.spaceBefore : 70;
    const spaceAfter = opts.spaceAfter != null ? opts.spaceAfter : 90;
    const shading = opts.fill ? `<w:shd w:val="clear" w:color="auto" w:fill="${cleanHex(opts.fill)}"/>` : '';
    const borders = [];
    if (opts.borderBottom) borders.push(`<w:bottom w:val="single" w:sz="${opts.borderBottomSz || 12}" w:space="4" w:color="${cleanHex(opts.borderBottom)}"/>`);
    if (opts.borderRight) borders.push(`<w:right w:val="single" w:sz="${opts.borderRightSz || 24}" w:space="10" w:color="${cleanHex(opts.borderRight)}"/>`);
    const pBdr = borders.length ? `<w:pBdr>${borders.join('')}</w:pBdr>` : '';
    const indent = opts.indent ? `<w:ind w:right="${opts.indent}" w:left="${opts.indent}"/>` : '';

    return `<w:p>
      <w:pPr>
        <w:bidi/>
        <w:jc w:val="${align}"/>
        <w:spacing w:before="${spaceBefore}" w:after="${spaceAfter}" w:line="310" w:lineRule="auto"/>
        ${indent}
        ${shading}
        ${pBdr}
      </w:pPr>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Cairo" w:hAnsi="Cairo" w:cs="Cairo"/>
          ${boldXml}
          <w:color w:val="${color}"/>
          <w:sz w:val="${sizeHalfPt}"/>
          <w:szCs w:val="${sizeHalfPt}"/>
          <w:rtl/>
          <w:lang w:val="en-US" w:bidi="ar-YE"/>
        </w:rPr>
        <w:t xml:space="preserve">${escapeXml(text)}</w:t>
      </w:r>
    </w:p>`;
  }

  function docxPageBreak() {
    return `<w:p><w:r><w:br w:type="page"/></w:r></w:p>`;
  }

  function docxCallout(title, bodyLines, accentHex = 'B88A2E', fillHex = 'FDF8EE') {
    const inner = [
      docxParagraph(title, { bold: true, sizePt: 12, color: accentHex, spaceBefore: 30, spaceAfter: 40 })
    ];
    const lines = Array.isArray(bodyLines) ? bodyLines : [bodyLines];
    lines.filter(Boolean).forEach((ln) => {
      inner.push(docxParagraph(ln, { sizePt: 10.8, color: '1E293B', spaceBefore: 20, spaceAfter: 40 }));
    });
    return `<w:tbl>
      <w:tblPr>
        <w:bidiVisual/>
        <w:tblW w:w="9600" w:type="dxa"/>
        <w:jc w:val="center"/>
        <w:tblBorders>
          <w:top w:val="single" w:sz="4" w:space="0" w:color="E2E8F0"/>
          <w:bottom w:val="single" w:sz="4" w:space="0" w:color="E2E8F0"/>
          <w:left w:val="single" w:sz="4" w:space="0" w:color="E2E8F0"/>
          <w:right w:val="single" w:sz="28" w:space="0" w:color="${cleanHex(accentHex)}"/>
        </w:tblBorders>
      </w:tblPr>
      <w:tblGrid><w:gridCol w:w="9600"/></w:tblGrid>
      <w:tr>
        <w:tc>
          <w:tcPr>
            <w:tcW w:w="9600" w:type="dxa"/>
            <w:shd w:val="clear" w:color="auto" w:fill="${cleanHex(fillHex)}"/>
            <w:tcMar><w:top w:w="130" w:type="dxa"/><w:bottom w:w="130" w:type="dxa"/><w:left w:w="180" w:type="dxa"/><w:right w:w="200" w:type="dxa"/></w:tcMar>
          </w:tcPr>
          ${inner.join('')}
        </w:tc>
      </w:tr>
    </w:tbl>
    ${docxParagraph('', { sizePt: 4, spaceBefore: 20, spaceAfter: 40 })}`;
  }

  function docxTable(headers, rows, headerFill = '163A5F') {
    const colCount = headers.length;
    const colWidth = Math.floor(9600 / colCount);
    const gridXml = headers.map(() => `<w:gridCol w:w="${colWidth}"/>`).join('');

    const headerCells = headers.map((h) => `
      <w:tc>
        <w:tcPr>
          <w:tcW w:w="${colWidth}" w:type="dxa"/>
          <w:shd w:val="clear" w:color="auto" w:fill="${cleanHex(headerFill)}"/>
          <w:tcMar><w:top w:w="130" w:type="dxa"/><w:bottom w:w="130" w:type="dxa"/><w:left w:w="150" w:type="dxa"/><w:right w:w="150" w:type="dxa"/></w:tcMar>
        </w:tcPr>
        ${docxParagraph(h, { bold: true, color: 'FFFFFF', sizePt: 11, spaceBefore: 20, spaceAfter: 20 })}
      </w:tc>`).join('');

    const bodyRows = rows.map((row, idx) => {
      const fill = idx % 2 === 1 ? 'F8FAFC' : 'FFFFFF';
      const cells = row.map((cell, ci) => `
        <w:tc>
          <w:tcPr>
            <w:tcW w:w="${colWidth}" w:type="dxa"/>
            <w:shd w:val="clear" w:color="auto" w:fill="${fill}"/>
            <w:tcMar><w:top w:w="115" w:type="dxa"/><w:bottom w:w="115" w:type="dxa"/><w:left w:w="150" w:type="dxa"/><w:right w:w="150" w:type="dxa"/></w:tcMar>
          </w:tcPr>
          ${docxParagraph(cell, { bold: ci === 0, color: ci === 0 ? '163A5F' : '1E293B', sizePt: 10.5, spaceBefore: 20, spaceAfter: 20 })}
        </w:tc>`).join('');
      return `<w:tr>${cells}</w:tr>`;
    }).join('');

    return `<w:tbl>
      <w:tblPr>
        <w:bidiVisual/>
        <w:tblW w:w="9600" w:type="dxa"/>
        <w:jc w:val="center"/>
        <w:tblBorders>
          <w:top w:val="single" w:sz="6" w:space="0" w:color="CBD5E1"/>
          <w:bottom w:val="single" w:sz="8" w:space="0" w:color="94A3B8"/>
          <w:left w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>
          <w:right w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>
          <w:insideH w:val="single" w:sz="4" w:space="0" w:color="E2E8F0"/>
          <w:insideV w:val="single" w:sz="4" w:space="0" w:color="E2E8F0"/>
        </w:tblBorders>
      </w:tblPr>
      <w:tblGrid>${gridXml}</w:tblGrid>
      <w:tr><w:trPr><w:tblHeader/></w:trPr>${headerCells}</w:tr>
      ${bodyRows}
    </w:tbl>`;
  }

  function docxOfficialBanner(docSpec) {
    const primary = cleanHex(docSpec.primaryColor, '163A5F');
    const accent = cleanHex(docSpec.accentColor, 'B88A2E');
    return `<w:tbl>
      <w:tblPr>
        <w:bidiVisual/>
        <w:tblW w:w="9600" w:type="dxa"/>
        <w:jc w:val="center"/>
        <w:tblBorders>
          <w:top w:val="none"/><w:left w:val="none"/><w:right w:val="none"/>
          <w:bottom w:val="single" w:sz="24" w:space="0" w:color="${accent}"/>
        </w:tblBorders>
      </w:tblPr>
      <w:tblGrid><w:gridCol w:w="9600"/></w:tblGrid>
      <w:tr>
        <w:tc>
          <w:tcPr>
            <w:tcW w:w="9600" w:type="dxa"/>
            <w:shd w:val="clear" w:color="auto" w:fill="${primary}"/>
            <w:tcMar><w:top w:w="180" w:type="dxa"/><w:bottom w:w="160" w:type="dxa"/><w:left w:w="220" w:type="dxa"/><w:right w:w="220" w:type="dxa"/></w:tcMar>
          </w:tcPr>
          ${docxParagraph('مدارس سماء عدن الأهلية النموذجية · المنهج اليمني المعتمد (عدن)', { bold: true, sizePt: 10, color: 'F5D07E', align: 'center', spaceBefore: 0, spaceAfter: 40 })}
          ${docxParagraph(docSpec.title || 'مستند تعليمي', { bold: true, sizePt: 17, color: 'FFFFFF', align: 'center', spaceBefore: 20, spaceAfter: 40 })}
          ${docSpec.subtitle ? docxParagraph(docSpec.subtitle, { sizePt: 10.5, color: 'E2E8F0', align: 'center', spaceBefore: 0, spaceAfter: 10 }) : ''}
        </w:tc>
      </w:tr>
    </w:tbl>
    ${docxParagraph('', { sizePt: 4, spaceBefore: 30, spaceAfter: 60 })}`;
  }

  function buildDocxBytes(docSpec) {
    const blocks = [];
    const primary = cleanHex(docSpec.primaryColor, '163A5F');
    const accent = cleanHex(docSpec.accentColor, 'B88A2E');

    blocks.push(docxOfficialBanner(docSpec));

    if (docSpec.metaPairs && docSpec.metaPairs.length) {
      const headers = docSpec.metaPairs.map((p) => p[0]);
      const vals = [docSpec.metaPairs.map((p) => p[1])];
      blocks.push(docxTable(headers, vals, '334155'));
      blocks.push(docxParagraph('', { sizePt: 4, spaceBefore: 30, spaceAfter: 50 }));
    }

    for (const sec of (docSpec.sections || [])) {
      if (sec.pageBreak) blocks.push(docxPageBreak());
      if (sec.heading) {
        blocks.push(docxParagraph(sec.heading, {
          bold: true, sizePt: 13.5, color: primary, borderBottom: accent, borderBottomSz: 10, spaceBefore: 180, spaceAfter: 100
        }));
      }
      if (sec.callout) {
        blocks.push(docxCallout(sec.callout.title, sec.callout.lines, sec.callout.accent || accent, sec.callout.fill || 'FDF8EE'));
      }
      if (sec.paragraphs) {
        for (const p of sec.paragraphs) blocks.push(docxParagraph(p, { sizePt: 11 }));
      }
      if (sec.bullets) {
        for (const b of sec.bullets) blocks.push(docxParagraph(`◆  ${b}`, { sizePt: 11, spaceBefore: 35, spaceAfter: 55, indent: 140 }));
      }
      if (sec.examQuestions) {
        sec.examQuestions.forEach((q, idx) => {
          blocks.push(docxParagraph(`السؤال (${idx + 1}) [${q.bloom} — ${q.pts} درجات]:  ${q.q}`, {
            bold: true, sizePt: 11.2, color: '0F172A', spaceBefore: 110, spaceAfter: 45
          }));
          if (q.options && q.options.length) {
            const optText = q.options.map((o, oi) => `◯  (${['أ', 'ب', 'ج', 'د'][oi] || oi + 1}) ${o}`).join('      ');
            blocks.push(docxParagraph(optText, { sizePt: 10.6, color: '334155', indent: 200, spaceBefore: 20, spaceAfter: 70 }));
          }
          if (q.openLines) {
            for (let l = 0; l < q.openLines; l++) {
              blocks.push(docxParagraph('..............................................................................................................', {
                sizePt: 10, color: '94A3B8', indent: 200, spaceBefore: 35, spaceAfter: 45
              }));
            }
          }
        });
      }
      if (sec.table) {
        blocks.push(docxTable(sec.table.headers, sec.table.rows, sec.table.headerFill || primary));
        blocks.push(docxParagraph('', { sizePt: 5, spaceBefore: 30, spaceAfter: 40 }));
      }
    }

    const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    ${blocks.join('\n')}
    <w:sectPr>
      <w:pgSz w:w="11906" w:h="16838"/>
      <w:pgMar w:top="850" w:right="900" w:bottom="850" w:left="900" w:header="450" w:footer="450" w:gutter="0"/>
      <w:bidi/>
    </w:sectPr>
  </w:body>
</w:document>`;

    const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault>
      <w:rPr>
        <w:rFonts w:ascii="Cairo" w:hAnsi="Cairo" w:cs="Cairo"/>
        <w:sz w:val="22"/><w:szCs w:val="22"/>
        <w:rtl/><w:lang w:val="en-US" w:bidi="ar-YE"/>
      </w:rPr>
    </w:rPrDefault>
    <w:pPrDefault><w:pPr><w:bidi/><w:jc w:val="right"/></w:pPr></w:pPrDefault>
  </w:docDefaults>
</w:styles>`;

    const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
</Types>`;

    const rootRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`;

    const docRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;

    return createZipBytes([
      { name: '[Content_Types].xml', data: contentTypes },
      { name: '_rels/.rels', data: rootRels },
      { name: 'word/_rels/document.xml.rels', data: docRels },
      { name: 'word/styles.xml', data: stylesXml },
      { name: 'word/document.xml', data: documentXml }
    ]);
  }

  // ==================== 2. PRO 8-LAYOUT CINEMATIC ARABIC RTL PPTX BUILDER ====================
  // 1 inch = 914400 EMU; 16:9 widescreen = 13.333in x 7.5in
  function inches(val) { return Math.round(val * 914400); }

  function pptxShape({ id, name, x, y, w, h, text = '', fontSizePt = 20, bold = false, color = '0F172A', fill = null, border = null, borderPt = 1, align = 'r', anchor = 'ctr', prst = 'roundRect', paragraphs = null }) {
    const fillXml = fill ? `<a:solidFill><a:srgbClr val="${cleanHex(fill)}"/></a:solidFill>` : '<a:noFill/>';
    const lnXml = border
      ? `<a:ln w="${Math.round(borderPt * 12700)}"><a:solidFill><a:srgbClr val="${cleanHex(border)}"/></a:solidFill></a:ln>`
      : '<a:ln><a:noFill/></a:ln>';

    let parasXml = '';
    if (Array.isArray(paragraphs) && paragraphs.length) {
      parasXml = paragraphs.map((p) => `
        <a:p>
          <a:pPr algn="${p.align || align}" rtl="1" spcAft="80"/>
          <a:r>
            <a:rPr lang="ar-YE" sz="${Math.round((p.sizePt || fontSizePt) * 100)}" b="${p.bold ? '1' : '0'}" dirty="0">
              <a:solidFill><a:srgbClr val="${cleanHex(p.color || color)}"/></a:solidFill>
              <a:latin typeface="Cairo"/><a:cs typeface="Cairo"/>
            </a:rPr>
            <a:t>${escapeXml(p.text || '')}</a:t>
          </a:r>
        </a:p>`).join('');
    } else {
      const lines = String(text || '').split('\n');
      parasXml = lines.map((line) => `
        <a:p>
          <a:pPr algn="${align}" rtl="1"/>
          <a:r>
            <a:rPr lang="ar-YE" sz="${Math.round(fontSizePt * 100)}" b="${bold ? '1' : '0'}" dirty="0">
              <a:solidFill><a:srgbClr val="${cleanHex(color)}"/></a:solidFill>
              <a:latin typeface="Cairo"/><a:cs typeface="Cairo"/>
            </a:rPr>
            <a:t>${escapeXml(line)}</a:t>
          </a:r>
        </a:p>`).join('');
    }

    return `<p:sp>
      <p:nvSpPr><p:cNvPr id="${id}" name="${escapeXml(name || ('Shape ' + id))}"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>
      <p:spPr>
        <a:xfrm><a:off x="${inches(x)}" y="${inches(y)}"/><a:ext cx="${inches(w)}" cy="${inches(h)}"/></a:xfrm>
        <a:prstGeom prst="${prst}"><a:avLst/></a:prstGeom>
        ${fillXml}
        ${lnXml}
      </p:spPr>
      <p:txBody>
        <a:bodyPr wrap="square" rtlCol="1" lIns="140000" tIns="100000" rIns="140000" bIns="100000" anchor="${anchor}"/>
        <a:lstStyle/>
        ${parasXml}
      </p:txBody>
    </p:sp>`;
  }

  function pptxTimingXml(shapeIds, durationMs = 420) {
    if (!shapeIds || !shapeIds.length) return '';
    let nodeId = 3;
    const parNodes = shapeIds.map((spid) => {
      const xml = `
        <p:par>
          <p:cTn id="${nodeId}" fill="hold">
            <p:stCondLst><p:cond delay="indefinite"/></p:stCondLst>
            <p:childTnLst>
              <p:par>
                <p:cTn id="${nodeId + 1}" fill="hold">
                  <p:stCondLst><p:cond delay="0"/></p:stCondLst>
                  <p:childTnLst>
                    <p:par>
                      <p:cTn id="${nodeId + 2}" presetID="10" presetClass="entr" presetSubtype="0" fill="hold" grpId="0" nodeType="clickEffect">
                        <p:stCondLst><p:cond delay="0"/></p:stCondLst>
                        <p:childTnLst>
                          <p:set>
                            <p:cBhvr>
                              <p:cTn id="${nodeId + 3}" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn>
                              <p:tgtEl><p:spTgt spid="${spid}"/></p:tgtEl>
                              <p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst>
                            </p:cBhvr>
                            <p:to><p:strVal val="visible"/></p:to>
                          </p:set>
                          <p:animEffect transition="in" filter="fade">
                            <p:cBhvr>
                              <p:cTn id="${nodeId + 4}" dur="${durationMs}"/>
                              <p:tgtEl><p:spTgt spid="${spid}"/></p:tgtEl>
                            </p:cBhvr>
                          </p:animEffect>
                        </p:childTnLst>
                      </p:cTn>
                    </p:par>
                  </p:childTnLst>
                </p:cTn>
              </p:par>
            </p:childTnLst>
          </p:cTn>
        </p:par>`;
      nodeId += 5;
      return xml;
    }).join('');

    return `<p:timing>
      <p:tnLst>
        <p:par>
          <p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot">
            <p:childTnLst>
              <p:seq concurrent="1" nextAc="seek">
                <p:cTn id="2" dur="indefinite" nodeType="mainSeq">
                  <p:childTnLst>${parNodes}</p:childTnLst>
                </p:cTn>
                <p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst>
                <p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst>
              </p:seq>
            </p:childTnLst>
          </p:cTn>
        </p:par>
      </p:tnLst>
    </p:timing>`;
  }

  function addStandardSlideHeader(shapes, nextIdRef, slide, slideIndex, totalSlides, pal) {
    // Clean minimal editorial header (leaves >= 30% breathing space on slide!)
    shapes.push(pptxShape({
      id: nextIdRef.v++, name: 'TopAccentStrip', x: 0, y: 0, w: 13.333, h: 0.12,
      fill: pal.accent, prst: 'rect'
    }));
    // Right-side title (RTL)
    shapes.push(pptxShape({
      id: nextIdRef.v++, name: 'HeaderTitle', x: 2.3, y: 0.32, w: 10.4, h: 0.82,
      text: clipText(slide.title, 65), fontSizePt: 27, bold: true, color: pal.primary, align: 'r'
    }));
    // Subtle hairline divider under header
    shapes.push(pptxShape({
      id: nextIdRef.v++, name: 'HeaderRule', x: 0.65, y: 1.22, w: 12.03, h: 0.025,
      fill: 'CBD5E1', prst: 'rect'
    }));
    // Left-side pill slide counter
    shapes.push(pptxShape({
      id: nextIdRef.v++, name: 'SlideCounter', x: 0.65, y: 0.44, w: 1.25, h: 0.5,
      text: `${slideIndex + 1} / ${totalSlides}`, fontSizePt: 14, bold: true,
      color: 'FFFFFF', fill: pal.primary, align: 'ctr'
    }));
    // Subtle footer
    shapes.push(pptxShape({
      id: nextIdRef.v++, name: 'SlideFooter', x: 0.65, y: 6.92, w: 12.03, h: 0.38,
      text: clipText(slide.footer || 'مدارس سماء عدن الأهلية النموذجية · المنهج اليمني', 80),
      fontSizePt: 12, color: '64748B', align: 'r'
    }));
  }

  function buildSlideXml(slide, slideIndex, totalSlides, pal) {
    const layout = slide.layout || 'bento-cards';
    const isDarkHero = layout === 'hero-cover' || layout === 'spotlight';
    const bgHex = cleanHex(isDarkHero ? pal.primary : pal.bg, 'F8FAFC');
    const shapes = [];
    const animIds = [];
    const nextId = { v: 2 };

    if (layout === 'hero-cover') {
      // Layered geometric background panels
      shapes.push(pptxShape({ id: nextId.v++, name: 'GeoBack1', x: 0, y: 0, w: 4.3, h: 7.5, fill: pal.secondary, prst: 'rect' }));
      shapes.push(pptxShape({ id: nextId.v++, name: 'GeoAccentBar', x: 4.25, y: 0, w: 0.14, h: 7.5, fill: pal.accent, prst: 'rect' }));
      shapes.push(pptxShape({ id: nextId.v++, name: 'GeoOrb', x: 0.75, y: 2.1, w: 2.8, h: 2.8, fill: pal.primary, border: pal.accent, borderPt: 2.5, prst: 'ellipse', text: clipText(slide.emblemText || 'سما AI', 16), fontSizePt: 26, bold: true, color: 'FFFFFF', align: 'ctr' }));
      // Subject / Grade pill
      shapes.push(pptxShape({
        id: nextId.v++, name: 'HeroBadge', x: 6.6, y: 1.25, w: 5.9, h: 0.58,
        text: clipText(slide.tag || 'مدارس سماء عدن · المنهج اليمني', 48), fontSizePt: 16, bold: true,
        color: '0F172A', fill: pal.accent, align: 'ctr'
      }));
      // Prominent Arabic Title
      const titleId = nextId.v++;
      shapes.push(pptxShape({
        id: titleId, name: 'HeroTitle', x: 4.9, y: 2.25, w: 7.6, h: 1.9,
        text: clipText(slide.title, 65), fontSizePt: 38, bold: true, color: 'FFFFFF', align: 'r'
      }));
      // Subtitle
      const subId = nextId.v++;
      shapes.push(pptxShape({
        id: subId, name: 'HeroSub', x: 4.9, y: 4.35, w: 7.6, h: 1.2,
        text: clipText(slide.subtitle || '', 130), fontSizePt: 19, color: 'E2E8F0', align: 'r'
      }));
      animIds.push(subId);
      // School footer
      shapes.push(pptxShape({
        id: nextId.v++, name: 'HeroFooter', x: 4.9, y: 6.35, w: 7.6, h: 0.55,
        text: clipText(slide.footer || 'مدارس سماء عدن الأهلية النموذجية', 60),
        fontSizePt: 15, bold: true, color: pal.accent, align: 'r'
      }));
    } else if (layout === 'asymmetric-split') {
      addStandardSlideHeader(shapes, nextId, slide, slideIndex, totalSlides, pal);
      // Right 40% visual focal block (RTL)
      shapes.push(pptxShape({
        id: nextId.v++, name: 'SplitFocal', x: 8.2, y: 1.65, w: 4.48, h: 4.85,
        fill: pal.primary, border: pal.accent, borderPt: 2,
        paragraphs: [
          { text: clipText(slide.focalTag || 'محور الدرس', 24), sizePt: 15, bold: true, color: pal.accent, align: 'r' },
          { text: clipText(slide.focalTitle || slide.title, 52), sizePt: 24, bold: true, color: 'FFFFFF', align: 'r' },
          { text: clipText(slide.focalBody || '', 135), sizePt: 16, bold: false, color: 'E2E8F0', align: 'r' }
        ]
      }));
      // Left 60% structured cards
      const cards = (slide.cards || []).slice(0, 3);
      cards.forEach((c, idx) => {
        const cy = 1.65 + idx * 1.68;
        const cid = nextId.v++;
        shapes.push(pptxShape({
          id: cid, name: `SplitCard${idx + 1}`, x: 0.65, y: cy, w: 7.2, h: 1.44,
          fill: 'FFFFFF', border: 'CBD5E1', borderPt: 1,
          paragraphs: [
            { text: clipText(c.title || '', 48), sizePt: 18, bold: true, color: pal.primary, align: 'r' },
            { text: clipText(c.body || '', 115), sizePt: 15, bold: false, color: '334155', align: 'r' }
          ]
        }));
        shapes.push(pptxShape({
          id: nextId.v++, name: `SplitAccent${idx + 1}`, x: 7.73, y: cy + 0.14, w: 0.12, h: 1.16,
          fill: idx % 2 === 0 ? pal.secondary : pal.accent, prst: 'rect'
        }));
        animIds.push(cid);
      });
    } else if (layout === 'bento-cards') {
      addStandardSlideHeader(shapes, nextId, slide, slideIndex, totalSlides, pal);
      const cards = (slide.cards || []).slice(0, 3);
      const count = Math.max(1, cards.length);
      const gap = 0.42;
      const totalW = 12.03;
      const cardW = (totalW - gap * (count - 1)) / count;
      const topColors = [pal.primary, pal.secondary, pal.accent];

      cards.forEach((c, i) => {
        const cx = 0.65 + (count - 1 - i) * (cardW + gap); // RTL right-to-left
        const cid = nextId.v++;
        shapes.push(pptxShape({
          id: cid, name: `BentoCard${i + 1}`, x: cx, y: 1.85, w: cardW, h: 4.55,
          fill: 'FFFFFF', border: 'CBD5E1', borderPt: 1, anchor: 't',
          paragraphs: [
            { text: '', sizePt: 12 },
            { text: clipText(c.title || '', 38), sizePt: 20, bold: true, color: pal.primary, align: 'r' },
            { text: clipText(c.body || '', 130), sizePt: 16, bold: false, color: '334155', align: 'r' }
          ]
        }));
        // Top accent bar
        shapes.push(pptxShape({
          id: nextId.v++, name: `BentoTop${i + 1}`, x: cx + 0.08, y: 1.85, w: cardW - 0.16, h: 0.13,
          fill: topColors[i % 3], prst: 'rect'
        }));
        // Circular step number badge
        shapes.push(pptxShape({
          id: nextId.v++, name: `BentoNum${i + 1}`, x: cx + cardW - 0.85, y: 1.56, w: 0.62, h: 0.62,
          fill: topColors[i % 3], prst: 'ellipse', text: `0${i + 1}`, fontSizePt: 15, bold: true, color: 'FFFFFF', align: 'ctr'
        }));
        animIds.push(cid);
      });
    } else if (layout === 'process-flow') {
      addStandardSlideHeader(shapes, nextId, slide, slideIndex, totalSlides, pal);
      const steps = (slide.steps || []).slice(0, 4);
      const count = Math.max(2, steps.length);
      const arrowW = 0.45;
      const totalW = 12.03;
      const nodeW = (totalW - arrowW * (count - 1) - 0.16 * (count - 1)) / count;

      steps.forEach((st, i) => {
        const nx = 0.65 + (count - 1 - i) * (nodeW + arrowW + 0.16); // RTL right -> left
        const nid = nextId.v++;
        shapes.push(pptxShape({
          id: nid, name: `FlowNode${i + 1}`, x: nx, y: 2.35, w: nodeW, h: 3.65,
          fill: 'FFFFFF', border: i === 0 ? pal.accent : pal.secondary, borderPt: 1.8, anchor: 't',
          paragraphs: [
            { text: clipText(st.title || '', 30), sizePt: 18, bold: true, color: pal.primary, align: 'ctr' },
            { text: clipText(st.body || '', 95), sizePt: 14.5, bold: false, color: '334155', align: 'ctr' }
          ]
        }));
        shapes.push(pptxShape({
          id: nextId.v++, name: `FlowCircle${i + 1}`, x: nx + (nodeW - 0.72) / 2, y: 1.92, w: 0.72, h: 0.72,
          fill: i % 2 === 0 ? pal.primary : pal.secondary, prst: 'ellipse',
          text: String(i + 1), fontSizePt: 18, bold: true, color: 'FFFFFF', align: 'ctr'
        }));
        animIds.push(nid);
        if (i < count - 1) {
          shapes.push(pptxShape({
            id: nextId.v++, name: `FlowArrow${i + 1}`, x: nx - arrowW - 0.08, y: 3.9, w: arrowW, h: 0.42,
            fill: pal.accent, prst: 'leftArrow'
          }));
        }
      });
    } else if (layout === 'comparison') {
      addStandardSlideHeader(shapes, nextId, slide, slideIndex, totalSlides, pal);
      const leftCol = slide.leftCol || { title: 'المقارنة (ب)', points: [] };
      const rightCol = slide.rightCol || { title: 'المقارنة (أ)', points: [] };

      // Right Column (RTL first)
      shapes.push(pptxShape({
        id: nextId.v++, name: 'CmpRightHead', x: 7.0, y: 1.65, w: 5.68, h: 0.74,
        fill: pal.primary, text: clipText(rightCol.title, 42), fontSizePt: 20, bold: true, color: 'FFFFFF', align: 'ctr'
      }));
      const rBodyId = nextId.v++;
      shapes.push(pptxShape({
        id: rBodyId, name: 'CmpRightBody', x: 7.0, y: 2.52, w: 5.68, h: 3.95,
        fill: 'FFFFFF', border: pal.primary, borderPt: 1.2, anchor: 't',
        paragraphs: (rightCol.points || []).slice(0, 4).map((p) => ({ text: `• ${clipText(p, 78)}`, sizePt: 16, color: '1E293B', align: 'r' }))
      }));
      animIds.push(rBodyId);

      // Left Column (RTL second)
      shapes.push(pptxShape({
        id: nextId.v++, name: 'CmpLeftHead', x: 0.65, y: 1.65, w: 5.68, h: 0.74,
        fill: pal.secondary, text: clipText(leftCol.title, 42), fontSizePt: 20, bold: true, color: 'FFFFFF', align: 'ctr'
      }));
      const lBodyId = nextId.v++;
      shapes.push(pptxShape({
        id: lBodyId, name: 'CmpLeftBody', x: 0.65, y: 2.52, w: 5.68, h: 3.95,
        fill: 'FFFFFF', border: pal.secondary, borderPt: 1.2, anchor: 't',
        paragraphs: (leftCol.points || []).slice(0, 4).map((p) => ({ text: `• ${clipText(p, 78)}`, sizePt: 16, color: '1E293B', align: 'r' }))
      }));
      animIds.push(lBodyId);

      // Center VS pill
      shapes.push(pptxShape({
        id: nextId.v++, name: 'CmpDivider', x: 6.26, y: 3.85, w: 0.82, h: 0.82,
        fill: pal.accent, prst: 'ellipse', text: 'مقابل', fontSizePt: 13, bold: true, color: '0F172A', align: 'ctr'
      }));
    } else if (layout === 'spotlight') {
      // Generous breathing space dark spotlight slide
      shapes.push(pptxShape({ id: nextId.v++, name: 'SpotTop', x: 0, y: 0, w: 13.333, h: 0.14, fill: pal.accent, prst: 'rect' }));
      shapes.push(pptxShape({
        id: nextId.v++, name: 'SpotTag', x: 4.1, y: 1.15, w: 5.1, h: 0.56,
        fill: pal.accent, text: clipText(slide.tag || 'الفكرة المحورية في الدرس', 36), fontSizePt: 16, bold: true, color: '0F172A', align: 'ctr'
      }));
      const mainId = nextId.v++;
      shapes.push(pptxShape({
        id: mainId, name: 'SpotHeroCard', x: 1.35, y: 2.1, w: 10.63, h: 2.75,
        fill: pal.secondary, border: pal.accent, borderPt: 2,
        paragraphs: [
          { text: clipText(slide.bigFact || slide.title, 70), sizePt: 30, bold: true, color: 'FFFFFF', align: 'ctr' },
          { text: clipText(slide.detail || '', 140), sizePt: 18, bold: false, color: 'E2E8F0', align: 'ctr' }
        ]
      }));
      animIds.push(mainId);
      shapes.push(pptxShape({
        id: nextId.v++, name: 'SpotNote', x: 1.8, y: 5.35, w: 9.73, h: 0.85,
        fill: pal.primary, border: pal.accent, borderPt: 1,
        text: clipText(slide.takeaway || '', 110), fontSizePt: 16, color: 'F8FAFC', align: 'ctr'
      }));
      shapes.push(pptxShape({
        id: nextId.v++, name: 'SpotFooter', x: 0.65, y: 6.88, w: 12.03, h: 0.4,
        text: clipText(slide.footer || '', 80), fontSizePt: 12, color: 'CBD5E1', align: 'r'
      }));
    } else if (layout === 'quiz-2x2') {
      addStandardSlideHeader(shapes, nextId, slide, slideIndex, totalSlides, pal);
      // Question Banner
      const qId = nextId.v++;
      shapes.push(pptxShape({
        id: qId, name: 'QuizQuestion', x: 0.65, y: 1.5, w: 12.03, h: 1.25,
        fill: pal.primary, text: clipText(slide.question || '', 115), fontSizePt: 21, bold: true, color: 'FFFFFF', align: 'r'
      }));
      animIds.push(qId);

      // 2x2 Color-coded Options Grid
      const opts = (slide.options || []).slice(0, 4);
      const optColors = [pal.secondary, '2563EB', 'D97706', '059669'];
      const letters = ['أ', 'ب', 'ج', 'د'];
      opts.forEach((optText, i) => {
        const row = Math.floor(i / 2);
        const col = i % 2; // 0 = right, 1 = left (RTL)
        const ox = col === 0 ? 6.85 : 0.65;
        const oy = 3.0 + row * 1.38;
        const oid = nextId.v++;
        shapes.push(pptxShape({
          id: oid, name: `QuizOpt${i + 1}`, x: ox, y: oy, w: 5.83, h: 1.15,
          fill: 'FFFFFF', border: optColors[i], borderPt: 1.8,
          text: `${letters[i]})  ${clipText(optText, 58)}`, fontSizePt: 17, bold: true, color: '0F172A', align: 'r'
        }));
        animIds.push(oid);
      });

      // Click-revealed Answer Banner
      if (slide.answer) {
        const ansId = nextId.v++;
        shapes.push(pptxShape({
          id: ansId, name: 'QuizAnswer', x: 0.65, y: 5.85, w: 12.03, h: 0.85,
          fill: '15803D', text: `الإجابة الصحيحة: ${clipText(slide.answer, 95)}`, fontSizePt: 17, bold: true, color: 'FFFFFF', align: 'ctr'
        }));
        animIds.push(ansId);
      }
    } else {
      // visual-recap (default 8th layout)
      addStandardSlideHeader(shapes, nextId, slide, slideIndex, totalSlides, pal);
      const points = (slide.points || slide.items || []).slice(0, 3);
      points.forEach((pt, idx) => {
        const pid = nextId.v++;
        shapes.push(pptxShape({
          id: pid, name: `RecapRow${idx + 1}`, x: 0.65, y: 1.62 + idx * 1.15, w: 12.03, h: 0.96,
          fill: 'FFFFFF', border: 'CBD5E1', borderPt: 1,
          text: `✔  ${clipText(pt, 105)}`, fontSizePt: 17.5, bold: false, color: '1E293B', align: 'r'
        }));
        animIds.push(pid);
      });
      // Exit Ticket Golden Callout
      const exId = nextId.v++;
      shapes.push(pptxShape({
        id: exId, name: 'ExitTicket', x: 0.65, y: 5.25, w: 12.03, h: 1.32,
        fill: pal.primary, border: pal.accent, borderPt: 2,
        paragraphs: [
          { text: 'بطاقة الخروج والواجب المنزلي', sizePt: 16, bold: true, color: pal.accent, align: 'r' },
          { text: clipText(slide.exitTicket || '', 130), sizePt: 16, bold: false, color: 'FFFFFF', align: 'r' }
        ]
      }));
      animIds.push(exId);
    }

    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"
       xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"
       xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:cSld>
    <p:bg><p:bgPr><a:solidFill><a:srgbClr val="${bgHex}"/></a:solidFill><a:effectLst/></p:bgPr></p:bg>
    <p:spTree>
      <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
      <p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>
      ${shapes.join('\n')}
    </p:spTree>
  </p:cSld>
  <p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr>
  ${pptxTimingXml(animIds, 420)}
</p:sld>`;
  }

  function buildPptxBytes(deckSpec) {
    const slides = deckSpec.slides || [];
    const palette = Object.assign({
      primary: '#163A5F',
      secondary: '#0D9488',
      accent: '#B88A2E',
      bg: '#FAF8F5'
    }, deckSpec.palette || {});

    const entries = [];
    const slideOverrides = [];
    const presRels = [
      '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster" Target="slideMasters/slideMaster1.xml"/>'
    ];
    const sldIdLst = [];

    slides.forEach((s, idx) => {
      const n = idx + 1;
      const rId = `rId${n + 1}`;
      slideOverrides.push(`<Override PartName="/ppt/slides/slide${n}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>`);
      presRels.push(`<Relationship Id="${rId}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide${n}.xml"/>`);
      sldIdLst.push(`<p:sldId id="${256 + idx}" r:id="${rId}"/>`);

      entries.push({ name: `ppt/slides/slide${n}.xml`, data: buildSlideXml(s, idx, slides.length, palette) });
      entries.push({
        name: `ppt/slides/_rels/slide${n}.xml.rels`,
        data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/>
</Relationships>`
      });
    });

    const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>
  <Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideMaster+xml"/>
  <Override PartName="/ppt/slideLayouts/slideLayout1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideLayout+xml"/>
  <Override PartName="/ppt/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/>
  ${slideOverrides.join('\n  ')}
</Types>`;

    const rootRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/>
</Relationships>`;

    const presentationXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:presentation xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"
                xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"
                xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" rtl="1">
  <p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst>
  <p:sldIdLst>${sldIdLst.join('')}</p:sldIdLst>
  <p:sldSz cx="12192000" cy="6858000"/>
  <p:notesSz cx="6858000" cy="9144000"/>
</p:presentation>`;

    const presentationRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  ${presRels.join('\n  ')}
</Relationships>`;

    const slideMasterXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sldMaster xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"
             xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"
             xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr></p:spTree></p:cSld>
  <p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/>
  <p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst>
</p:sldMaster>`;

    const slideMasterRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/theme" Target="../theme/theme1.xml"/>
</Relationships>`;

    const slideLayoutXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sldLayout xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"
             xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"
             xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" type="blank" preserve="1">
  <p:cSld name="Blank"><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr></p:spTree></p:cSld>
  <p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr>
</p:sldLayout>`;

    const slideLayoutRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster" Target="../slideMasters/slideMaster1.xml"/>
</Relationships>`;

    const themeXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="SamaAdenProTheme">
  <a:themeElements>
    <a:clrScheme name="SamaPro">
      <a:dk1><a:srgbClr val="0F172A"/></a:dk1><a:lt1><a:srgbClr val="FFFFFF"/></a:lt1>
      <a:dk2><a:srgbClr val="${cleanHex(palette.primary)}"/></a:dk2><a:lt2><a:srgbClr val="${cleanHex(palette.bg)}"/></a:lt2>
      <a:accent1><a:srgbClr val="${cleanHex(palette.primary)}"/></a:accent1><a:accent2><a:srgbClr val="${cleanHex(palette.accent)}"/></a:accent2>
      <a:accent3><a:srgbClr val="${cleanHex(palette.secondary)}"/></a:accent3><a:accent4><a:srgbClr val="2563EB"/></a:accent4>
      <a:accent5><a:srgbClr val="059669"/></a:accent5><a:accent6><a:srgbClr val="E11D48"/></a:accent6>
      <a:hlink><a:srgbClr val="0284C7"/></a:hlink><a:folHlink><a:srgbClr val="163A5F"/></a:folHlink>
    </a:clrScheme>
    <a:fontScheme name="CairoArabic">
      <a:majorFont><a:latin typeface="Cairo"/><a:ea typeface=""/><a:cs typeface="Cairo"/></a:majorFont>
      <a:minorFont><a:latin typeface="Cairo"/><a:ea typeface=""/><a:cs typeface="Cairo"/></a:minorFont>
    </a:fontScheme>
    <a:fmtScheme name="Modern">
      <a:fillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:fillStyleLst>
      <a:lnStyleLst><a:ln w="9525"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln><a:ln w="9525"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln><a:ln w="9525"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln></a:lnStyleLst>
      <a:effectStyleLst><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle></a:effectStyleLst>
      <a:bgFillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:bgFillStyleLst>
    </a:fmtScheme>
  </a:themeElements>
</a:theme>`;

    entries.unshift(
      { name: '[Content_Types].xml', data: contentTypes },
      { name: '_rels/.rels', data: rootRels },
      { name: 'ppt/presentation.xml', data: presentationXml },
      { name: 'ppt/_rels/presentation.xml.rels', data: presentationRels },
      { name: 'ppt/slideMasters/slideMaster1.xml', data: slideMasterXml },
      { name: 'ppt/slideMasters/_rels/slideMaster1.xml.rels', data: slideMasterRels },
      { name: 'ppt/slideLayouts/slideLayout1.xml', data: slideLayoutXml },
      { name: 'ppt/slideLayouts/_rels/slideLayout1.xml.rels', data: slideLayoutRels },
      { name: 'ppt/theme/theme1.xml', data: themeXml }
    );

    return createZipBytes(entries);
  }

  global.OpenXmlBuilder = {
    createZipBytes,
    bytesToBase64,
    buildDocxBytes,
    buildPptxBytes
  };
})(window);
