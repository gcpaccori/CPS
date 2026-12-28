import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { proyectos } from '../lib/proyectos.js'
import { datos } from '../lib/datos.js'
import { pedidos } from '../lib/pedidos.js'
import { fichas, pendientes } from '../lib/avance.js'

const de = id => proyectos.find(p => p.id === id)
const listo = (id, archivos, nombre) => pendientes(de(id), archivos).find(x => x.nombre === nombre).listo
const respaldo = JSON.parse(readFileSync(new URL('../public/respaldo.json', import.meta.url)))

test('el respaldo corresponde a las fichas actuales', () => {
  assert.deepEqual(respaldo.fichas, JSON.parse(JSON.stringify(fichas())), 'ejecuta npm run respaldo')
  assert.deepEqual(respaldo.pedidos, JSON.parse(JSON.stringify(pedidos)), 'ejecuta npm run respaldo')
})

test('cada proyecto tiene miniatura, pendientes y fecha', () => {
  assert.ok(Date.parse(respaldo.miniaturas))
  assert.equal(proyectos.length, 6)
  for (const p of proyectos) {
    assert.ok(existsSync(new URL(`../public/miniaturas/${p.id}.jpg`, import.meta.url)), p.id)
    assert.ok(respaldo.proyectos[p.id].falta.length, p.id)
    assert.ok(respaldo.proyectos[p.id].falta.every(x => x.nombre && x.hoy && x.real), p.id)
    assert.ok(Date.parse(respaldo.proyectos[p.id].cambio), p.id)
  }
})

test('cada dato dice su estado y para qué sirve; los de los sistemas, además, su categoría', () => {
  for (const p of proyectos) assert.ok(respaldo.proyectos[p.id].falta.every(x => ['Smoke', 'Parcial', 'Generado', 'Falta'].includes(x.estado) && x.uso), p.id)
  for (const [id, categorias] of Object.entries(datos)) {
    const lista = respaldo.proyectos[id].falta
    assert.equal(lista.length, Object.values(categorias).flat().length, id)
    assert.ok(lista.every(x => x.categoria !== 'Otros'), id)
  }
  const lista = pendientes(de('auditor'), ['const smoke={"fichas":[{"codigo":"I10"},{"codigo":"TC-CABEZA"}],"prestaciones":[],"reglas":[{}],"tabla_nueva":[{}],"diccionario":[{}]};', '[{},{}]'])
  assert.deepEqual(lista.filter(x => /^Manual|nueva|Atenciones/.test(x.nombre)).map(x => [x.categoria, x.nombre, x.ya || x.hoy, x.listo]),
    [['Manual', 'Manual de la clínica', '1 diagnósticos cargados', true], ['Atenciones y personas', 'Atenciones', '2 casos de prueba, ninguno de un paciente real', false], ['Otros', 'tabla_nueva', '1 filas', false]])
})

test('completar un dato en su repositorio lo marca como listo', () => {
  const config = (wa, pub) => `exports.publicado = ${pub};\nexports.datos = {\n  whatsapp: '${wa}', // nota\n  correo: '',\n  telefono: '',\n  domicilio: '',\n};`
  assert.equal(listo('aviacion', [config('', false)], 'WhatsApp'), false)
  assert.equal(listo('aviacion', [config('51900000000', false)], 'WhatsApp'), true)
  assert.equal(listo('aviacion', [config('', true)], 'Aparecer en Google'), true)
  const cfg = v => `// Set verified to true only after checking.\nX({\n  verified: ${v},\n})`
  const html = '<meta name="robots" content="noindex,nofollow">'
  assert.equal(listo('ong', [cfg(false), cfg(false), cfg(false), html], 'Cuentas para donaciones'), false)
  assert.equal(listo('ong', [cfg(true), cfg(false), cfg(false), html], 'Cuentas para donaciones'), true)
  assert.equal(listo('ong', [cfg(true), cfg(false), cfg(false), ''], 'Aparecer en Google'), true)
  const contacto = 'X({\n  correo: "",\n  whatsapp: "",\n  domicilio: "",\n  autorizacion: "",\n  bpa: ""\n})'
  assert.equal(listo('drogueria', ['c,ejemplo\nA,si\nB,no', contacto, html], 'Productos'), false)
  assert.equal(listo('drogueria', ['c,ejemplo\nA,no\nB,no\n', contacto, html], 'Productos'), true)
})

test('si un archivo cambia de forma, falla en vez de inventar el avance', () => {
  assert.throws(() => pendientes(de('aviacion'), ['']))
  assert.throws(() => pendientes(de('auditor'), ['sin tabla', '[]']))
})

test('todo lo pendiente está en el pedido único, y cada pedido dice para qué proyectos es y dónde entra', () => {
  for (const p of proyectos) {
    const pedidas = new Set(pedidos.flatMap(x => x.cubre[p.id] || [])), hay = respaldo.proyectos[p.id].falta.map(x => x.nombre)
    assert.deepEqual([...pedidas].sort(), [...hay].sort(), p.id)
  }
  const hojas = pedidos.flatMap(x => x.tablas.map(t => t.hoja || x.hoja))
  assert.equal(new Set(hojas).size, hojas.length)
  for (const x of pedidos) {
    assert.deepEqual(Object.keys(x.entra).sort(), Object.keys(x.cubre).sort(), x.id)
    for (const t of x.tablas) {
      const nombre = t.hoja || x.hoja
      assert.ok(nombre.length <= 31 && !/[\\/?*[\]:]/.test(nombre), `Excel no acepta la hoja ${nombre}`)
      assert.equal(new Set(t.campos.map(c => c[0])).size, t.campos.length, x.id)
      assert.ok((t.filas || []).every(f => f.length <= t.campos.length), x.id)
      assert.ok(t.campos.every(c => Object.keys(c[2]).every(id => x.cubre[id])), x.id)
    }
  }
})
