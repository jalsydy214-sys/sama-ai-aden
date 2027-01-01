/**
 * Zero-dependency OpenXML ZIP Archiver + Arabic RTL DOCX & Animated PPTX Builders
 * Works 100% offline in the browser with no Python/Node dependencies.
 */
(function (global) {
  const encoder = new TextEncoder();

  // Precompute CRC32 table
  const CRC_TABLE = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    CRC_TABLE[i] = c >>> 0;
  }

  function crc32(bytes) {
    let crc = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) {
      crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
    }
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

  function createZipBytes(entries) {
    const localParts = [];
    const centralParts = [];
    let offset = 0;

    for (const entry of entries) {
      const nameBytes = encoder.encode(entry.name);
      const dataBytes = typeof entry.data === 'string' ? encoder.encode(entry.data) : entry.data;
      const crc = crc32(dataBytes);
      const size = dataBytes.length;

      // Local file header (30 bytes + name)
      const localHeader = new Uint8Array(30 + nameBytes.length);
      const lv = new DataView(localHeader.buffer);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true);           // version needed
      lv.setUint16(6, 0x0800, true);       // UTF-8 filename flag
      lv.setUint16(8, 0, true);            // compression: store
      lv.setUint16(10, 0, true);           // mod time
      lv.setUint16(12, 0x5421, true);      // mod date
      lv.setUint32(14, crc, true);
      lv.setUint32(18, size, true);
      lv.setUint32(22, size, true);
      lv.setUint16(26, nameBytes.length, true);
      lv.setUint16(28, 0, true);
      localHeader.set(nameBytes, 30);

      localParts.push(localHeader, dataBytes);

      // Central directory header (46 bytes + name)
      const centralHeader = new Uint8Array(46 + nameBytes.length);
      const cv = new DataView(centralHeader.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);           // version made by
      cv.setUint16(6, 20, true);           // version needed
      cv.setUint16(8, 0x0800, true);       // UTF-8 flag
      cv.setUint16(10, 0, true);           // store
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

  // ==================== ARABIC RTL DOCX BUILDER ====================
  function docxParagraph(text, opts = {}) {
    const sizeHalfPt = (opts.sizePt || 12) * 2;
    const color = (opts.color || '16242B').replace('#', '');
    const boldXml = opts.bold ? '<w:b/><w:bCs/>' : '';
    const align = opts.align || 'right';
    const spaceBefore = opts.spaceBefore != null ? opts.spaceBefore : 80;
    const spaceAfter = opts.spaceAfter != null ? opts.spaceAfter : 100;
    const shading = opts.fill ? `<w:shd w:val="clear" w:color="auto" w:fill="${opts.fill.replace('#', '')}"/>` : '';
    const borderBottom = opts.borderBottom
      ? `<w:pBdr><w:bottom w:val="single" w:sz="12" w:space="4" w:color="${opts.borderBottom.replace('#', '')}"/></w:pBdr>`
      : '';

    return `<w:p>
      <w:pPr>
        <w:bidi/>
        <w:jc w:val="${align}"/>
        <w:spacing w:before="${spaceBefore}" w:after="${spaceAfter}" w:line="300" w:lineRule="auto"/>
        ${shading}
        ${borderBottom}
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

  function docxTable(headers, rows, headerFill = '0B63B8') {
    const colCount = headers.length;
    const colWidth = Math.floor(9600 / colCount);
    const gridXml = headers.map(() => `<w:gridCol w:w="${colWidth}"/>`).join('');

    const headerCells = headers.map((h) => `
      <w:tc>
        <w:tcPr>
          <w:tcW w:w="${colWidth}" w:type="dxa"/>
          <w:shd w:val="clear" w:color="auto" w:fill="${headerFill}"/>
          <w:tcMar><w:top w:w="100" w:type="dxa"/><w:bottom w:w="100" w:type="dxa"/><w:left w:w="120" w:type="dxa"/><w:right w:w="120" w:type="dxa"/></w:tcMar>
        </w:tcPr>
        ${docxParagraph(h, { bold: true, color: 'FFFFFF', sizePt: 11, spaceBefore: 20, spaceAfter: 20 })}
      </w:tc>`).join('');

    const bodyRows = rows.map((row, idx) => {
      const fill = idx % 2 === 1 ? 'F4F8FA' : 'FFFFFF';
      const cells = row.map((cell) => `
        <w:tc>
          <w:tcPr>
            <w:tcW w:w="${colWidth}" w:type="dxa"/>
            <w:shd w:val="clear" w:color="auto" w:fill="${fill}"/>
            <w:tcMar><w:top w:w="90" w:type="dxa"/><w:bottom w:w="90" w:type="dxa"/><w:left w:w="120" w:type="dxa"/><w:right w:w="120" w:type="dxa"/></w:tcMar>
          </w:tcPr>
          ${docxParagraph(cell, { sizePt: 10.5, spaceBefore: 20, spaceAfter: 20 })}
        </w:tc>`).join('');
      return `<w:tr>${cells}</w:tr>`;
    }).join('');

    return `<w:tbl>
      <w:tblPr>
        <w:bidiVisual/>
        <w:tblW w:w="9600" w:type="dxa"/>
        <w:jc w:val="center"/>
        <w:tblBorders>
          <w:top w:val="single" w:sz="6" w:space="0" w:color="C5D6DD"/>
          <w:bottom w:val="single" w:sz="6" w:space="0" w:color="C5D6DD"/>
          <w:left w:val="single" w:sz="6" w:space="0" w:color="C5D6DD"/>
          <w:right w:val="single" w:sz="6" w:space="0" w:color="C5D6DD"/>
          <w:insideH w:val="single" w:sz="4" w:space="0" w:color="D7E2E7"/>
          <w:insideV w:val="single" w:sz="4" w:space="0" w:color="D7E2E7"/>
        </w:tblBorders>
      </w:tblPr>
      <w:tblGrid>${gridXml}</w:tblGrid>
      <w:tr><w:trPr><w:tblHeader/></w:trPr>${headerCells}</w:tr>
      ${bodyRows}
    </w:tbl>`;
  }

  function buildDocxBytes(docSpec) {
    const blocks = [];
    blocks.push(docxParagraph(docSpec.title || 'مستند تعليمي', {
      bold: true, sizePt: 18, color: 'FFFFFF', fill: '0B63B8', align: 'center', spaceBefore: 60, spaceAfter: 60
    }));
    if (docSpec.subtitle) {
      blocks.push(docxParagraph(docSpec.subtitle, {
        bold: true, sizePt: 11, color: '0B63B8', fill: 'E8F5FE', align: 'center', spaceBefore: 0, spaceAfter: 140
      }));
    }

    for (const sec of (docSpec.sections || [])) {
      if (sec.heading) {
        blocks.push(docxParagraph(sec.heading, {
          bold: true, sizePt: 14, color: '0B63B8', borderBottom: 'F7941D', spaceBefore: 200, spaceAfter: 100
        }));
      }
      if (sec.paragraphs) {
        for (const p of sec.paragraphs) {
          blocks.push(docxParagraph(p, { sizePt: 11.5 }));
        }
      }
      if (sec.bullets) {
        for (const b of sec.bullets) {
          blocks.push(docxParagraph(`• ${b}`, { sizePt: 11.5, spaceBefore: 40, spaceAfter: 60 }));
        }
      }
      if (sec.table) {
        blocks.push(docxTable(sec.table.headers, sec.table.rows, sec.table.headerFill || '0F4C5C'));
        blocks.push(docxParagraph('', { sizePt: 6, spaceBefore: 40, spaceAfter: 40 }));
      }
    }

    const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    ${blocks.join('\n')}
    <w:sectPr>
      <w:pgSz w:w="11906" w:h="16838"/>
      <w:pgMar w:top="1000" w:right="1000" w:bottom="1000" w:left="1000" w:header="500" w:footer="500" w:gutter="0"/>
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
        <w:sz w:val="24"/>
        <w:szCs w:val="24"/>
        <w:rtl/>
        <w:lang w:val="en-US" w:bidi="ar-YE"/>
      </w:rPr>
    </w:rPrDefault>
    <w:pPrDefault>
      <w:pPr><w:bidi/><w:jc w:val="right"/></w:pPr>
    </w:pPrDefault>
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

  // ==================== ARABIC RTL ANIMATED PPTX BUILDER ====================
  // 1 inch = 914400 EMU; 16:9 widescreen = 13.333in x 7.5in = 12192000 x 6858000 EMU
  function inches(val) { return Math.round(val * 914400); }

  function pptxShape({ id, name, x, y, w, h, text, fontSizePt = 22, bold = false, color = '16242B', fill = null, border = null, align = 'r', prst = 'roundRect' }) {
    const fillXml = fill
      ? `<a:solidFill><a:srgbClr val="${fill.replace('#', '')}"/></a:solidFill>`
      : '<a:noFill/>';
    const lnXml = border
      ? `<a:ln w="19050"><a:solidFill><a:srgbClr val="${border.replace('#', '')}"/></a:solidFill></a:ln>`
      : '<a:ln><a:noFill/></a:ln>';

    const lines = String(text || '').split('\n');
    const parasXml = lines.map((line) => `
      <a:p>
        <a:pPr algn="${align}" rtl="1"/>
        <a:r>
          <a:rPr lang="ar-YE" sz="${Math.round(fontSizePt * 100)}" b="${bold ? '1' : '0'}" dirty="0">
            <a:solidFill><a:srgbClr val="${color.replace('#', '')}"/></a:solidFill>
            <a:latin typeface="Cairo"/>
            <a:cs typeface="Cairo"/>
          </a:rPr>
          <a:t>${escapeXml(line)}</a:t>
        </a:r>
      </a:p>`).join('');

    return `<p:sp>
      <p:nvSpPr>
        <p:cNvPr id="${id}" name="${escapeXml(name || ('Shape ' + id))}"/>
        <p:cNvSpPr/>
        <p:nvPr/>
      </p:nvSpPr>
      <p:spPr>
        <a:xfrm><a:off x="${inches(x)}" y="${inches(y)}"/><a:ext cx="${inches(w)}" cy="${inches(h)}"/></a:xfrm>
        <a:prstGeom prst="${prst}"><a:avLst/></a:prstGeom>
        ${fillXml}
        ${lnXml}
      </p:spPr>
      <p:txBody>
        <a:bodyPr wrap="square" rtlCol="1" lIns="160000" tIns="110000" rIns="160000" bIns="110000" anchor="ctr"/>
        <a:lstStyle/>
        ${parasXml}
      </p:txBody>
    </p:sp>`;
  }

  function pptxTimingXml(shapeIds, durationMs = 450) {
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

  function buildSlideXml(slide, slideIndex, totalSlides, palette) {
    const isCover = slide.layout === 'cover';
    const bgHex = (isCover ? palette.primary : palette.bg).replace('#', '');
    const shapes = [];
    const animIds = [];
    let nextId = 2;

    if (isCover) {
      // Gold accent top bar
      shapes.push(pptxShape({
        id: nextId++, name: 'AccentBar', x: 0.7, y: 0.65, w: 11.93, h: 0.14,
        text: '', fill: palette.accent, prst: 'rect'
      }));
      // Tagline badge
      shapes.push(pptxShape({
        id: nextId++, name: 'Badge', x: 3.2, y: 1.25, w: 6.9, h: 0.65,
        text: slide.tag || 'المنهج اليمني المعتمد — عدن', fontSizePt: 20, bold: true,
        color: '132830', fill: palette.accent, align: 'ctr'
      }));
      // Main title
      const titleId = nextId++;
      shapes.push(pptxShape({
        id: titleId, name: 'CoverTitle', x: 0.8, y: 2.35, w: 11.73, h: 1.65,
        text: slide.title, fontSizePt: 40, bold: true, color: 'FFFFFF', align: 'ctr'
      }));
      // Subtitle
      const subId = nextId++;
      shapes.push(pptxShape({
        id: subId, name: 'CoverSubtitle', x: 1.2, y: 4.3, w: 10.9, h: 1.3,
        text: slide.subtitle || '', fontSizePt: 24, bold: false, color: 'E3F2F5', align: 'ctr'
      }));
      animIds.push(subId);
      // Footer
      shapes.push(pptxShape({
        id: nextId++, name: 'Footer', x: 0.8, y: 6.45, w: 11.73, h: 0.55,
        text: slide.footer || '', fontSizePt: 18, color: 'F6D58E', align: 'ctr'
      }));
    } else {
      // Header bar
      shapes.push(pptxShape({
        id: nextId++, name: 'HeaderBar', x: 0, y: 0, w: 13.333, h: 1.35,
        text: '', fill: palette.primary, prst: 'rect'
      }));
      shapes.push(pptxShape({
        id: nextId++, name: 'HeaderTitle', x: 0.6, y: 0.2, w: 10.8, h: 0.95,
        text: slide.title, fontSizePt: 32, bold: true, color: 'FFFFFF', align: 'r'
      }));
      shapes.push(pptxShape({
        id: nextId++, name: 'SlideBadge', x: 0.5, y: 0.35, w: 1.5, h: 0.6,
        text: `${slideIndex + 1} / ${totalSlides}`, fontSizePt: 18, bold: true,
        color: '132830', fill: palette.accent, align: 'ctr'
      }));

      const items = slide.items || [];
      if (slide.layout === 'cards' && items.length >= 2) {
        const count = Math.min(items.length, 3);
        const gap = 0.35;
        const totalW = 12.1;
        const cardW = (totalW - gap * (count - 1)) / count;
        for (let i = 0; i < count; i++) {
          const cid = nextId++;
          // RTL order: right to left
          const cardX = 0.62 + (count - 1 - i) * (cardW + gap);
          shapes.push(pptxShape({
            id: cid, name: `Card${i + 1}`, x: cardX, y: 1.9, w: cardW, h: 4.5,
            text: items[i], fontSizePt: 22, bold: false, color: '16242B',
            fill: i === 0 ? 'EEF8F2' : (i === 1 ? 'EEF5FB' : 'FDF5E6'),
            border: palette.primaryLight, align: 'r'
          }));
          animIds.push(cid);
        }
      } else if (slide.layout === 'qa') {
        const qId = nextId++;
        shapes.push(pptxShape({
          id: qId, name: 'QuestionBox', x: 0.8, y: 1.85, w: 11.73, h: 1.85,
          text: `❓ ${items[0] || ''}`, fontSizePt: 26, bold: true, color: '0F4C5C',
          fill: 'E3F2F5', border: palette.primary, align: 'r'
        }));
        animIds.push(qId);

        if (items[1]) {
          const hintId = nextId++;
          shapes.push(pptxShape({
            id: hintId, name: 'HintBox', x: 0.8, y: 3.95, w: 11.73, h: 1.0,
            text: `💡 ${items[1]}`, fontSizePt: 21, bold: false, color: '7A4D09',
            fill: 'FDF3E1', border: palette.accent, align: 'r'
          }));
          animIds.push(hintId);
        }

        if (items[2]) {
          const ansId = nextId++;
          shapes.push(pptxShape({
            id: ansId, name: 'AnswerBox', x: 0.8, y: 5.2, w: 11.73, h: 1.35,
            text: `✅ ${items[2]}`, fontSizePt: 23, bold: true, color: 'FFFFFF',
            fill: '1B8A5A', align: 'r'
          }));
          animIds.push(ansId);
        }
      } else {
        const count = Math.min(items.length, 4);
        const startY = 1.75;
        const rowH = count <= 3 ? 1.45 : 1.15;
        for (let i = 0; i < count; i++) {
          const bid = nextId++;
          shapes.push(pptxShape({
            id: bid, name: `Bullet${i + 1}`, x: 0.75, y: startY + i * (rowH + 0.16), w: 11.83, h: rowH,
            text: items[i], fontSizePt: count <= 3 ? 23 : 20, bold: false, color: '16242B',
            fill: i % 2 === 0 ? 'FFFFFF' : 'EDF5F7', border: 'C6D8DF', align: 'r'
          }));
          animIds.push(bid);
        }
      }

      // Footer strip
      shapes.push(pptxShape({
        id: nextId++, name: 'SlideFooter', x: 0.6, y: 6.85, w: 12.13, h: 0.45,
        text: slide.footer || 'مساعد المعلم الذكي — المنهج اليمني (عدن)',
        fontSizePt: 14, color: '526570', align: 'r'
      }));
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
  ${pptxTimingXml(animIds, 450)}
</p:sld>`;
  }

  function buildPptxBytes(deckSpec) {
    const slides = deckSpec.slides || [];
    const palette = deckSpec.palette || {
      primary: '#0B63B8',
      primaryLight: '#38B6F0',
      accent: '#F7941D',
      bg: '#F2F9FE'
    };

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

      entries.push({
        name: `ppt/slides/slide${n}.xml`,
        data: buildSlideXml(s, idx, slides.length, palette)
      });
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
  <p:cSld>
    <p:spTree>
      <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
      <p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>
    </p:spTree>
  </p:cSld>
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
  <p:cSld name="Blank">
    <p:spTree>
      <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
      <p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>
    </p:spTree>
  </p:cSld>
  <p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr>
</p:sldLayout>`;

    const slideLayoutRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster" Target="../slideMasters/slideMaster1.xml"/>
</Relationships>`;

    const themeXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="YemenAdenTheme">
  <a:themeElements>
    <a:clrScheme name="Aden">
      <a:dk1><a:srgbClr val="16242B"/></a:dk1><a:lt1><a:srgbClr val="FFFFFF"/></a:lt1>
      <a:dk2><a:srgbClr val="0F4C5C"/></a:dk2><a:lt2><a:srgbClr val="F4F7F8"/></a:lt2>
      <a:accent1><a:srgbClr val="0F4C5C"/></a:accent1><a:accent2><a:srgbClr val="E09F3E"/></a:accent2>
      <a:accent3><a:srgbClr val="1B8A5A"/></a:accent3><a:accent4><a:srgbClr val="1565C0"/></a:accent4>
      <a:accent5><a:srgbClr val="1B7A8C"/></a:accent5><a:accent6><a:srgbClr val="C62828"/></a:accent6>
      <a:hlink><a:srgbClr val="1565C0"/></a:hlink><a:folHlink><a:srgbClr val="0F4C5C"/></a:folHlink>
    </a:clrScheme>
    <a:fontScheme name="ArabicClean">
      <a:majorFont><a:latin typeface="Cairo"/><a:ea typeface=""/><a:cs typeface="Cairo"/></a:majorFont>
      <a:minorFont><a:latin typeface="Cairo"/><a:ea typeface=""/><a:cs typeface="Cairo"/></a:minorFont>
    </a:fontScheme>
    <a:fmtScheme name="Simple">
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
