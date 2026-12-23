(() => {
  'use strict'
  const $ = id => document.getElementById(id)
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
  const hora = iso => new Date(iso).toLocaleString('es-PE', { day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit', timeZone: 'America/Lima' })
  const GRUPOS = [['sistemas', 'Sistemas internos'], ['sitios', 'Sitios web']]
  let fichas = [], avance = {}, al = null, envivo = false

  const externo = (url, texto, clase) => `<a class="${clase}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${texto}</a>`
  const faltan = p => avance[p.id].falta.filter(x => !x.listo).length
  const frase = p => {
    const n = faltan(p), sistema = p.grupo === 'sistemas'
    if (!n) return sistema ? 'Ya tiene todos sus datos reales' : 'Listo para publicarse'
    const cosa = sistema ? (n === 1 ? 'dato real' : 'datos reales') : (n === 1 ? 'punto para publicarlo' : 'puntos para publicarlo')
    return `${n === 1 ? 'Falta' : 'Faltan'} ${n} ${cosa}`
  }

  // El sitio real, a escala, encima de la imagen guardada. No recibe clics ni teclado: solo se mira.
  const vivo = p => avance[p.id].vivo ? `<iframe data-src="${esc(p.url + (p.muestra || ''))}" title="" inert tabindex="-1" sandbox="allow-scripts allow-same-origin" referrerpolicy="no-referrer"></iframe>` : ''
  const ANCHO = 1440
  const medir = new ResizeObserver(es => es.forEach(({ target, contentRect }) => target.style.setProperty('--escala', contentRect.width / ANCHO)))
  const cargar = new IntersectionObserver(es => es.forEach(({ target: f, isIntersecting }) => {
    if (!isIntersecting) return
    cargar.unobserve(f)
    // Se espera un momento para no mostrar el sitio a medio dibujar.
    f.addEventListener('load', () => setTimeout(() => f.classList.add('visto'), 700), { once: true })
    f.src = f.dataset.src
  }), { rootMargin: '200px' })
  function encenderVivos() {
    medir.disconnect(); cargar.disconnect()
    document.querySelectorAll('.mini iframe').forEach(f => { medir.observe(f.parentElement); cargar.observe(f) })
  }

  const tarjeta = p => `<article class="tarjeta">
    <a class="mini" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer" tabindex="-1" aria-hidden="true"><img src="/miniaturas/${p.id}.jpg" alt="" width="1440" height="900">${vivo(p)}</a>
    <h3>${esc(p.nombre)}</h3><p>${esc(p.resumen)}</p>
    <ul class="estado"><li class="si">${esc(p.avance)}</li><li class="${faltan(p) ? 'no' : 'si'}">${frase(p)}</li></ul>
    <div class="acciones">${externo(p.url, `Entrar<span class="oculto"> a ${esc(p.nombre)}</span>`, 'boton')}<a class="enlace" href="#/proyecto/${p.id}">Ver avance<span class="oculto"> de ${esc(p.nombre)}</span></a></div>
  </article>`

  const ESTADOS = [
    ['Smoke', 'Dato inventado. Ocupa el lugar del real para que el sistema ya se pueda usar.'],
    ['Generado', 'Lo hicimos nosotros y ya se ve. Falta confirmarlo o cambiarlo por lo definitivo.'],
    ['Falta', 'Está vacío. El lugar ya está listo para recibirlo.']
  ]
  const estado = x => { const e = x.listo ? 'Listo' : x.estado; return `<span class="marca-e ${e.toLowerCase()}">${esc(e)}</span>` }
  const COLUMNAS = ['Dato', 'Estado', 'Qué hay hoy', 'Qué falta para que sea real', 'Para qué sirve']
  const fila = x => `<div class="fila" role="row"><span role="cell"><b>${esc(x.nombre)}</b>${x.quien ? `<small>Lo entrega ${esc(x.quien)}</small>` : ''}</span>${
    [estado(x), x.listo ? 'Completado' : esc(x.hoy), x.listo ? 'Nada' : esc(x.real), esc(x.uso || '')].map((c, i) => `<span role="cell" data-l="${COLUMNAS[i + 1]}">${c}</span>`).join('')}</div>`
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
      <div class="acciones">${externo(p.url, 'Entrar', 'boton')}<span class="nota">Último cambio: ${hora(avance[id].cambio)}</span></div></div>
      <a class="mini" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer" tabindex="-1" aria-hidden="true"><img src="/miniaturas/${p.id}.jpg" alt="" width="1440" height="900">${vivo(p)}</a></div>
    <section><div class="cabeza"><h2>${frase(p)}</h2>${sistema ? externo(p.url + p.datos, 'Cargar los datos reales', 'enlace') : ''}</div>${tabla(p)}</section>`
  }

  function vistaDatos() {
    const todos = fichas.flatMap(p => avance[p.id].falta), total = todos.filter(x => !x.listo).length
    return `<div class="titulo"><h1>${total ? `${total === 1 ? 'Falta 1 punto' : `Faltan ${total} puntos`} entre los ${fichas.length} proyectos` : 'No falta nada'}</h1>
    <p>Conviene empezar por la base de Farmacia: sus productos sirven para el Auditor, la Calculadora, Jet Farm y la Droguería.</p></div>
    <dl class="guia">${ESTADOS.map(([e, t]) => `<div><dt><span class="marca-e ${e.toLowerCase()}">${e}</span> <b>${todos.filter(x => !x.listo && x.estado === e).length}</b></dt><dd>${t}</dd></div>`).join('')}</dl>
    ${fichas.map(p => `<section><div class="cabeza"><h2><a href="#/proyecto/${p.id}">${esc(p.nombre)}</a></h2>${p.datos ? externo(p.url + p.datos, `Cargar los datos reales<span class="oculto"> de ${esc(p.nombre)}</span>`, 'enlace') : ''}</div>${tabla(p)}</section>`).join('')}`
  }

  let anterior = null
  function pintar(mover) {
    const [, vista, id] = location.hash.split('/')
    $('vista').innerHTML = vista === 'proyecto' ? vistaProyecto(id) : vista === 'datos' ? vistaDatos() : vistaProyectos()
    encenderVivos()
    document.querySelectorAll('[data-nav]').forEach(a => { if (a.dataset.nav === (vista === 'datos' ? 'datos' : 'proyectos')) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current') })
    const p = vista === 'proyecto' && fichas.find(x => x.id === id)
    document.title = `${p ? p.nombre : vista === 'datos' ? 'Datos' : 'Proyectos'} · CPS`
    $('pie').textContent = `${envivo ? 'Leído de los 6 proyectos' : 'Último avance guardado'}, ${hora(al)}`
    if (mover && anterior !== location.hash) { scrollTo(0, 0); $('vista').focus({ preventScroll: true }) }
    anterior = location.hash
  }

  async function iniciar() {
    const r = await fetch('/respaldo.json')
    if (!r.ok) throw new Error(r.status)
    const guardado = await r.json()
    fichas = guardado.fichas; avance = guardado.proyectos; al = guardado.al
    pintar()
    addEventListener('hashchange', () => pintar(true))
    try {
      const v = await fetch('/api/avance')
      if (!v.ok) return
      const nuevo = await v.json()
      envivo = fichas.every(p => nuevo.proyectos[p.id]?.falta)
      if (envivo) al = nuevo.al
      for (const p of fichas) Object.assign(avance[p.id], nuevo.proyectos[p.id])
      pintar()
    } catch { /* Sin conexión queda el respaldo, y el pie lo dice. */ }
  }
  iniciar().catch(() => { $('vista').innerHTML = '<div class="titulo"><h1>No se pudo cargar</h1><p>Revisa tu conexión y vuelve a abrir la página.</p></div>' })
})()
