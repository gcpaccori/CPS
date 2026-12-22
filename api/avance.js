import { leer } from '../lib/avance.js'

export default async function avance(req, res) {
  const { al, proyectos, fallos } = await leer()
  if (fallos.length) console.error(fallos.join('\n'))
  // Se guarda 5 minutos en Vercel para no consultar GitHub en cada visita.
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=300, stale-while-revalidate=3600')
  res.status(200).json({ al, proyectos })
}
