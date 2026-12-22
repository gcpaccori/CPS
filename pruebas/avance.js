import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { proyectos } from '../lib/proyectos.js'
import { fichas, pendientes } from '../lib/avance.js'

const de = id => proyectos.find(p => p.id === id)
const listo = (id, archivos, nombre) => pendientes(de(id), archivos).find(x => x.nombre === nombre).listo
const respaldo = JSON.parse(readFileSync(new URL('../public/respaldo.json', import.meta.url)))

test('el respaldo corresponde a las fichas actuales', () => {
  assert.deepEqual(respaldo.fichas, JSON.parse(JSON.stringify(fichas())), 'ejecuta npm run respaldo')
})

test('cada proyecto tiene miniatura, pendientes y fecha', () => {
  assert.equal(proyectos.length, 6)
  for (const p of proyectos) {
    assert.ok(existsSync(new URL(`../public/miniaturas/${p.id}.jpg`, import.meta.url)), p.id)
    assert.ok(respaldo.proyectos[p.id].falta.length, p.id)
    assert.ok(respaldo.proyectos[p.id].falta.every(x => x.nombre && x.hoy && x.real), p.id)
    assert.ok(Date.parse(respaldo.proyectos[p.id].cambio), p.id)
  }
})

test('completar un dato en su repositorio lo marca como listo', () => {
  const config = (wa, pub) => `exports.publicado = ${pub};\nexports.datos = {\n  whatsapp: '${wa}', // nota\n  correo: '',\n  telefono: '',\n  domicilio: '',\n};`
  assert.equal(listo('aviacion', [config('', false)], 'WhatsApp'), false)
  assert.equal(listo('aviacion', [config('51900000000', false)], 'WhatsApp'), true)
  assert.equal(listo('aviacion', [config('', true)], 'Aparecer en Google'), true)
  const cfg = v => `// Set verified to true only after checking.\nX({\n  verified: ${v},\n})`
  const html = '<meta name="robots" content="noindex,nofollow">'
  assert.equal(listo('ong', [cfg(false), cfg(false), cfg(false), html], 'Cuenta para donaciones'), false)
  assert.equal(listo('ong', [cfg(true), cfg(false), cfg(false), html], 'Cuenta para donaciones'), true)
  assert.equal(listo('ong', [cfg(true), cfg(false), cfg(false), ''], 'Aparecer en Google'), true)
  const contacto = 'X({\n  correo: "",\n  whatsapp: "",\n  domicilio: "",\n  autorizacion: "",\n  bpa: ""\n})'
  assert.equal(listo('drogueria', ['c,ejemplo\nA,si\nB,no', contacto, html], 'Productos'), false)
  assert.equal(listo('drogueria', ['c,ejemplo\nA,no\nB,no\n', contacto, html], 'Productos'), true)
})

test('si un archivo cambia de forma, falla en vez de inventar el avance', () => {
  assert.throws(() => pendientes(de('aviacion'), ['']))
  assert.throws(() => pendientes(de('auditor'), ['sin tabla']))
})
