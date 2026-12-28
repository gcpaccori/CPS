// Vuelve a sacar las miniaturas: `node miniaturas.js`. Necesita Playwright.
// Con una carpeta (`node miniaturas.js ..`) usa los repositorios clonados ahí en vez de los sitios publicados.
import { createServer } from 'node:http'
import { readFile, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { extname, join, resolve } from 'node:path'
import { sacar } from './lib/miniatura.js'
import { proyectos } from './lib/proyectos.js'

const { chromium } = createRequire(import.meta.url)('playwright')
const carpeta = process.argv[2]
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.json': 'application/json' }

function servir(raiz) {
  return new Promise(listo => {
    const s = createServer(async (req, res) => {
      let ruta = decodeURIComponent(new URL(req.url, 'http://x').pathname)
      if (ruta === '/') ruta = '/index.html'
      try { const cuerpo = await readFile(join(raiz, ruta)); res.setHeader('Content-Type', TIPOS[extname(ruta)] || 'application/octet-stream'); res.end(cuerpo) } catch { res.statusCode = 404; res.end() }
    }).listen(0, () => listo(s))
  })
}

const navegador = await chromium.launch()
await Promise.all(proyectos.map(async p => {
  let url = p.url + (p.muestra || ''), servidor
  if (carpeta) {
    servidor = await servir(resolve(carpeta, p.repo, p.grupo === 'sistemas' ? 'public' : '.'))
    url = `http://localhost:${servidor.address().port}/${new URL(p.url).search}${(p.muestra || '').slice(1)}`
  }
  await writeFile(`public/miniaturas/${p.id}.jpg`, await sacar(navegador, { url, espera: p.espera }))
  servidor?.close()
}))
await navegador.close()
// La página usa estas imágenes solo si el proyecto no cambió después de sacarlas.
await writeFile('public/miniaturas/fecha.json', JSON.stringify(new Date().toISOString()) + '\n')
