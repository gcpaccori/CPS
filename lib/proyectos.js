// Los 6 proyectos. `falta` recibe los archivos de `lee` y devuelve lo pendiente.
// Los de un sistema se leen de su sitio publicado; los de un sitio web, de la rama main de su repositorio.
// Cada pendiente: nombre, estado, hoy (qué hay ahora), real (qué lo reemplaza), uso (para qué sirve), quien (opcional) y listo.
// Estados: Smoke, dato inventado; Generado, hecho por nosotros y por confirmar; Falta, todavía vacío.
// En los sistemas, `falta` solo dice qué hay hoy: el resto de la explicación está en datos.js.
// `recibidos` marca a mano lo que un archivo no puede demostrar: escribe ahí el nombre exacto del pendiente.

// Los sistemas publican sus datos como `nombre={...};`.
const json = texto => JSON.parse(texto.slice(texto.indexOf('=') + 1).replace(/;\s*$/, ''))
// Valor de un campo de texto en un archivo de configuración, sin ejecutarlo.
const campo = (texto, nombre) => {
  const m = texto.match(new RegExp(`^\\s*${nombre}:\\s*(['"])(.*?)\\1`, 'm'))
  if (!m) throw new Error(`No se encontró el campo ${nombre}`)
  return m[2].trim()
}
const verdadero = (texto, nombre) => {
  const m = texto.match(new RegExp(`\\b${nombre}\\s*[:=]\\s*(true|false)`))
  if (!m) throw new Error(`No se encontró ${nombre}`)
  return m[1] === 'true'
}
const nombres = lista => [...new Set(lista.filter(Boolean))].join(', ').replace(/, ([^,]*)$/, ' y $1')
const oculto = html => /<meta name="robots" content="[^"]*noindex/.test(html)
const google = { nombre: 'Aparecer en Google', estado: 'Generado', hoy: 'El sitio está hecho y oculto mientras se revisa', real: 'Visto bueno para lanzarlo', uso: 'Las personas podrán encontrarlo' }
const buscadores = html => ({ ...google, listo: !oculto(html) })
const libro = { nombre: 'Libro de Reclamaciones', estado: 'Generado', hoy: 'La hoja está hecha, pero todavía no recibe reclamos', real: 'Responsable, canal de recepción y numeración', uso: 'Recibir y responder reclamos' }

