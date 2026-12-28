// Saca la miniatura de un proyecto. La usan la función /api/miniatura y `npm run miniaturas`.
// `espera`: lo que aparece en la página cuando ya terminó de dibujarse, si demora.
export async function sacar(navegador, { url, espera }) {
  const contexto = await navegador.newContext({ viewport: { width: 1440, height: 900 }, locale: 'es-PE', timezoneId: 'America/Lima', reducedMotion: 'reduce', extraHTTPHeaders: { 'Cache-Control': 'no-cache' } })
  try {
    const pagina = await contexto.newPage()
    // Una animación continua, como el planeta de Aviación, no deja tomar la imagen: aquí va a 4 cuadros por segundo y al final se detiene.
    await pagina.addInitScript(() => {
      const cuadro = window.requestAnimationFrame.bind(window)
      window.requestAnimationFrame = f => setTimeout(() => { if (!window.detenida) cuadro(f) }, 250)
      window.cancelAnimationFrame = clearTimeout
    })
    // Solo se mira: así una miniatura no guarda nada ni gasta la cuota de la IA del Auditor.
    await pagina.route('**/*', r => r.request().method() === 'GET' && !new URL(r.request().url()).pathname.startsWith('/api/') ? r.continue() : r.abort())
    const respuesta = await pagina.goto(url, { waitUntil: 'load', timeout: 20000 })
    if (!respuesta.ok()) throw new Error(`${respuesta.status()} en ${url}`)
    const cookies = pagina.locator('#cookie-reject')
    if (await cookies.isVisible().catch(() => false)) await cookies.click()
    if (espera) await pagina.waitForSelector(espera, { timeout: 25000 })
    await pagina.waitForTimeout(2000)
    await pagina.evaluate(() => { window.detenida = true })
    return await pagina.screenshot({ type: 'jpeg', quality: 82, timeout: 20000 })
  } finally {
    await contexto.close()
  }
}
