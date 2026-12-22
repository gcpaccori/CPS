// Cómo se explica cada dato de los tres sistemas: [nombre, qué es smoke hoy, qué dato real lo reemplaza, para qué sirve, quién lo entrega].
// El nombre debe ser el mismo que usa el repositorio. Uno nuevo que no esté aquí se muestra en «Otros» con el texto del repositorio.
export const datos = {
  auditor: {
    'Lo que registra el médico': [
      ['Atenciones', '50 atenciones inventadas', 'Atenciones de la clínica con servicio, diagnóstico y seguro, sin nombre ni documento del paciente', 'Es la lista que se revisa', 'Admisión'],
      ['Historias clínicas', '50 historias inventadas', 'Lo que el médico escribió en cada atención: anamnesis, antecedentes y alergias', 'Ahí se busca la frase que cumple cada requisito'],
      ['Órdenes y consumos', '160 órdenes inventadas', 'Recetas, exámenes y hoja de consumo de esas mismas atenciones', 'Es lo que la historia tiene que justificar']
    ],
    'Lo que se debe cumplir': [
      ['Reglas del manual médico', '20 reglas inventadas', 'El manual médico: qué debe constar para cada diagnóstico y orden', 'Decide si una atención se puede registrar'],
      ['Diagnósticos principales', '50 códigos CIE-10 reales, con frecuencias inventadas', 'Los 50 diagnósticos que más atiende la clínica', 'Dice por cuáles reglas empezar']
    ],
    'Productos': [
      ['Medicamentos, estudios y materiales', '94 productos y estudios inventados', 'La lista de Farmacia y Logística, con el código que ya usan', 'Reconoce lo que el médico ordenó', 'Farmacia y Logística']
    ]
  },
  calculadora: {
    'Productos y proveedores': [
      ['Catálogo de productos', '100 productos inventados, del M101 al M200', 'La lista de productos de Farmacia, con su código, nombre, presentación y categoría', 'Admisión elige de esta lista lo que pide el médico', 'Farmacia y Sistemas'],
      ['Material quirúrgico y osteosíntesis', 'Un tornillo y una placa de muestra', 'La lista de placas, tornillos y sets, con medida, zona del cuerpo y si se pueden devolver', 'El médico pide el material exacto de cada cirugía', 'Traumatología, Centro quirúrgico y proveedores'],
      ['Proveedores', '3 empresas inventadas: Andes Médica, Suministros Sur y Nexo Salud', 'Los proveedores actuales, con RUC, contacto y qué vende cada uno', 'Cada solicitud llega a quien vende ese material', 'Logística']
    ],
    'Precios': [
      ['Histórico de compras y precios', 'Un precio inventado por producto y proveedor', 'Lo que la clínica ya pagó: fecha, producto, proveedor, cantidad y precio de cada factura', 'Permite saber si una cotización está cara', 'Farmacia y Logística'],
      ['Porcentajes por aseguradora', '2 convenios inventados, Andino +20 % y Valle +8 %, y uno sin tarifa', 'El porcentaje que se suma al costo según el convenio de cada seguro, con descuento, impuesto y cobertura', 'Con esto el precio sale solo, también de madrugada', 'Contabilidad y Gerencia']
    ],
    'Atenciones y cobro': [
      ['Atenciones cerradas de ejemplo', '50 atenciones inventadas, de la AT-401 a la AT-450', '10 atenciones ya cobradas, sin datos del paciente: qué se pidió, usó y devolvió, y cuánto se facturó', 'Comprueba que la calculadora llega al mismo total que la clínica', 'Admisión, Materiales y Contabilidad'],
      ['Facturación', 'Comprobantes simulados, con números que empiezan en SIM', 'Con qué sistema se emiten las facturas, sus series y cómo se corrige una ya emitida', 'Une cada atención con su factura y evita cobrar dos veces', 'Contabilidad']
    ],
    'Personas': [
      ['Usuarios y responsables', 'Un selector que simula las áreas, sin usuarios', 'Quién entra por cada área y turno, con su correo institucional y qué puede aprobar', 'Cada persona tendrá su acceso y verá solo lo suyo', 'Gerencia']
    ]
  },
  'jet-farm': {
    'Productos y proveedores': [
      ['Productos', '109 productos: 100 insumos, 8 medicamentos y una jeringa electrónica', 'Los 100 productos más comprados por Farmacia, con código, principio activo, marca y presentación', 'Es la lista de lo que se compra y permite comparar genérico con marca', 'Farmacia'],
      ['Proveedores', '4 empresas inventadas, 3 del Perú y 1 del exterior', 'Los proveedores actuales de la clínica, con país y contacto de ventas', 'A ellos se les pide cotización y se les evalúa', 'Logística'],
      ['Precios anteriores', '6 meses de ofertas inventadas', 'Las compras de los últimos 12 meses: fecha, proveedor, cantidad y precio', 'Compara mes a mes y calcula el precio esperado', 'Farmacia y Logística']
    ],
    'Compras en curso': [
      ['Pedidos de farmacia', '7 pedidos inventados de Cusco y Valle', 'Lo que cada farmacia ha pedido y todavía no recibe', 'Dice qué falta comprar', 'Cada farmacia'],
      ['Órdenes de compra', '5 órdenes inventadas, en distintas etapas', 'Las compras ya aprobadas que siguen abiertas, con precio y fecha pactada', 'Sigue cada entrega y avisa los atrasos', 'Logística'],
      ['Trámites de importación', 'Los 6 pasos para importar una jeringa electrónica', 'El modelo exacto de la jeringa y los permisos de DIGEMID y aduanas que necesita', 'Sigue la importación hasta que llega al almacén', 'Gerencia y Logística']
    ],
    'Almacén y pagos': [
      ['Ingresos al almacén', '4 ingresos inventados', 'Lo que ya llegó de las compras abiertas, con guía, lote y vencimiento', 'Da las existencias y despacha primero lo que vence antes', 'Farmacia'],
      ['Facturas y pagos', '1 factura inventada por pagar', 'Las facturas de proveedores que están pendientes de pago', 'Muestra cuánto se debe y cuándo vence', 'Contabilidad']
    ]
  }
}

// Ordena por categoría lo que se leyó del repositorio y le pone su explicación.
export function explicar(id, leidos) {
  const quedan = new Map(leidos.map(x => [x.nombre, x])), lista = []
  for (const [categoria, grupo] of Object.entries(datos[id])) {
    for (const [nombre, hoy, real, uso, quien] of grupo) {
      if (!quedan.delete(nombre)) continue
      lista.push({ categoria, nombre, estado: 'Smoke', hoy, real, uso, ...(quien && { quien }) })
    }
  }
  for (const x of quedan.values()) lista.push({ categoria: 'Otros', estado: 'Smoke', ...x })
  return lista
}
