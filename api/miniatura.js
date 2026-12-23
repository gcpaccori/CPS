import chromium from '@sparticuz/chromium'
import { chromium as playwright } from 'playwright-core'
import { sacar } from '../lib/miniatura.js'
import { proyectos } from '../lib/proyectos.js'

// Las 6 miniaturas pueden pedirse a la vez: comparten un solo navegador.
let abierto
async function navegador() {
  const n = await (abierto ??= chromium.executablePath().then(executablePath => playwright.launch({ args: chromium.args, executablePath })))
  if (n.isConnected()) return n
  abierto = undefined
  return navegador()
}

export default async function miniatura(req, res) {
  const p = proyectos.find(x => x.id === req.query.id)
  if (!p) return res.status(404).end()
  try {
    const imagen = await sacar(await navegador(), p.url + (p.muestra || ''))
    // La página pide otra dirección cuando el proyecto cambia. Aun así se renueva cada 5 minutos,
    // porque un sitio web tarda un poco en publicarse después de su último cambio.
    res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=300, stale-while-revalidate=86400')
    res.setHeader('Content-Type', 'image/jpeg')
    res.status(200).send(imagen)
  } catch (e) {
    abierto = undefined
    console.error(`${p.id}: ${e.message}`)
    res.setHeader('Cache-Control', 'no-store')
    res.status(502).end()
  }
}
