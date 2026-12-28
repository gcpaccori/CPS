import chromium from '@sparticuz/chromium'
import { chromium as playwright } from 'playwright-core'
import { sacar } from '../lib/miniatura.js'
import { proyectos } from '../lib/proyectos.js'

// Las 6 miniaturas pueden pedirse a la vez: comparten un navegador. La que dibuja en 3D usa otro, para no frenar a las demás.
// El programa se descomprime una sola vez: dos a la vez se estorban.
let binario
const abiertos = {}
const clase = p => p.espera ? 'pesado' : 'comun'
async function navegador(p) {
  const n = await (abiertos[clase(p)] ??= (binario ??= chromium.executablePath()).then(executablePath => playwright.launch({ args: chromium.args, executablePath })))
  if (n.isConnected()) return n
  delete abiertos[clase(p)]
  return navegador(p)
}

export default async function miniatura(req, res) {
  const p = proyectos.find(x => x.id === req.query.id)
  if (!p) return res.status(404).end()
  try {
    const imagen = await sacar(await navegador(p), { url: p.url + (p.muestra || ''), espera: p.espera })
    // La página pide otra dirección cuando el proyecto cambia. Aun así se renueva cada 5 minutos,
    // porque un sitio web tarda un poco en publicarse después de su último cambio.
    res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=300, stale-while-revalidate=86400')
    res.setHeader('Content-Type', 'image/jpeg')
    res.status(200).send(imagen)
  } catch (e) {
    // Se descarta y se cierra: uno trabado seguiría gastando.
    abiertos[clase(p)]?.then(n => n.close()).catch(() => {})
    delete abiertos[clase(p)]
    console.error(`${p.id}: ${e.message}`)
    res.setHeader('Cache-Control', 'no-store')
    res.status(502).end()
  }
}
