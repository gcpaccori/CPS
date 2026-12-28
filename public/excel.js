// Arma el Excel para la clínica en el navegador, sin librerías: un .xlsx es un ZIP con XML dentro.
(() => {
  'use strict'
  const xml = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
  const letra = n => (n >= 26 ? letra(Math.floor(n / 26) - 1) : '') + String.fromCharCode(65 + n % 26)
  const CABEZA = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
  // Estilos: 0 normal, 1 título, 2 columna obligatoria, 3 columna opcional, 4 explicación, 5 texto para llenar, 6 número para llenar, 7 texto con saltos.
  const ESTILOS = CABEZA + `<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<fonts count="5"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="16"/><color rgb="FF103F49"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FF103F49"/><name val="Calibri"/></font><font><i/><sz val="10"/><color rgb="FF52645D"/><name val="Calibri"/></font></fonts>
<fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF103F49"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFD9E6E3"/></patternFill></fill></fills>
<borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs>
<cellXfs count="8"><xf/><xf fontId="1" applyFont="1"/><xf fontId="2" fillId="2" applyFont="1" applyFill="1"/><xf fontId="3" fillId="3" applyFont="1" applyFill="1"/><xf fontId="4" applyFont="1" applyAlignment="1"><alignment wrapText="1" vertical="top"/></xf><xf numFmtId="49" applyNumberFormat="1"/><xf/><xf applyAlignment="1"><alignment wrapText="1" vertical="top"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
</styleSheet>`
  // Lo demás se guarda como texto: así no se pierden los ceros de un RUC, un CCI o un código.
  const NUMERO = /^(cantidad|precio|costo|total|importe|igv|adelanto_|velocidad|alcance|pagado|gasto|porcentaje|descuento|impuesto|cobertura|tipo_cambio|contenido$|dias|mora_|rechazadas|solicitado|entregado|usado|devuelto|puesto|atenciones$|linea)/

  const hoja = (filas, anchos, extra = '') => CABEZA + `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">${extra}<cols>${anchos.map(([w, s = 0], i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" style="${s}" customWidth="1"/>`).join('')}</cols><sheetData>${
    filas.map((f, r) => `<row r="${r + 1}">${f.map(([t, s], c) => `<c r="${letra(c)}${r + 1}" s="${s}" t="inlineStr"><is><t xml:space="preserve">${xml(t)}</t></is></c>`).join('')}</row>`).join('')}</sheetData></worksheet>`

  function hojas(pedidos) {
    const tablas = pedidos.flatMap(p => p.tablas.map(t => ({ p, t, nombre: t.hoja || p.hoja })))
    const guia = [
      [['Datos para los sistemas y las webs', 1]], [],
      ...['Cada hoja se llena una sola vez, aunque la usen varios sistemas.', 'En cada hoja, la fila 1 es la columna y la fila 2 la explica. Llenen desde la fila 3.', 'Las columnas de color oscuro son obligatorias. Lo que no tengan, déjenlo vacío.',
        'Usen el mismo código de producto, el mismo RUC y el mismo nombre de seguro en todas las hojas.', 'Fechas como 2026-12-31. Precios sin IGV.', 'No incluyan nombres, documentos, teléfonos ni historias que identifiquen a un paciente.', 'Si su sistema ya exporta estos datos, basta esa exportación.'].map(t => [[t, 0]]), [],
      ['Hoja', 'Quién la llena', 'Qué va'].map(t => [t, 2]),
      ...tablas.map(({ p, t, nombre }) => [[nombre, 7], [p.area + (p.confirmado ? '' : ' (por confirmar)'), 7], [[t.nombre && t.nombre + '.', p.pide, p.formato].filter(Boolean).join(' '), 7]]),
      ...pedidos.filter(p => !p.tablas.length).map(p => [['Archivo aparte', 7], [p.area + (p.confirmado ? '' : ' (por confirmar)'), 7], [`${p.nombre}. ${p.pide} ${p.formato || ''}`, 7]])
    ]
    return [['Cómo llenarlo', hoja(guia, [[28], [38], [95]])]].concat(tablas.map(({ t, nombre }) => [nombre, hoja(
      [t.campos.map(c => [c[0], c[3] ? 2 : 3]), t.campos.map(c => [c[1], 4]), ...(t.filas || []).map(f => f.map(v => [v, 7]))],
      t.campos.map((c, i) => [t.filas ? (i === 1 ? 70 : 34) : Math.max(18, c[0].length + 4), t.filas ? 7 : NUMERO.test(c[0]) ? 6 : 5]),
      '<sheetViews><sheetView workbookViewId="0"><pane ySplit="2" topLeftCell="A3" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>')]))
  }

  const TABLA = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n >>> 0 })
  const crc = b => { let c = ~0; for (const x of b) c = TABLA[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0 }
  function zip(archivos) {
    const partes = [], indice = [], u = new TextEncoder()
    let pos = 0
    const cab = (firma, largo, campos) => { const d = new DataView(new ArrayBuffer(largo)); d.setUint32(0, firma, true); for (const [en, v, n] of campos) n === 4 ? d.setUint32(en, v, true) : d.setUint16(en, v, true); return new Uint8Array(d.buffer) }
    for (const [nombre, texto] of archivos) {
      const n = u.encode(nombre), b = u.encode(texto), c = crc(b)
      // 0x0800: nombres en UTF-8. 0x21: 1 de enero de 1980, la fecha mínima de un ZIP.
      const local = cab(0x04034b50, 30, [[4, 20], [6, 0x0800], [12, 0x21], [14, c, 4], [18, b.length, 4], [22, b.length, 4], [26, n.length]])
      indice.push(cab(0x02014b50, 46, [[4, 20], [6, 20], [8, 0x0800], [14, 0x21], [16, c, 4], [20, b.length, 4], [24, b.length, 4], [28, n.length], [42, pos, 4]]), n)
      partes.push(local, n, b); pos += 30 + n.length + b.length
    }
    const largo = indice.reduce((s, x) => s + x.length, 0)
    return [...partes, ...indice, cab(0x06054b50, 22, [[8, archivos.length], [10, archivos.length], [12, largo, 4], [16, pos, 4]])]
  }

  function crearExcel(pedidos) {
    const h = hojas(pedidos), R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', P = 'http://schemas.openxmlformats.org/package/2006'
    const tipo = 'application/vnd.openxmlformats-officedocument.spreadsheetml.'
    return zip([
      ['[Content_Types].xml', CABEZA + `<Types xmlns="${P}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${tipo}sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${tipo}styles+xml"/>${h.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="${tipo}worksheet+xml"/>`).join('')}</Types>`],
      ['_rels/.rels', CABEZA + `<Relationships xmlns="${P}/relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
      ['xl/workbook.xml', CABEZA + `<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="${R}"><sheets>${h.map(([n], i) => `<sheet name="${xml(n)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`],
      ['xl/_rels/workbook.xml.rels', CABEZA + `<Relationships xmlns="${P}/relationships">${h.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${R}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${h.length + 1}" Type="${R}/styles" Target="styles.xml"/></Relationships>`],
      ['xl/styles.xml', ESTILOS],
      ...h.map(([, x], i) => [`xl/worksheets/sheet${i + 1}.xml`, x])
    ])
  }

  window.descargarExcel = pedidos => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob(crearExcel(pedidos), { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }))
    a.download = 'Datos para CPS.xlsx'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 10000)
  }
})()
