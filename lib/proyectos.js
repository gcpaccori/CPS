// Los 6 proyectos. `falta` recibe los archivos de `lee` y devuelve lo pendiente.
// Los de un sistema se leen de su sitio publicado; los de un sitio web, de la rama main de su repositorio.
// Cada pendiente: nombre, estado, hoy (qué hay ahora), real (qué lo reemplaza), uso (para qué sirve), quien (opcional) y listo.
// Estados: Smoke, dato inventado; Parcial, llegó una parte; Generado, hecho por nosotros y por confirmar; Falta, todavía vacío.
// `funciona` es lo que ya hace y `todavia` lo que falta desarrollar. `espera` es lo que aparece cuando la portada terminó de dibujarse.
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
    muestra: '/#/atenciones', // la portada es una hoja vacía: en la miniatura se ven mejor los casos
    resumen: 'El médico escribe la historia y el sistema comprueba con el manual de la clínica si sustenta lo que ordena.',
    avance: 'Abierto, con el manual de la clínica y casos de prueba',
    funciona: ['La historia se escribe por secciones y se revisa con cada tecla', 'La ficha del manual de cada diagnóstico, con sus hallazgos y exámenes de un toque', 'Señala lo que falta, y no deja guardar hasta completarlo o asumir la responsabilidad', 'Compara la misma atención con SOAT, EPS, accidentes personales y SCTR', 'Avisa lo que se contradice, con las dos frases a la vista', 'Una segunda lectura con IA, que solo avisa'],
    todavia: ['Conectarse con el sistema de historias clínicas', 'Un acceso con usuario para cada médico'],
    lee: ['datos.js', 'historias-prueba.json'],
    falta: ([codigo, pruebas]) => {
      const tablas = json(codigo), casos = JSON.parse(pruebas).length
      const diagnosticos = tablas.fichas.filter(f => !f.codigo.startsWith('TC-')).length
      // Lo que se publica vacío, las reglas con respaldo y la descripción de las columnas no son datos que pedir.
      const conocidas = ['atenciones', 'historias', 'ordenes', 'diagnosticos', 'reglas', 'fichas', 'prestaciones', 'diccionario']
      return [
        { nombre: 'Manual de la clínica', estado: 'Falta', hoy: 'Vacío', listo: diagnosticos > 0, ya: `${diagnosticos} diagnósticos cargados` },
        { nombre: 'Segunda parte del manual', estado: 'Falta', hoy: 'Todavía no se entrega' },
        { nombre: 'Criterios médicos', estado: 'Generado', hoy: 'Propuestos por nosotros: límites de los avisos, medicinas de cada grupo y antibióticos en SOAT. El manual da dos límites de Glasgow' },
        { nombre: 'Exclusiones de cada seguro', estado: 'Parcial', hoy: 'Las reglas generales que explicó el doctor' },
        { nombre: 'Atenciones', estado: 'Smoke', hoy: `${casos} casos de prueba, ninguno de un paciente real` },
        { nombre: 'Médicos', estado: 'Falta', hoy: 'Cada uno escribe su nombre al guardar' },
        { nombre: 'Medicamentos, estudios y materiales', estado: 'Generado', hoy: `${tablas.prestaciones.length} nombres para reconocer lo escrito, sin los códigos de la clínica` },
        ...Object.entries(tablas).filter(([k]) => !conocidas.includes(k)).map(([k, filas]) => ({ nombre: k, hoy: `${filas.length} filas` }))
      ]
    },
    recibidos: []
  },
  {
    id: 'calculadora', grupo: 'sistemas', nombre: 'Calculadora', repo: 'cps-calculadora', url: 'https://cps-calculadora.vercel.app', datos: '/#/datos',
    resumen: 'Se sube la foto de la receta, el proveedor cotiza y el precio para el paciente sale solo.',
    avance: 'Abierta, con cuentas para la clínica y sus proveedores',
    funciona: ['Una hoja de receta como la de papel, en foto o escrita', '«Copiar enlace» para que cada proveedor ponga sus precios', 'Precio según el seguro y el plan, a cualquier hora', 'Varios proveedores compiten y la clínica elige', 'Vale por lo que sobra: solo se cobra lo usado', 'Facturas por pagar que nacen de la cotización', 'Precios mes a mes, y puntualidad de cada proveedor'],
    todavia: ['Guardar la atención completa en una base compartida', 'Una cuenta por cada área', 'Emitir el comprobante real'],
    lee: ['datos.js'],
    falta: ([codigo]) => {
      const { requeridos, atenciones } = json(codigo)
      const excel = 'La clínica entregó sus compras de material quirúrgico de 2026, que no se publican.'
      const parcial = {
        quirurgicos: null, convenios: null, // su texto ya dice qué llegó
        compras: `${excel} Falta lo de Farmacia`,
        proveedores: `${excel} Traen nombre y RUC. Faltan los contactos`,
        usuarios: 'Hay cuentas para la clínica y sus proveedores. Adentro, un menú simula las áreas'
      }
      return requeridos.map(r => ({ nombre: r.nombre, estado: r.id in parcial ? 'Parcial' : 'Smoke', hoy: parcial[r.id] || r.hoy.replace(/\.$/, '') }))
        .concat({ nombre: 'Sedes y servicios', hoy: `Nombres de trabajo: ${nombres(atenciones.map(a => a.sede))}` })
    },
    recibidos: []
  },
  {
    id: 'jet-farm', grupo: 'sistemas', nombre: 'Jet Farm, compras', repo: 'jet-farm', url: 'https://jet-farm-cps.vercel.app', datos: '/#/datos',
    resumen: 'Compara proveedores, compra e importa, y sigue cada pedido hasta la factura.',
    avance: 'Abierto, con una compra real de prueba preparada',
    funciona: ['La lista se escribe o se pega en una sola caja', 'Los proveedores ponen sus precios con un enlace, en español o inglés', 'Compara las ofertas del mes, propone una y puede pedir todo a un solo proveedor', 'Importación por etapas: cotización, adelanto, pedido, llegada, factura y pago', 'El cliente ve en qué va su pedido, como en un courier', 'Lee el Excel de compras de la clínica, sin datos de pacientes', 'Almacén con lotes y vencimientos'],
    todavia: ['Guardar las compras en una base compartida', 'Que el seguimiento del cliente se actualice solo', 'Predecir precios con más meses de compras'],
    lee: ['diccionario.js', 'datos.js'],
    falta: ([diccionario, codigo]) => {
      const { productos, inicial } = json(codigo)
      const llego = {
        'Precios anteriores': 'Ya lee el Excel de compras de material quirúrgico de 2026, que no se publica. Falta lo de Farmacia',
        'Proveedores': 'El Excel de compras trae nombre y RUC. Faltan los contactos',
        'Trámites de importación': 'La compra de prueba está preparada: jeringa eléctrica, ceftriaxona y ciprofloxacino. Falta el modelo y la cotización'
      }
      const categorias = new Set(productos.map(p => p.categoria)).size
      return [...diccionario.matchAll(/\bnombre: '([^']*)', smoke: '([^']*)'[\s\S]*?\breal: '([^']*)'/g)]
        // Lo que se genera dentro del sistema no hay que pedirlo.
        .filter(([, , , real]) => !/^Nada que pedir/.test(real))
        .map(([, nombre, smoke]) => ({ nombre, ...(llego[nombre] && { estado: 'Parcial' }), hoy: nombre === 'Productos' ? `${productos.length} productos inventados de ${categorias} categorías` : llego[nombre] || smoke }))
        .concat(
          { nombre: 'Farmacias', hoy: `Nombres de trabajo: ${nombres(inicial.pedidos.map(p => p.origen))}` },
          { nombre: 'Quién aprueba las compras', hoy: `Firma «${nombres(inicial.ordenes.map(o => o.firma.nombre))}»` },
          { nombre: 'Reglas de compra', estado: 'Generado', hoy: 'Propuestas por nosotros: calidad, puntualidad y precio pesan igual, y las facturas vencen a 30 días. Falta el margen de venta' }
        )
    },
    recibidos: []
  },
  {
    id: 'ong', grupo: 'sitios', nombre: 'One Sky Peru, ONG', repo: 'clinica-peruano-suiza-ong', url: 'https://cps-ong.vercel.app/?lang=es',
    resumen: 'Presenta la ONG y su trabajo, e invita a donar y participar.',
    avance: '13 páginas en español e inglés',
    funciona: ['Portada «Viva la vida», con cometas y fotos del Perú', 'Se abre en español o inglés según el país', 'Programas, prevención, emergencias y capacitación', 'Donar, preparado para una cuenta en soles y otra en dólares', 'Transparencia, formas de participar y contacto'],
    todavia: ['Recibir donaciones y mensajes', 'Recibir reclamos'],
    lee: ['donation-config.js', 'contact-config.js', 'legal-config.js', 'index.html'],
    falta: ([donar, contacto, legal, inicio]) => [
      { nombre: 'Cuentas para donaciones', estado: 'Falta', hoy: 'Vacías. La página para donar ya está hecha', real: 'Una cuenta en soles y otra en dólares, con titular, banco y CCI', uso: 'Recibir donaciones', listo: verdadero(donar, 'verified') },
      { nombre: 'Contacto', estado: 'Falta', hoy: 'Vacío. El formulario aparece al completarlo', real: 'Correo, teléfono, WhatsApp y dirección', uso: 'Que las personas puedan escribir a la ONG', listo: verdadero(contacto, 'verified') },
      { nombre: 'Datos legales', estado: 'Falta', hoy: 'Vacíos', real: 'Razón social, RUC, partida y representante', uso: 'Dar confianza a quien dona', listo: verdadero(legal, 'verified') },
      { nombre: 'Logo y fotos', estado: 'Generado', hoy: 'Logo provisional y fotos de licencia libre', real: 'Logo final y fotos propias', uso: 'Mostrar el trabajo real de la ONG', quien: 'Marketing' },
      { nombre: 'Posibles donantes', estado: 'Falta', hoy: 'La lista todavía no se entrega', real: 'Personas y empresas a quienes escribir', uso: 'Invitarlos a donar' },
      libro, buscadores(inicio)
    ],
    recibidos: []
  },
  {
    id: 'aviacion', grupo: 'sitios', nombre: 'Jet Farm Aviación', repo: 'clinica-peruano-suiza-jet-farm-aviaci-n', url: 'https://cps-jet-farm-aviacion.vercel.app/?lang=es', espera: '.mapa.listo',
    resumen: 'Ofrece traslado aeromédico de cama a cama y vuelos chárter, en el Perú y a otros países.',
    avance: '6 páginas en español e inglés',
    funciona: ['Planeta con aeropuertos de todo el mundo y el Perú resaltado', 'Origen y destino por ciudad, país o código, con tiempo estimado', 'Traslado aeromédico de cama a cama', 'Vuelos chárter a Machu Picchu, Manu y otros destinos', 'Solicitud de cotización para copiar o imprimir'],
    todavia: ['Recibir las solicitudes por WhatsApp o correo', 'Recibir reclamos'],
    lee: ['fuente/config.cjs'],
    falta: ([config]) => [
      ['whatsapp', 'WhatsApp', 'Número de la empresa', 'Recibir las solicitudes de cotización'],
      ['correo', 'Correo', 'Correo corporativo', 'Recibir solicitudes y documentos'],
      ['telefono', 'Teléfono', 'Número de atención', 'Atender traslados urgentes'],
      ['domicilio', 'Domicilio', 'Como figura en la ficha RUC', 'Completar la información legal']
    ].map(([k, nombre, real, uso]) => ({ nombre, estado: 'Falta', hoy: 'Vacío', real, uso, listo: campo(config, k) !== '' }))
      .concat(
        { nombre: 'Logo y fotos', estado: 'Generado', hoy: 'Nombre en texto y fotos de licencia libre', real: 'Logo final y fotos propias', uso: 'Mostrar los aviones y el servicio reales', quien: 'Marketing' },
        { nombre: 'Aviones y velocidades', estado: 'Generado', hoy: 'Tiempos calculados con velocidades de referencia', real: 'Tipo y velocidad de cada avión', uso: 'Dar un tiempo de vuelo confiable' },
        { nombre: 'Aseguradoras y agencias', estado: 'Falta', hoy: 'Los contactos todavía no se entregan', real: 'Correos de aseguradoras y agencias de turismo', uso: 'Presentarles el servicio' },
        libro, { ...google, listo: verdadero(config, 'publicado') }
      ),
    recibidos: []
  },
  {
    id: 'drogueria', grupo: 'sitios', nombre: 'Jet Farm Droguería', repo: 'clinica-peruano-suiza-jet-farm-droguer-a', url: 'https://cps-jet-farm-drogueria.vercel.app/?lang=es',
    resumen: 'Muestra el catálogo biomédico y arma pedidos de cotización.',
    avance: '7 páginas en español e inglés',
    todavia: ['Recibir requerimientos y ofertas por correo o WhatsApp', 'Recibir reclamos'],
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