export const proyectos = [
  {
    id: 'auditor', grupo: 'sistemas', nombre: 'Auditor', repo: 'cps-auditor', url: 'https://cps-auditor.vercel.app', datos: '/#/datos',
    muestra: '/#/atencion/AT-401', // la portada es una caja vacía: en la miniatura se ve mejor un caso
    resumen: 'El médico escribe la atención y el sistema avisa si la historia no sustenta lo que ordena.',
    avance: 'El flujo completo funciona con datos smoke',
    funciona: ['El médico escribe todo en una sola caja de texto', 'Detecta el diagnóstico, la receta, los estudios y los materiales', 'Señala lo que falta según el manual y no deja guardar hasta completarlo', 'Una IA compara cada orden con los síntomas y advierte lo que no encaja', 'Reglas del manual e historial con la frase que sustentó cada registro'],
    lee: ['datos.js'],
    falta: ([codigo]) => {
      const textos = {
        atenciones: ['Atenciones', 'atenciones inventadas'],
        historias: ['Historias clínicas', 'historias inventadas'],
        ordenes: ['Órdenes y consumos', 'órdenes inventadas'],
        prestaciones: ['Medicamentos, estudios y materiales', 'productos y estudios de prueba'],
        diagnosticos: ['Diagnósticos principales', 'códigos CIE-10 reales, con frecuencias inventadas'],
        reglas: ['Reglas del manual médico', 'reglas inventadas']
      }
      // El diccionario describe las columnas: no es un dato que haya que pedir.
      const tablas = json(codigo), de = k => nombres(tablas.atenciones.map(a => a[k]))
      return Object.entries(tablas).filter(([k]) => k !== 'diccionario').map(([k, filas]) => {
        const [nombre, que] = textos[k] || [k, 'filas']
        return { nombre, hoy: `${filas.length} ${que}` }
      }).concat(
        { nombre: 'Seguros', hoy: `De prueba: ${de('cobertura')}` },
        { nombre: 'Sedes y servicios', hoy: `Nombres de trabajo: ${de('sede')}` },
        { nombre: 'Médicos', hoy: 'Cada uno escribe su nombre al guardar' },
        { nombre: 'Límites de los avisos', estado: 'Generado', hoy: 'Propuestos por nosotros: intervalos poco habituales y tratamientos sin número de días' }
      )
    },
    recibidos: []
  },
  {
    id: 'calculadora', grupo: 'sistemas', nombre: 'Calculadora', repo: 'cps-calculadora', url: 'https://cps-calculadora.vercel.app', datos: '/#/datos',
    resumen: 'Se escribe lo que necesita el paciente y sale el precio, a cualquier hora.',
    avance: 'El flujo completo funciona con datos smoke',
    funciona: ['Se escribe «10 tornillos, 1 placa» y el precio sale al instante', 'Aplica el convenio de cada aseguradora', 'Pide al proveedor, que cotiza en el mismo sistema', 'Entregas, devoluciones y consumo por material', 'Liquidación con comprobante simulado'],
    lee: ['datos.js'],
    falta: ([codigo]) => {
      const { requeridos, catalogo, atenciones } = json(codigo)
      const quirurgicos = catalogo.filter(p => p.categoria === 'Osteosíntesis').length
      return requeridos.map(r => ({
        nombre: r.nombre,
        hoy: r.id === 'quirurgicos' && quirurgicos ? `${quirurgicos} materiales de osteosíntesis inventados` : r.hoy.replace(/\.$/, '')
      })).concat({ nombre: 'Sedes y servicios', hoy: `Nombres de trabajo: ${nombres(atenciones.map(a => a.sede))}` })
    },
    recibidos: []
  },
  {
    id: 'jet-farm', grupo: 'sistemas', nombre: 'Jet Farm, compras', repo: 'jet-farm', url: 'https://jet-farm-cps.vercel.app', datos: '/#/datos',
    resumen: 'Se pega la lista de lo que falta y propone a quién comprarle cada producto.',
    avance: 'El flujo completo funciona con datos smoke',
    funciona: ['Se escribe o pega la lista en una sola caja', 'Muestra juntas las ofertas del mes, propone una y la compara con el mes anterior', 'Genera las órdenes al aprobar y avisa los atrasos', 'Almacén con lotes, vencimientos y salidas a cada farmacia', 'Facturas, pagos y saldos'],
    lee: ['diccionario.js', 'datos.js'],
    falta: ([diccionario, codigo]) => {
      const { productos, inicial } = json(codigo)
      const categorias = new Set(productos.map(p => p.categoria)).size
      return [...diccionario.matchAll(/\bnombre: '([^']*)', smoke: '([^']*)'[\s\S]*?\breal: '([^']*)'/g)]
        // Lo que se genera dentro del sistema no hay que pedirlo.
        .filter(([, , , real]) => !/^Nada que pedir/.test(real))
        .map(([, nombre, smoke]) => ({ nombre, hoy: nombre === 'Productos' ? `${productos.length} productos inventados de ${categorias} categorías` : smoke }))
        .concat(
          { nombre: 'Farmacias', hoy: `Nombres de trabajo: ${nombres(inicial.pedidos.map(p => p.origen))}` },
          { nombre: 'Quién aprueba las compras', hoy: `Firma «${nombres(inicial.ordenes.map(o => o.firma.nombre))}»` }
        )
    },
    recibidos: []
  },
  {
    id: 'ong', grupo: 'sitios', nombre: 'One Sky Peru, ONG', repo: 'clinica-peruano-suiza-ong', url: 'https://cps-ong.vercel.app/?lang=es',
    resumen: 'Presenta la ONG y su trabajo, y recibe donaciones y voluntarios.',
    avance: '13 páginas en español e inglés',
    funciona: ['Portada, nosotros y programas', 'Prevención, emergencias y capacitación', 'Objetivos de Desarrollo Sostenible y transparencia', 'Página para donar, lista para recibir la cuenta', 'Formas de participar y contacto'],
    lee: ['donation-config.js', 'contact-config.js', 'legal-config.js', 'index.html'],
    falta: ([donar, contacto, legal, inicio]) => [
      { nombre: 'Cuenta para donaciones', estado: 'Falta', hoy: 'Vacía. La página para donar ya está hecha', real: 'Titular, banco y CCI confirmados', uso: 'Recibir donaciones', listo: verdadero(donar, 'verified') },
      { nombre: 'Contacto', estado: 'Falta', hoy: 'Vacío. El formulario aparece al completarlo', real: 'Correo, teléfono, WhatsApp y dirección', uso: 'Que las personas puedan escribir a la ONG', listo: verdadero(contacto, 'verified') },
      { nombre: 'Datos legales', estado: 'Falta', hoy: 'Vacíos', real: 'Razón social, RUC, partida y representante', uso: 'Dar confianza a quien dona', listo: verdadero(legal, 'verified') },
      { nombre: 'Logo y fotos', estado: 'Generado', hoy: 'Logo provisional y fotos de licencia libre', real: 'Logo final y fotos propias', uso: 'Mostrar el trabajo real de la ONG', quien: 'Marketing' },
      libro, buscadores(inicio)
    ],
    recibidos: []
  },
  {
    id: 'aviacion', grupo: 'sitios', nombre: 'Jet Farm Aviación', repo: 'clinica-peruano-suiza-jet-farm-aviaci-n', url: 'https://cps-jet-farm-aviacion.vercel.app/?lang=es',
    resumen: 'Ofrece traslado aeromédico de cama a cama y vuelos chárter.',
    avance: '6 páginas en español e inglés',
    funciona: ['Mapa para elegir origen y destino, con tiempo estimado', 'Traslado aeromédico de cama a cama', 'Vuelos chárter y aeropuertos de altura', 'Solicitud de cotización para copiar o imprimir'],
    lee: ['fuente/config.cjs'],
    falta: ([config]) => [
      ['whatsapp', 'WhatsApp', 'Número de la empresa', 'Recibir las solicitudes de cotización'],
      ['correo', 'Correo', 'Correo corporativo', 'Recibir solicitudes y documentos'],
      ['telefono', 'Teléfono', 'Número de atención', 'Atender traslados urgentes'],
      ['domicilio', 'Domicilio', 'Como figura en la ficha RUC', 'Completar la información legal']
    ].map(([k, nombre, real, uso]) => ({ nombre, estado: 'Falta', hoy: 'Vacío', real, uso, listo: campo(config, k) !== '' }))
      .concat(
        { nombre: 'Logo y fotos', estado: 'Generado', hoy: 'Nombre en texto y fotos de licencia libre', real: 'Logo final y fotos propias', uso: 'Mostrar los aviones y el servicio reales', quien: 'Marketing' },
        libro, { ...google, listo: verdadero(config, 'publicado') }
      ),
    recibidos: []
  },
  {
    id: 'drogueria', grupo: 'sitios', nombre: 'Jet Farm Droguería', repo: 'clinica-peruano-suiza-jet-farm-droguer-a', url: 'https://cps-jet-farm-drogueria.vercel.app/?lang=es',
    resumen: 'Muestra el catálogo biomédico y arma pedidos de cotización.',
    avance: '7 páginas en español e inglés',
    funciona: ['Catálogo de equipos, medicamentos, vacunas e insumos', 'Requerimiento que se descarga en PDF, CSV o texto', 'Ficha para que un proveedor ofrezca productos', 'Calidad sanitaria e información legal'],
    lee: ['datos/productos.csv', 'contacto-config.js', 'index.html'],
    falta: ([productos, contacto, inicio]) => {
      const lista = productos.trim().split(/\r?\n/).slice(1), ejemplos = lista.filter(l => /,si\s*$/i.test(l)).length
      return [
        { nombre: 'Productos', estado: ejemplos ? 'Smoke' : 'Falta', hoy: ejemplos ? `${ejemplos} productos de ejemplo` : 'Sin productos', real: 'Los 100 más comprados, con código y presentación', uso: 'Que el cliente elija productos que sí se venden', quien: 'Farmacia y Logística', listo: lista.length > 0 && !ejemplos },
        { nombre: 'Correo y WhatsApp', estado: 'Falta', hoy: 'Vacíos. El botón de envío aparece al completarlos', real: 'Correo y número de la empresa', uso: 'Recibir requerimientos y ofertas', quien: 'Gerencia', listo: ['correo', 'whatsapp'].every(k => campo(contacto, k)) },
        { nombre: 'Domicilio fiscal', estado: 'Falta', hoy: 'Dice «Por confirmar»', real: 'Domicilio registrado', uso: 'Completar la información legal', quien: 'Gerencia', listo: campo(contacto, 'domicilio') !== '' },
        { nombre: 'Autorización sanitaria', estado: 'Falta', hoy: 'Dice «Por confirmar»', real: 'Número de autorización de DIGEMID', uso: 'Demostrar que la droguería está autorizada', quien: 'Dirección técnica', listo: campo(contacto, 'autorizacion') !== '' },
        { nombre: 'Buenas Prácticas de Almacenamiento', estado: 'Falta', hoy: 'Dice «Por confirmar»', real: 'Número de certificado', uso: 'Demostrar que los productos se guardan bien', quien: 'Dirección técnica', listo: campo(contacto, 'bpa') !== '' },
        { nombre: 'Razón social, RUC y objeto social', estado: 'Generado', hoy: 'Razón social y RUC puestos sin cotejar. Falta el objeto social', real: 'Estatuto de la empresa', uso: 'Que los datos legales sean correctos', quien: 'Legal' },
        { nombre: 'Logo y fotos', estado: 'Generado', hoy: 'Nombre en texto y fotos de licencia libre', real: 'Logo final y fotos propias', uso: 'Mostrar los productos y el almacén reales', quien: 'Marketing' },
        libro, buscadores(inicio)
      ]
    },
    recibidos: []
  }
]
