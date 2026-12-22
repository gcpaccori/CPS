// Los 6 proyectos. `falta` recibe los archivos de `lee`, tal como están en main, y devuelve lo pendiente.
// Cada pendiente: nombre, estado, hoy (qué hay ahora), real (qué lo reemplaza), uso (para qué sirve), quien (opcional) y listo.
// Estados: Smoke, dato inventado; Generado, hecho por nosotros y por confirmar; Falta, todavía vacío.
// `recibidos` marca a mano lo que un archivo no puede demostrar: escribe ahí el nombre exacto del pendiente.

const celdas = linea => linea.split('|').slice(1, -1).map(c => c.trim())
const filas = (texto, inicio) => texto.split('\n').filter(l => inicio.test(l)).map(celdas)
const mayuscula = t => t.charAt(0).toUpperCase() + t.slice(1)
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
const oculto = html => /<meta name="robots" content="[^"]*noindex/.test(html)
const google = { nombre: 'Aparecer en Google', estado: 'Generado', hoy: 'El sitio está hecho y oculto mientras se revisa', real: 'Visto bueno para lanzarlo', uso: 'Las personas podrán encontrarlo' }
const buscadores = html => ({ ...google, listo: !oculto(html) })
const libro = { nombre: 'Libro de Reclamaciones', estado: 'Generado', hoy: 'La hoja está hecha, pero todavía no recibe reclamos', real: 'Responsable, canal de recepción y numeración', uso: 'Recibir y responder reclamos' }

export const proyectos = [
  {
    id: 'auditor', grupo: 'sistemas', nombre: 'Auditor', repo: 'cps-auditor', url: 'https://cps-auditor.vercel.app', datos: '/#/datos',
    resumen: 'Revisa que la historia clínica sustente cada orden antes de registrarla.',
    avance: 'El flujo completo funciona con datos smoke',
    funciona: ['Lista de atenciones con lo que falta en cada una', 'Reconoce en la historia la frase que cumple cada requisito', 'No deja registrar una atención con requisitos pendientes', 'Formulario para cargar las reglas del manual médico', 'Historial con la frase y la regla que sustentó cada registro'],
    lee: ['docs/datos.md'],
    falta: ([datos]) => {
      const nombres = { atenciones: 'Atenciones', historias: 'Historias clínicas', ordenes: 'Órdenes y consumos', prestaciones: 'Medicamentos, estudios y materiales', diagnosticos: 'Diagnósticos principales', reglas: 'Reglas del manual médico' }
      return filas(datos, /^\| `\w+\.csv`/).map(([archivo, n, real]) => {
        const id = archivo.match(/\w+/)[0]
        return { nombre: nombres[id] || mayuscula(id), hoy: `${n} filas smoke`, real }
      })
    },
    recibidos: []
  },
  {
    id: 'calculadora', grupo: 'sistemas', nombre: 'Calculadora', repo: 'cps-calculadora', url: 'https://cps-calculadora.vercel.app', datos: '/#/datos',
    resumen: 'Da el precio de los materiales de una atención a cualquier hora y cierra lo que se usó.',
    avance: 'El flujo completo funciona con datos smoke',
    funciona: ['Admisión sube la orden y pide los materiales', 'El proveedor cotiza en el mismo sistema', 'El precio sale solo, según el convenio de cada aseguradora', 'Entregas, devoluciones y consumo por material', 'Liquidación con comprobante simulado'],
    lee: ['requeridos.cjs'],
    falta: ([codigo]) => codigo.split('const retos')[0].split(/\n\s*\{id:'/).slice(1).map(b => {
      const valor = k => b.match(new RegExp(`\\b${k}:'([^']*)'`))[1]
      const campos = [...b.split('campos:[')[1].split('ejemplos:')[0].matchAll(/\['[^']*','([^']*)'\]/g)].map(m => m[1])
      return { nombre: valor('nombre'), hoy: valor('smoke'), real: mayuscula(campos.join(', ')), quien: valor('area') }
    }),
    recibidos: []
  },
  {
    id: 'jet-farm', grupo: 'sistemas', nombre: 'Jet Farm, compras', repo: 'jet-farm', url: 'https://jet-farm-cps.vercel.app', datos: '/#/datos',
    resumen: 'Pide, compara y compra los productos de farmacia, y controla el almacén.',
    avance: 'El flujo completo funciona con datos smoke',
    funciona: ['Pedidos de cada farmacia', 'Comparación de ofertas y precio esperado del mes siguiente', 'Órdenes con firma, atrasos y trámites de importación', 'Almacén con lotes y vencimientos', 'Facturas, pagos y saldos'],
    lee: ['public/diccionario.js'],
    falta: ([codigo]) => [...codigo.matchAll(/\bnombre: '([^']*)', smoke: '([^']*)'[\s\S]*?\breal: '([^']*)'/g)]
      // Lo que se genera dentro del sistema no hay que pedirlo.
      .filter(m => !/^Nada que pedir/.test(m[3]))
      .map(m => ({ nombre: m[1], hoy: m[2], real: m[3] })),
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
      .concat(libro, { ...google, listo: verdadero(config, 'publicado') }),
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
