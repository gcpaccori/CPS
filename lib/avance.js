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

async function leerUno(p) {
  const o = origenes[p.grupo](p)
  const [falta, cambio] = await Promise.allSettled([
    Promise.all(p.lee.map(o.archivo)).then(archivos => pendientes(p, archivos)),
    o.cambio()
  ])
  const fallos = [falta, cambio].filter(x => x.status === 'rejected').map(x => `${p.id}: ${x.reason.message}`)
  return {
    leido: { ...(falta.value && { falta: falta.value }), ...(cambio.value && { cambio: cambio.value }) },
    fallos
  }
}

// Lo que no se pudo leer no aparece: la página usa el respaldo solo para eso.
export async function leer() {
  const r = await Promise.all(proyectos.map(p => leerUno(p)))
  return {
    al: new Date().toISOString(),
    proyectos: Object.fromEntries(proyectos.map((p, i) => [p.id, r[i].leido])),
    fallos: r.flatMap(x => x.fallos)
  }
}

export const fichas = () => proyectos.map(({ id, grupo, nombre, url, muestra, datos, resumen, avance, funciona }) => ({ id, grupo, nombre, url, muestra, datos, resumen, avance, funciona }))
