(() => {
  'use strict'
  const $ = id => document.getElementById(id)
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
  const hora = iso => new Date(iso).toLocaleString('es-PE', { day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit', timeZone: 'America/Lima' })
  const GRUPOS = [['sistemas', 'Sistemas internos'], ['sitios', 'Sitios web']]
  let fichas = [], pedidos = [], avance = {}, al = null, envivo = false, leido = false, sacadas = 0

  const externo = (url, texto, clase) => `<a class="${clase}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${texto}</a>`
  const faltan = p => avance[p.id].falta.filter(x => !x.listo).length
  const frase = p => {
    const n = faltan(p), sistema = p.grupo === 'sistemas'
    if (!n) return sistema ? 'Ya tiene todos sus datos reales' : 'Listo para publicarse'
    const cosa = sistema ? (n === 1 ? 'dato real' : 'datos reales') : (n === 1 ? 'punto por completar' : 'puntos por completar')
    return `${n === 1 ? 'Falta' : 'Faltan'} ${n} ${cosa}`
  }

  // Nunca se muestra una versión anterior: la imagen guardada solo vale si el proyecto no cambió después de sacarla.
  // Si cambió, se espera la del sitio publicado.
  const actuales = new Map()
  const vale = p => leido && Date.parse(avance[p.id].cambio) < sacadas
  const imagen = p => {
    const src = actuales.get(p.id) || (vale(p) && `/miniaturas/${p.id}.jpg`)
    return `<span class="foto" data-mini="${p.id}">${src ? `<img src="${esc(src)}" alt="" width="1440" height="900">` : ''}</span>`
  }
  function ponerMiniatura(p, src) {
    actuales.set(p.id, src)
    document.querySelectorAll(`[data-mini="${p.id}"]`).forEach(m => { m.outerHTML = imagen(p) })
  }
  function pedirMiniatura(p, intento = 1) {
    const nueva = new Image()
    nueva.onload = () => ponerMiniatura(p, nueva.src)
    // Tras 3 intentos queda la guardada, que es mejor que un hueco.
    nueva.onerror = () => intento < 3 ? setTimeout(() => pedirMiniatura(p, intento + 1), 3000 * intento) : ponerMiniatura(p, `/miniaturas/${p.id}.jpg`)
    nueva.src = `/api/miniatura?id=${p.id}&v=${Date.parse(avance[p.id].cambio)}${intento > 1 ? '&i=' + intento : ''}`
  }

  const tarjeta = p => `<article class="tarjeta">
    <a class="mini" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer" tabindex="-1" aria-hidden="true">${imagen(p)}</a>
    <h3>${esc(p.nombre)}</h3><p>${esc(p.resumen)}</p>
    <ul class="estado"><li class="si">${esc(p.avance)}</li><li class="${faltan(p) ? 'no' : 'si'}">${frase(p)}</li></ul>
    <div class="acciones">${externo(p.url, `Entrar<span class="oculto"> a ${esc(p.nombre)}</span>`, 'boton')}<a class="enlace" href="#/proyecto/${p.id}">Ver avance<span class="oculto"> de ${esc(p.nombre)}</span></a></div>
  </article>`

  const ESTADOS = [
    ['Smoke', 'Dato inventado. Ocupa el lugar del real para que el sistema ya se pueda usar.'],
    ['Parcial', 'La clínica ya entregó una parte. Falta completarla.'],
    ['Generado', 'Lo hicimos nosotros y ya se ve. Falta confirmarlo o cambiarlo por lo definitivo.'],
    ['Falta', 'Está vacío. El lugar ya está listo para recibirlo.']
  ]
  const estado = x => { const e = x.listo ? 'Listo' : x.estado; return `<span class="marca-e ${e.toLowerCase()}">${esc(e)}</span>` }
  const COLUMNAS = ['Dato', 'Estado', 'Qué hay hoy', 'Qué falta para que sea real', 'Para qué sirve']
  const fila = x => `<div class="fila" role="row"><span role="cell"><b>${esc(x.nombre)}</b>${x.quien ? `<small>Lo entrega ${esc(x.quien)}</small>` : ''}</span>${
    [estado(x), x.listo ? esc(x.ya || 'Completado') : esc(x.hoy), x.listo ? 'Nada' : esc(x.real), esc(x.uso || '')].map((c, i) => `<span role="cell" data-l="${COLUMNAS[i + 1]}">${c}</span>`).join('')}</div>`
  const tabla = p => {
    const lista = avance[p.id].falta
    const categorias = [...new Set(lista.map(x => x.categoria))]
    return `<div class="tabla" role="table" aria-label="Datos de ${esc(p.nombre)}">
    <div class="fila enc" role="row">${COLUMNAS.map(t => `<span role="columnheader">${t}</span>`).join('')}</div>
    ${categorias.map(c => `<div role="rowgroup">${c ? `<div class="categoria" role="row"><h3 role="cell">${esc(c)}</h3></div>` : ''}${lista.filter(x => x.categoria === c).map(fila).join('')}</div>`).join('')}
  </div>`
  }

  function vistaProyectos() {
    return `<div class="titulo"><h1>Nuestros ${fichas.length} proyectos</h1><p>Entra a cada uno o mira cuánto le falta.</p></div>
    ${GRUPOS.map(([g, t]) => `<section><h2>${t}</h2><div class="rejilla">${fichas.filter(p => p.grupo === g).map(tarjeta).join('')}</div></section>`).join('')}`
  }

  function vistaProyecto(id) {
    const p = fichas.find(x => x.id === id)
    if (!p) return vistaProyectos()
    const sistema = p.grupo === 'sistemas'
    return `<a class="volver" href="#/">Proyectos</a>
    <div class="ficha"><div><h1>${esc(p.nombre)}</h1><p>${esc(p.resumen)}</p>
      <h2>Ya funciona</h2><ul class="estado">${p.funciona.map(x => `<li class="si">${esc(x)}</li>`).join('')}</ul>
      <h2>Todavía no</h2><ul class="estado">${p.todavia.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      <div class="acciones">${externo(p.url, 'Entrar', 'boton')}<span class="nota">Último cambio: ${hora(avance[id].cambio)}</span></div></div>
      <a class="mini" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer" tabindex="-1" aria-hidden="true">${imagen(p)}</a></div>
    <section><div class="cabeza"><h2>${frase(p)}</h2>${sistema ? externo(p.url + p.datos, 'Cargar los datos reales', 'enlace') : ''}</div>${tabla(p)}</section>`
  }

  // El pedido único: cada dato una sola vez, agrupado por quien lo entrega.
  const CORTO = { 'jet-farm': 'Jet Farm compras', ong: 'ONG', aviacion: 'Aviación', drogueria: 'Droguería' }
  const ficha = id => fichas.find(p => p.id === id)
  const cubiertos = (pedido, id) => (pedido.cubre[id] || []).map(n => avance[id].falta.find(x => x.nombre === n)).filter(Boolean)
  const recibido = pedido => Object.keys(pedido.cubre).every(id => cubiertos(pedido, id).every(x => x.listo))
  const pestanas = actual => `<nav class="vistas" aria-label="Cómo ver los datos">${[['#/datos', 'Pedido único'], ['#/datos/proyectos', 'Por proyecto']].map(([h, t]) => `<a href="${h}"${h === actual ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>`
  const columnas = (t, usan) => t.filas ? `<div class="desliza" tabindex="0" role="region" aria-label="Por confirmar"><table><thead><tr>${t.campos.map(c => `<th scope="col">${esc(c[1])}</th>`).join('')}</tr></thead>
    <tbody>${t.filas.map(f => `<tr>${t.campos.map((_, i) => `<td>${esc(f[i] || '')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : `<div class="desliza" tabindex="0" role="region" aria-label="Columnas"><table><thead><tr><th scope="col">Columna</th><th scope="col">Qué va ahí</th>${usan.map(id => `<th scope="col">En ${esc(CORTO[id] || ficha(id).nombre)}</th>`).join('')}</tr></thead>
    <tbody>${t.campos.map(([c, que, en, si]) => `<tr><th scope="row"><code>${esc(c)}</code>${si ? '<small>Obligatoria</small>' : ''}</th><td>${esc(que)}</td>${usan.map(id => `<td>${en[id] ? `<code>${esc(en[id])}</code>` : ''}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
  const pedido = x => {
    const usan = Object.keys(x.cubre)
    return `<details class="pedido" id="${x.id}"><summary><span><b>${esc(x.nombre)}</b><small>${esc(x.pide)}</small></span><span class="usan">${usan.map(id => esc(CORTO[id] || ficha(id).nombre)).join(', ')}</span></summary>
      <div class="cuerpo"><p>${recibido(x) ? 'Ya se recibió.' : x.confirmado ? `Lo entrega ${esc(x.area)}, como se dijo en las reuniones.` : `Proponemos que lo entregue ${esc(x.area)}. Falta confirmarlo.`} ${x.formato ? esc(x.formato) : `Va en la hoja «${esc(x.hoja)}» del Excel.`}</p>
      <h4>Dónde entra</h4><dl class="entra">${usan.map(id => `<div><dt>${esc(CORTO[id] || ficha(id).nombre)}</dt><dd>${esc(x.entra[id])}<small>Hoy: ${esc(cubiertos(x, id).map(y => y.listo ? y.ya || 'recibido' : y.hoy).join('. ') || 'sin dato')}</small></dd></div>`).join('')}</dl>
      ${x.tablas.map(t => `<h4>${esc(t.nombre || (t.filas ? 'Por confirmar' : 'Columnas'))}</h4>${columnas(t, usan.filter(id => t.campos.some(c => c[2][id])))}`).join('')}</div></details>`
  }

  function vistaPedido() {
    const faltan = pedidos.filter(x => !recibido(x)), puntos = fichas.flatMap(p => avance[p.id].falta.map(x => ({ ...x, id: p.id })))
    // Un dato nuevo en un proyecto que todavía no está en ningún pedido.
    const sueltos = puntos.filter(x => !x.listo && !pedidos.some(q => q.cubre[x.id]?.includes(x.nombre)))
    return `<div class="titulo"><h1>${faltan.length ? `${faltan.length} pedidos a la clínica, sin repetir ninguno` : 'La clínica ya entregó todo'}</h1>
    <p>Reúnen los ${puntos.filter(x => !x.listo).length} datos que hoy faltan, están a medias, son smoke o quedan por confirmar en los ${fichas.length} proyectos. Lo que usan varios se pide una sola vez.</p>
    <div class="acciones"><button type="button" class="boton" id="excel">Descargar el Excel para llenar</button><span class="nota">Un solo archivo, una hoja por pedido. Sin datos de pacientes.</span></div></div>
    ${pestanas('#/datos')}
    ${[...new Set(pedidos.map(x => x.area))].map(a => `<section><h2>${esc(a)}</h2><div class="tabla">${pedidos.filter(x => x.area === a).map(pedido).join('')}</div></section>`).join('')}
    ${sueltos.length ? `<section><h2>Nuevos, por asignar</h2><div class="tabla">${sueltos.map(x => `<div class="fila"><span><b>${esc(x.nombre)}</b><small>${esc(ficha(x.id).nombre)}</small></span></div>`).join('')}</div></section>` : ''}`
  }

  function vistaDatos() {
    const todos = fichas.flatMap(p => avance[p.id].falta), total = todos.filter(x => !x.listo).length
    return `<div class="titulo"><h1>${total ? `${total === 1 ? 'Falta 1 punto' : `Faltan ${total} puntos`} entre los ${fichas.length} proyectos` : 'No falta nada'}</h1>
    <p>Aquí un dato que usan varios proyectos aparece en cada uno. Para pedirlos, usa el pedido único.</p></div>
    ${pestanas('#/datos/proyectos')}
    <dl class="guia">${ESTADOS.map(([e, t]) => `<div><dt><span class="marca-e ${e.toLowerCase()}">${e}</span> <b>${todos.filter(x => !x.listo && x.estado === e).length}</b></dt><dd>${t}</dd></div>`).join('')}</dl>
    ${fichas.map(p => `<section><div class="cabeza"><h2><a href="#/proyecto/${p.id}">${esc(p.nombre)}</a></h2>${p.datos ? externo(p.url + p.datos, `Cargar los datos reales<span class="oculto"> de ${esc(p.nombre)}</span>`, 'enlace') : ''}</div>${tabla(p)}</section>`).join('')}`
  }

  let anterior = null
  function pintar(mover) {
    const [, vista, id] = location.hash.split('/')
    $('vista').innerHTML = vista === 'proyecto' ? vistaProyecto(id) : vista === 'datos' ? (id === 'proyectos' ? vistaDatos() : vistaPedido()) : vistaProyectos()
    document.querySelectorAll('[data-nav]').forEach(a => { if (a.dataset.nav === (vista === 'datos' ? 'datos' : 'proyectos')) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current') })
    const p = vista === 'proyecto' && fichas.find(x => x.id === id)
    document.title = `${p ? p.nombre : vista === 'datos' ? 'Datos' : 'Proyectos'} · CPS`
    if ($('excel')) $('excel').onclick = () => descargarExcel(pedidos.filter(x => !recibido(x)))
    $('pie').textContent = `${envivo ? 'Leído de los 6 proyectos' : 'Último avance guardado'}, ${hora(al)}`
    if (mover && anterior !== location.hash) { scrollTo(0, 0); $('vista').focus({ preventScroll: true }) }
    anterior = location.hash
  }

  async function iniciar() {
    const r = await fetch('/respaldo.json')
    if (!r.ok) throw new Error(r.status)
    const guardado = await r.json()
    sacadas = Date.parse(guardado.miniaturas); fichas = guardado.fichas; pedidos = guardado.pedidos; avance = guardado.proyectos; al = guardado.al
    pintar()
    addEventListener('hashchange', () => pintar(true))
    try {
      const v = await fetch('/api/avance')
      if (!v.ok) return
      const nuevo = await v.json()
      envivo = fichas.every(p => nuevo.proyectos[p.id]?.falta)
      if (envivo) al = nuevo.al
      for (const p of fichas) Object.assign(avance[p.id], nuevo.proyectos[p.id])
      // Lo que ya se había abierto para leer sigue abierto.
      const abiertos = [...document.querySelectorAll('details[open]')].map(d => d.id)
      leido = true
      pintar()
      abiertos.forEach(d => { if ($(d)) $(d).open = true })
      fichas.filter(p => !vale(p)).forEach(p => pedirMiniatura(p))
    } catch { /* Sin conexión queda el respaldo, y el pie lo dice. */ }
    finally { if (!leido) { leido = true; fichas.forEach(p => ponerMiniatura(p, `/miniaturas/${p.id}.jpg`)) } }
  }
  iniciar().catch(() => { $('vista').innerHTML = '<div class="titulo"><h1>No se pudo cargar</h1><p>Revisa tu conexión y vuelve a abrir la página.</p></div>' })
})()
