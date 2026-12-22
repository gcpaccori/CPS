// Lee el avance de cada proyecto en su repositorio. Lo usan la función /api/avance y el respaldo.
import { proyectos } from './proyectos.js'
import { datos, explicar } from './datos.js'

const DUENO = 'gcpaccori'

async function pedir(url, tipo) {
  const token = process.env.GITHUB_TOKEN
  const r = await fetch(url, { signal: AbortSignal.timeout(6000), headers: token ? { Authorization: `Bearer ${token}`, Accept: tipo } : {} })
  if (!r.ok) throw new Error(`${r.status} en ${url}`)
  return r.text()
}

// Con GITHUB_TOKEN se leen también los repositorios privados. Sin él, solo los públicos.
function origen(repo) {
  if (process.env.GITHUB_TOKEN) {
    const api = `https://api.github.com/repos/${DUENO}/${repo}`
    return {
      archivo: a => pedir(`${api}/contents/${a}?ref=main`, 'application/vnd.github.raw+json'),
      cambio: async () => JSON.parse(await pedir(`${api}/commits?sha=main&per_page=1`, 'application/vnd.github+json'))[0].commit.committer.date
    }
  }
  return {
    archivo: a => pedir(`https://raw.githubusercontent.com/${DUENO}/${repo}/main/${a}`),
    cambio: async () => (await pedir(`https://github.com/${DUENO}/${repo}/commits/main.atom`)).match(/<updated>([^<]+)<\/updated>/)[1]
  }
}

export function pendientes(p, archivos) {
  const leidos = p.falta(archivos)
  const lista = (datos[p.id] ? explicar(p.id, leidos) : leidos).map(x => ({ ...x, listo: Boolean(x.listo) || p.recibidos.includes(x.nombre) }))
  if (!lista.length) throw new Error(`${p.id}: no se pudo leer lo pendiente`)
  return lista
}

async function leerUno(p) {
  const o = origen(p.repo)
  const [cambio, ...archivos] = await Promise.all([o.cambio(), ...p.lee.map(o.archivo)])
  return { cambio, falta: pendientes(p, archivos) }
}

// Un proyecto que no se pudo leer no aparece: la página usa el respaldo solo para ese.
export async function leer() {
  const r = await Promise.allSettled(proyectos.map(leerUno))
  const leidos = {}, fallos = []
  r.forEach((x, i) => { if (x.status === 'fulfilled') leidos[proyectos[i].id] = x.value; else fallos.push(`${proyectos[i].id}: ${x.reason.message}`) })
  return { al: new Date().toISOString(), proyectos: leidos, fallos }
}

export const fichas = () => proyectos.map(({ id, grupo, nombre, url, datos, resumen, avance, funciona }) => ({ id, grupo, nombre, url, datos, resumen, avance, funciona }))
