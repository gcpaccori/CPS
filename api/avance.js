import { leer } from '../lib/avance.js'

export default async function avance(req, res) {
  const { al, proyectos, fallos } = await leer(req.headers['x-forwarded-host'] || req.headers.host)
  if (fallos.length) console.error(fallos.join('\n'))
  // Se guarda un minuto en Vercel: un cambio publicado se ve casi al momento.
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=60')
  res.status(200).json({ al, proyectos })
}
