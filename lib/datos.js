// Cómo se explica cada dato de los tres sistemas: [nombre, qué dato real lo reemplaza, para qué sirve, quién lo entrega].
// Lo que hay hoy no va aquí: se lee del sistema publicado. Un dato nuevo que no esté en esta lista se muestra en «Otros».
export const datos = {
  auditor: {
    'Lo que registra el médico': [
      ['Atenciones', 'Atenciones de la clínica con servicio, diagnóstico y seguro, sin nombre ni documento del paciente', 'Es la lista que se revisa', 'Admisión'],
      ['Historias clínicas', 'Lo que el médico escribió en cada atención: anamnesis, antecedentes y alergias', 'Ahí se busca la frase que cumple cada requisito'],
      ['Órdenes y consumos', 'Recetas, exámenes y hoja de consumo de esas mismas atenciones', 'Es lo que la historia tiene que justificar'],
      ['Seguros', 'Los nombres de todas las aseguradoras, con SOAT y particular', 'Cada seguro puede tener sus propias reglas', 'Contabilidad y Gerencia'],
      ['Sedes y servicios', 'Los nombres oficiales de las sedes y servicios', 'Ordena y busca las atenciones', 'Gerencia'],
      ['Médicos', 'La lista de médicos, con su CMP y especialidad', 'Cada registro queda a nombre de quien lo hizo', 'Gerencia']
    ],
    'Lo que se debe cumplir': [
      ['Reglas del manual médico', 'El manual médico: qué debe constar para cada diagnóstico y orden', 'Decide si una atención se puede registrar'],
      ['Límites de los avisos', 'Los límites que apruebe Auditoría médica: cada cuántas horas, cuántos días y qué signos vitales son posibles', 'El médico corrige o acepta un dato poco creíble antes de guardar', 'Auditoría médica'],
      ['Diagnósticos principales', 'Los 50 que más atiende la clínica', 'Dice por cuáles reglas empezar']
    ],
    'Productos': [
      ['Medicamentos, estudios y materiales', 'La lista de Farmacia y Logística, con el código que ya usan', 'Reconoce lo que el médico ordenó', 'Farmacia y Logística']
    ]
  },
  calculadora: {
    'Productos y proveedores': [
      ['Catálogo de productos', 'La lista de productos de Farmacia, con su código, nombre, presentación y categoría', 'Admisión elige de esta lista lo que pide el médico', 'Farmacia y Sistemas'],
      ['Material quirúrgico y osteosíntesis', 'La lista de placas, tornillos y sets, con medida, zona del cuerpo y si se pueden devolver', 'El médico pide el material exacto de cada cirugía', 'Traumatología, Centro quirúrgico y proveedores'],
      ['Proveedores', 'Los proveedores actuales, con RUC, contacto y qué vende cada uno', 'Cada solicitud llega a quien vende ese material', 'Logística']
    ],
    'Precios': [
      ['Histórico de compras y precios', 'Lo que la clínica ya pagó: fecha, producto, proveedor, cantidad y precio de cada factura', 'Permite saber si una cotización está cara', 'Farmacia y Logística'],
      ['Porcentajes por aseguradora', 'El porcentaje que se suma al costo según el convenio de cada seguro, con descuento, impuesto y cobertura', 'Con esto el precio sale solo, también de madrugada', 'Contabilidad y Gerencia']
    ],
    'Atenciones y cobro': [
      ['Atenciones cerradas de ejemplo', '10 atenciones ya cobradas, sin datos del paciente: qué se pidió, usó y devolvió, y cuánto se facturó', 'Comprueba que la calculadora llega al mismo total que la clínica', 'Admisión, Materiales y Contabilidad'],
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
      ['Proveedores', 'Los proveedores actuales de la clínica, con país y contacto de ventas', 'A ellos se les pide cotización y se les evalúa', 'Logística'],
      ['Precios anteriores', 'Las compras de los últimos 12 meses: fecha, proveedor, cantidad y precio', 'Compara mes a mes y calcula el precio esperado', 'Farmacia y Logística']
    ],
    'Compras en curso': [
      ['Pedidos de farmacia', 'Lo que cada farmacia ha pedido y todavía no recibe', 'Dice qué falta comprar', 'cada farmacia'],
      ['Órdenes de compra', 'Las compras ya aprobadas que siguen abiertas, con precio y fecha pactada', 'Sigue cada entrega y avisa los atrasos', 'Logística'],
      ['Trámites de importación', 'El modelo exacto de la jeringa y los permisos de DIGEMID y aduanas que necesita', 'Sigue la importación hasta que llega al almacén', 'Gerencia y Logística']
    ],
    'Almacén y pagos': [
      ['Ingresos al almacén', 'Lo que ya llegó de las compras abiertas, con guía, lote y vencimiento', 'Da las existencias y despacha primero lo que vence antes', 'Farmacia'],
      ['Facturas y pagos', 'Las facturas de proveedores que están pendientes de pago', 'Muestra cuánto se debe y cuándo vence', 'Contabilidad']
    ],
    'Personas y sedes': [
      ['Farmacias', 'Los nombres oficiales de las farmacias y almacenes', 'Dice quién pidió y a dónde se despacha', 'Gerencia'],
      ['Quién aprueba las compras', 'Las personas que pueden aprobar, con su cargo', 'Cada orden queda a nombre de quien la aprobó', 'Gerencia']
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
      lista.push({ categoria, nombre, estado: leido.estado || 'Smoke', hoy: leido.hoy, real, uso, ...(quien && { quien }) })
    }
  }
  for (const x of quedan.values()) lista.push({ categoria: 'Otros', estado: 'Smoke', real: 'Por definir', ...x })
  return lista
}
