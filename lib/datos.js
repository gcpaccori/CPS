// Cómo se explica cada dato de los tres sistemas: [nombre, qué dato real lo reemplaza, para qué sirve, quién lo entrega].
// Lo que hay hoy no va aquí: se lee del sistema publicado. Un dato nuevo que no esté en esta lista se muestra en «Otros».
export const datos = {
  auditor: {
    'Manual': [
      ['Manual de la clínica', 'Los diagnósticos más frecuentes, con lo que debe constar en cada uno', 'Decide qué falta en cada historia', 'Auditoría médica'],
      ['Segunda parte del manual', 'Los 50 diagnósticos siguientes', 'Cubre los casos que hoy no tienen ficha', 'Auditoría médica'],
      ['Criterios médicos', 'La decisión del doctor sobre cada criterio, empezando por el límite de Glasgow que vale', 'Los avisos siguen lo que la clínica decide', 'Auditoría médica']
    ],
    'Seguros': [
      ['Exclusiones de cada seguro', 'La lista detallada de lo que no cubren SOAT, EPS y los demás', 'Avisa qué debe pagar el paciente', 'Seguros y convenios']
    ],
    'Atenciones y personas': [
      ['Atenciones', 'Conexión con el sistema de historias clínicas', 'El médico trabaja con sus propios pacientes', 'Sistemas'],
      ['Médicos', 'La lista de médicos, con su CMP y especialidad', 'Cada registro queda a nombre de quien lo hizo', 'Gerencia'],
      ['Medicamentos, estudios y materiales', 'La lista de Farmacia, Laboratorio e Imágenes, con el código que ya usan', 'Reconoce lo que el médico ordenó', 'Farmacia y Logística']
    ]
  },
  calculadora: {
    'Productos y proveedores': [
      ['Catálogo de productos', 'La lista de productos de Farmacia, con su código, nombre, presentación y categoría', 'Admisión elige de esta lista lo que pide el médico', 'Farmacia y Sistemas'],
      ['Material quirúrgico y osteosíntesis', 'De cada material: medida, zona del cuerpo y si se puede devolver', 'El médico pide el material exacto de cada cirugía', 'Traumatología, Centro quirúrgico y proveedores'],
      ['Proveedores', 'El correo y teléfono de ventas de cada uno', 'Cada solicitud llega a quien vende ese material', 'Contabilidad']
    ],
    'Precios': [
      ['Histórico de compras y precios', 'Las compras de Farmacia de los últimos 12 meses', 'Permite saber si una cotización está cara', 'Contabilidad'],
      ['Porcentajes por aseguradora', 'El porcentaje de cada seguro y de cada plan, y si lleva IGV', 'Con esto el precio sale solo, también de madrugada', 'Contabilidad y Gerencia']
    ],
    'Atenciones y cobro': [
      ['Atenciones cerradas de ejemplo', '10 atenciones ya cobradas, sin datos del paciente: qué se pidió, usó y devolvió, y cuánto se facturó', 'Comprueba que la calculadora llega al mismo total que la clínica', 'Contabilidad'],
      ['Facturación', 'Con qué sistema se emiten las facturas, sus series y cómo se corrige una ya emitida', 'Une cada atención con su factura y evita cobrar dos veces', 'Contabilidad']
    ],
    'Personas': [
      ['Usuarios y responsables', 'Quién entra por cada área y turno, con su correo institucional y qué puede aprobar', 'Cada persona tendrá su acceso y verá solo lo suyo', 'Gerencia'],
      ['Sedes y servicios', 'Los nombres oficiales de las sedes y servicios', 'Admisión los elige en cada solicitud', 'Gerencia']
    ]
  },
  'jet-farm': {
    'Productos y proveedores': [
      ['Productos', 'Los 100 productos más comprados por Farmacia, con código, principio activo, marca y presentación', 'Es la lista de lo que se compra y permite comparar genérico con marca', 'Farmacia'],
      ['Proveedores', 'El correo de ventas de cada uno, y su país', 'A ellos se les pide cotización y se les evalúa', 'Contabilidad'],
      ['Precios anteriores', 'Las compras de Farmacia de los últimos 12 meses', 'Compara mes a mes y calcula el precio esperado', 'Contabilidad']
    ],
    'Compras en curso': [
      ['Pedidos de farmacia', 'Lo que cada farmacia ha pedido y todavía no recibe', 'Dice qué falta comprar', 'cada farmacia'],
      ['Órdenes de compra', 'Las compras ya aprobadas que siguen abiertas, con precio y fecha pactada', 'Sigue cada entrega y avisa los atrasos', 'Logística'],
      ['Trámites de importación', 'El modelo exacto de la jeringa y si el certificado sanitario va antes del adelanto', 'Sigue la importación hasta que llega al almacén', 'Gerencia y Logística']
    ],
    'Almacén y pagos': [
      ['Ingresos al almacén', 'Lo que ya llegó de las compras abiertas, con guía, lote y vencimiento', 'Da las existencias y despacha primero lo que vence antes', 'Farmacia'],
      ['Facturas y pagos', 'Las facturas de proveedores que están pendientes de pago', 'Muestra cuánto se debe y cuándo vence', 'Contabilidad']
    ],
    'Personas y sedes': [
      ['Farmacias', 'Los nombres oficiales de las farmacias y almacenes', 'Dice quién pidió y a dónde se despacha', 'Gerencia'],
      ['Quién aprueba las compras', 'Las personas que pueden aprobar, con su cargo', 'Cada orden queda a nombre de quien la aprobó', 'Gerencia'],
      ['Reglas de compra', 'El margen de venta y el visto bueno a cada regla', 'Compara proveedores y pone precio como la clínica decide', 'Gerencia']
    ]
  }
}

// Ordena por categoría lo que se leyó del sistema y le pone su explicación.
export function explicar(id, leidos) {
  const quedan = new Map(leidos.map(x => [x.nombre, x])), lista = []
  for (const [categoria, grupo] of Object.entries(datos[id])) {
    for (const [nombre, real, uso, quien] of grupo) {
      const leido = quedan.get(nombre)
      if (!quedan.delete(nombre)) continue
      lista.push({ categoria, nombre, estado: leido.estado || 'Smoke', hoy: leido.hoy, ...(leido.listo && { listo: true, ya: leido.ya }), real, uso, ...(quien && { quien }) })
    }
  }
  for (const x of quedan.values()) lista.push({ categoria: 'Otros', estado: 'Smoke', real: 'Por definir', ...x })
  return lista
}
