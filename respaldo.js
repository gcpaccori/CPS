// Guarda en public/respaldo.json la ficha y el último avance leído. La página lo muestra al abrir y si GitHub no responde.
import { writeFileSync } from 'node:fs'
import { leer, fichas } from './lib/avance.js'

const { al, proyectos, fallos } = await leer()
if (fallos.length) { console.error(fallos.join('\n')); process.exit(1) }
writeFileSync(new URL('./public/respaldo.json', import.meta.url), JSON.stringify({ al, fichas: fichas(), proyectos }, null, 1) + '\n')
console.log('Respaldo al día.')
