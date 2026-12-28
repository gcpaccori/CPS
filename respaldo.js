// Guarda en public/respaldo.json las fichas y el último avance. La página lo muestra al abrir, antes de leer lo actual.
// Se le pasa la carpeta donde están clonados los 6 repositorios, con sus datos generados: `node respaldo.js ..`
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { proyectos } from './lib/proyectos.js'
import { fichas, pendientes } from './lib/avance.js'
import { noSePiden, pedidos } from './lib/pedidos.js'

const carpeta = process.argv[2]
if (!carpeta) { console.error('Falta la carpeta de los repositorios: node respaldo.js ..'); process.exit(1) }

const guardado = Object.fromEntries(proyectos.map(p => {
  const raiz = join(carpeta, p.repo)
  const archivos = p.lee.map(a => readFileSync(join(raiz, p.grupo === 'sistemas' ? 'public' : '', a), 'utf8'))
  return [p.id, { cambio: execFileSync('git', ['-C', raiz, 'log', '-1', '--format=%cI'], { encoding: 'utf8' }).trim(), falta: pendientes(p, archivos) }]
}))
// Las columnas del pedido tienen que existir en cada sistema, y ninguna del sistema puede quedar sin pedir.
const leer = (repo, archivo) => readFileSync(join(carpeta, repo, archivo), 'utf8')
const columnas = {
  auditor: [...leer('cps-auditor', 'datos-prueba/diccionario.csv').matchAll(/^\w+,(\w+),/gm)].map(m => m[1]).slice(1).concat('profesional'),
  calculadora: JSON.parse(leer('cps-calculadora', 'public/datos.js').replace(/^[^=]*=/, '').replace(/;\s*$/, '')).requeridos.flatMap(r => r.campos.map(c => c[0])).concat('sede', 'servicio', 'medico', 'cmp', 'especialidad'),
  'jet-farm': [...leer('jet-farm', 'public/diccionario.js').matchAll(/campos: (\[\[.*\]\])/g)].flatMap(m => [...m[1].matchAll(/\['(\w+)',/g)].map(x => x[1]))
}
for (const [id, tiene] of Object.entries(columnas)) {
  const pedidas = pedidos.flatMap(p => p.tablas.flatMap(t => t.campos.map(c => c[2][id]))).filter(Boolean)
  const sobran = pedidas.filter(c => !tiene.includes(c)), faltan = tiene.filter(c => !pedidas.includes(c) && !noSePiden[id].includes(c))
  if (sobran.length) console.error(`${id}: el pedido usa columnas que ya no existen: ${[...new Set(sobran)].join(', ')}`)
  if (faltan.length) console.error(`${id}: columnas sin pedir: ${[...new Set(faltan)].join(', ')}`)
  if (sobran.length || faltan.length) process.exitCode = 1
}
writeFileSync(new URL('./public/respaldo.json', import.meta.url), JSON.stringify({ al: new Date().toISOString(), miniaturas: JSON.parse(readFileSync(new URL('./public/miniaturas/fecha.json', import.meta.url))), fichas: fichas(), pedidos, proyectos: guardado }, null, 1) + '\n')
console.log('Respaldo al día.')
