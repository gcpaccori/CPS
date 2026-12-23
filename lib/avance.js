// Lee el avance de cada proyecto. Lo usan la función /api/avance y el respaldo.
import { proyectos } from './proyectos.js'
import { datos, explicar } from './datos.js'

const DUENO = 'gcpaccori'

async function pedir(url) {
  const r = await fetch(url, { signal: AbortSignal.timeout(6000) })
  if (!r.ok) throw new Error(`${r.status} en ${url}`)
  return r.text()
}

export function pendientes(p, archivos) {
  const leidos = p.falta(archivos)
  const lista = (datos[p.id] ? explicar(p.id, leidos) : leidos).map(x => ({ ...x, listo: Boolean(x.listo) || p.recibidos.includes(x.nombre) }))
  if (!lista.length) throw new Error(`${p.id}: no se pudo leer lo pendiente`)
  return lista
}

// Los repositorios de los sistemas son privados, pero su sitio publica los datos y la fecha.
const origenes = {
  sistemas: p => ({
    archivo: a => pedir(`${p.url}/${a}`),
    cambio: async () => JSON.parse(await pedir(`${p.url}/version.json`)).publicado
  }),
  sitios: p => ({
    archivo: a => pedir(`https://raw.githubusercontent.com/${DUENO}/${p.repo}/main/${a}`),
    cambio: async () => (await pedir(`https://github.com/${DUENO}/${p.repo}/commits/main.atom`)).match(/<updated>([^<]+)<\/updated>/)[1]
  })
}

// Un sitio puede prohibir que otra página lo muestre dentro. Si lo prohíbe, queda la miniatura guardada.
export function permite(cabeceras, central) {
  if (cabeceras.get('x-frame-options')) return false
  const regla = (cabeceras.get('content-security-policy') || '').match(/frame-ancestors\s+([^;]+)/)
  return !regla || regla[1].trim().split(/\s+/).some(x => x === '*' || x === `https://${central}`)
}

async function leerUno(p, central) {
  const o = origenes[p.grupo](p)
  const [falta, cambio, vivo] = await Promise.allSettled([
    Promise.all(p.lee.map(o.archivo)).then(archivos => pendientes(p, archivos)),
    o.cambio(),
    fetch(p.url, { method: 'HEAD', signal: AbortSignal.timeout(6000) }).then(r => r.ok && permite(r.headers, central))
  ])
  const fallos = [falta, cambio, vivo].filter(x => x.status === 'rejected').map(x => `${p.id}: ${x.reason.message}`)
  return {
    leido: { ...(falta.value && { falta: falta.value }), ...(cambio.value && { cambio: cambio.value }), vivo: vivo.value === true },
    fallos
  }
}

// Lo que no se pudo leer no aparece: la página usa el respaldo solo para eso.
export async function leer(central) {
  const r = await Promise.all(proyectos.map(p => leerUno(p, central)))
  return {
    al: new Date().toISOString(),
    proyectos: Object.fromEntries(proyectos.map((p, i) => [p.id, r[i].leido])),
    fallos: r.flatMap(x => x.fallos)
  }
}

export const fichas = () => proyectos.map(({ id, grupo, nombre, url, muestra, datos, resumen, avance, funciona }) => ({ id, grupo, nombre, url, muestra, datos, resumen, avance, funciona }))
