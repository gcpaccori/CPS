// Guarda en public/respaldo.json las fichas y el último avance. La página lo muestra al abrir, antes de leer lo actual.
// Se le pasa la carpeta donde están clonados los 6 repositorios, con sus datos generados: `node respaldo.js ..`
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { proyectos } from './lib/proyectos.js'
import { fichas, pendientes } from './lib/avance.js'

const carpeta = process.argv[2]
if (!carpeta) { console.error('Falta la carpeta de los repositorios: node respaldo.js ..'); process.exit(1) }

const guardado = Object.fromEntries(proyectos.map(p => {
  const raiz = join(carpeta, p.repo)
  const archivos = p.lee.map(a => readFileSync(join(raiz, p.grupo === 'sistemas' ? 'public' : '', a), 'utf8'))
  return [p.id, { cambio: execFileSync('git', ['-C', raiz, 'log', '-1', '--format=%cI'], { encoding: 'utf8' }).trim(), falta: pendientes(p, archivos) }]
}))
writeFileSync(new URL('./public/respaldo.json', import.meta.url), JSON.stringify({ al: new Date().toISOString(), fichas: fichas(), proyectos: guardado }, null, 1) + '\n')
console.log('Respaldo al día.')
