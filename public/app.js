(() => {
  'use strict'
  const $ = id => document.getElementById(id)
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
  const fecha = iso => new Date(iso).toLocaleDateString('es-PE', { day: 'numeric', month: 'long', timeZone: 'America/Lima' })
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

  const tarjeta = p => `<article class="tarjeta">
    <a class="mini" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer" tabindex="-1" aria-hidden="true"><img src="/miniaturas/${p.id}.jpg" alt="" width="1440" height="900"></a>
    <h3>${esc(p.nombre)}</h3><p>${esc(p.resumen)}</p>
    <ul class="estado"><li class="si">${esc(p.avance)}</li><li class="${faltan(p) ? 'no' : 'si'}">${frase(p)}</li></ul>
    <div class="acciones">${externo(p.url, `Entrar<span class="oculto"> a ${esc(p.nombre)}</span>`, 'boton')}<a class="enlace" href="#/proyecto/${p.id}">Ver avance<span class="oculto"> de ${esc(p.nombre)}</span></a></div>
  </article>`

  const tabla = p => `<div class="tabla" role="table" aria-label="Datos de ${esc(p.nombre)}">
    <div class="fila enc" role="row"><span role="columnheader">Dato</span><span role="columnheader">Hoy</span><span role="columnheader">Lo que lo reemplaza</span></div>
    ${avance[p.id].falta.map(x => `<div class="fila" role="row"><span role="cell"><b>${esc(x.nombre)}</b>${x.quien ? `<small>${esc(x.quien)}</small>` : ''}</span><span role="cell" data-l="Hoy">${x.listo ? '<span class="listo">Listo</span>' : esc(x.hoy)}</span><span role="cell" data-l="Lo reemplaza">${esc(x.real)}</span></div>`).join('')}
  </div>`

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
      <div class="acciones">${externo(p.url, 'Entrar', 'boton')}<span class="nota">Último cambio: ${fecha(avance[id].cambio)}</span></div></div>
      <a class="mini" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer" tabindex="-1" aria-hidden="true"><img src="/miniaturas/${p.id}.jpg" alt="" width="1440" height="900"></a></div>
    <section><div class="cabeza"><h2>${frase(p)}</h2>${sistema ? externo(p.url + p.datos, 'Cargar los datos reales', 'enlace') : ''}</div>${tabla(p)}</section>`
  }

  function vistaDatos() {
    const total = fichas.reduce((n, p) => n + faltan(p), 0)
    return `<div class="titulo"><h1>${total ? `${total === 1 ? 'Falta 1 punto' : `Faltan ${total} puntos`} entre los ${fichas.length} proyectos` : 'No falta nada'}</h1>
    <p>Los sistemas ya funcionan con datos smoke, que son inventados. Conviene empezar por la base de Farmacia: sus productos sirven para el Auditor, la Calculadora, Jet Farm y la Droguería.</p></div>
    ${fichas.map(p => `<section><div class="cabeza"><h2><a href="#/proyecto/${p.id}">${esc(p.nombre)}</a></h2>${p.datos ? externo(p.url + p.datos, `Cargar los datos reales<span class="oculto"> de ${esc(p.nombre)}</span>`, 'enlace') : ''}</div>${tabla(p)}</section>`).join('')}`
  }

  let anterior = null
  function pintar(mover) {
    const [, vista, id] = location.hash.split('/')
    $('vista').innerHTML = vista === 'proyecto' ? vistaProyecto(id) : vista === 'datos' ? vistaDatos() : vistaProyectos()
    document.querySelectorAll('[data-nav]').forEach(a => { if (a.dataset.nav === (vista === 'datos' ? 'datos' : 'proyectos')) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current') })
    const p = vista === 'proyecto' && fichas.find(x => x.id === id)
    document.title = `${p ? p.nombre : vista === 'datos' ? 'Datos' : 'Proyectos'} · CPS`
    $('pie').textContent = `${envivo ? 'Avance leído de los repositorios' : 'Último avance guardado'}, ${hora(al)}`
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
      envivo = fichas.every(p => nuevo.proyectos[p.id])
      if (envivo) al = nuevo.al
      Object.assign(avance, nuevo.proyectos)
      pintar()
    } catch { /* Sin conexión con GitHub queda el respaldo, y el pie lo dice. */ }
  }
  iniciar().catch(() => { $('vista').innerHTML = '<div class="titulo"><h1>No se pudo cargar</h1><p>Revisa tu conexión y vuelve a abrir la página.</p></div>' })
})()
