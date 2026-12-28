// El pedido único a la clínica: cada dato se pide una sola vez, aunque lo usen varios proyectos.
// cubre: qué pendientes de cada proyecto resuelve (los nombres de lib/proyectos.js y lib/datos.js).
// entra: dónde se carga en cada proyecto cuando llegue.
// tablas: columnas que se piden, [columna, qué es, { proyecto: columna con la que la recibe }, obligatoria].
// filas: lo que ya va escrito en la tabla, cuando lo que se pide es confirmar una propuesta. Sin tablas, se pide un documento.
// confirmado: el área se dijo en las reuniones. Sin eso es una propuesta nuestra y la página lo dice.

const CONTA = 'Contabilidad y Gerencia'
const A = 'auditor', C = 'calculadora', J = 'jet-farm', O = 'ong', V = 'aviacion', D = 'drogueria'
const CONFIRMAR = [['tema', 'Qué se decide', {}, true], ['propuesta', 'Cómo funciona hoy', {}, true], ['decision', 'Sí, o el cambio', {}, true]]
const datos = t => `Pantalla Datos, «${t}»`

export const pedidos = [
  // ---- Farmacia y Logística ----
  {
    id: 'productos', hoja: 'Productos', area: 'Farmacia y Logística', confirmado: true, nombre: 'Lista de productos',
    pide: 'Todo lo que compra y usa la clínica, con el código que ya tiene.',
    cubre: { [A]: ['Medicamentos, estudios y materiales'], [C]: ['Catálogo de productos'], [J]: ['Productos'], [D]: ['Productos'] },
    entra: { [A]: datos('Productos y estudios'), [C]: datos('Catálogo de productos'), [J]: datos('Productos'), [D]: 'Archivo datos/productos.csv, solo lo que se venderá' },
    tablas: [{ campos: [
      ['codigo', 'Código que ya usa la clínica. Es el mismo en todas las hojas', { [A]: 'codigo_prestacion', [C]: 'codigo', [J]: 'codigo_origen', [D]: 'codigo' }, true],
      ['nombre', 'Nombre del producto', { [A]: 'nombre', [C]: 'nombre', [J]: 'descripcion', [D]: 'producto' }, true],
      ['categoria', 'Medicamento, insumo, equipo, vacuna u otra', { [A]: 'tipo', [C]: 'categoria', [J]: 'categoria', [D]: 'categoria' }, true],
      ['principio_activo', 'Solo en medicamentos', { [C]: 'principio_activo', [J]: 'principio_activo', [D]: 'principio_activo' }],
      ['concentracion', 'Concentración, talla o medida: 500 mg, talla M', { [D]: 'concentracion_o_medida' }],
      ['marca', 'Marca, o «Genérico»', { [J]: 'marca', [D]: 'tipo' }],
      ['presentacion', 'Caja x 100, frasco 1000 ml', { [A]: 'presentacion', [C]: 'presentacion', [J]: 'presentacion', [D]: 'presentacion' }, true],
      ['unidad', 'Unidad en la que se compra: caja, frasco', { [C]: 'unidad', [J]: 'unidad' }, true],
      ['contenido', 'Cuánto trae la presentación: 100', { [J]: 'contenido' }],
      ['unidad_contenido', 'De qué: tableta, ml, ampolla', { [J]: 'unidad_contenido' }],
      ['gasto_6_meses', 'Total comprado en soles. De aquí salen los 100 más comprados', { [J]: 'valor' }]
    ] }]
  },
  {
    id: 'petitorios', hoja: 'Pedidos de farmacia', area: 'Farmacia y Logística', nombre: 'Pedidos de farmacia por atender',
    pide: 'Lo que cada farmacia pidió y todavía no recibe.',
    cubre: { [J]: ['Pedidos de farmacia'] }, entra: { [J]: datos('Pedidos de farmacia') },
    tablas: [{ campos: [
      ['pedido', 'Número del pedido', { [J]: 'pedido' }, true],
      ['fecha', 'Fecha del pedido', { [J]: 'fecha' }, true],
      ['farmacia', 'La de la hoja Sedes', { [J]: 'origen' }, true],
      ['codigo', 'El de la hoja Productos', { [J]: 'codigo_unico' }, true],
      ['cantidad', 'Unidades pedidas', { [J]: 'cantidad' }, true],
      ['orden', 'Orden de compra que ya lo cubre, si existe', { [J]: 'orden' }],
      ['nota', 'Opcional', { [J]: 'nota' }]
    ] }]
  },
  {
    id: 'ordenes', hoja: 'Órdenes abiertas', area: 'Farmacia y Logística', nombre: 'Órdenes de compra abiertas',
    pide: 'Solo las aprobadas que aún no terminan de llegar o de pagarse.',
    cubre: { [J]: ['Órdenes de compra'] }, entra: { [J]: datos('Órdenes de compra') },
    tablas: [{ campos: [
      ['orden', 'Número de la orden', { [J]: 'orden' }, true],
      ['fecha', 'Fecha de aprobación', { [J]: 'fecha' }, true],
      ['codigo', 'El de la hoja Productos', { [J]: 'codigo_unico' }, true],
      ['ruc_proveedor', 'El de la hoja Proveedores', { [J]: 'proveedor_id' }, true],
      ['tipo', 'nacional o importacion', { [J]: 'tipo' }],
      ['cantidad', 'Unidades', { [J]: 'cantidad' }, true],
      ['moneda', 'PEN o USD', { [J]: 'moneda' }, true],
      ['tipo_cambio', 'Solo si es en dólares', { [J]: 'tipo_cambio' }],
      ['precio_unitario', 'Sin IGV', { [J]: 'precio_unitario' }, true],
      ['adelanto_pct', 'Porcentaje de adelanto, si se pactó', { [J]: 'adelanto_pct' }],
      ['adelanto_pagado', 'Lo pagado como adelanto', { [J]: 'adelanto_pagado' }],
      ['fecha_comprometida', 'Entrega pactada', { [J]: 'fecha_comprometida' }, true],
      ['mora_diaria_pct', 'Mora por día de atraso, si hay contrato', { [J]: 'mora_diaria_pct' }],
      ['mora_tope_pct', 'Mora máxima, según contrato', { [J]: 'mora_tope_pct' }],
      ['mora_gracia_dias', 'Días de atraso sin mora', { [J]: 'mora_gracia_dias' }],
      ['contrato', 'Referencia del contrato', { [J]: 'contrato' }],
      ['firmante', 'Quién la aprobó', { [J]: 'firmante' }]
    ] }]
  },
  {
    id: 'ingresos', hoja: 'Ingresos', area: 'Farmacia y Logística', confirmado: true, nombre: 'Lo que ya llegó de esas órdenes',
    pide: 'Solo los ingresos de las órdenes abiertas.',
    cubre: { [J]: ['Ingresos al almacén'] }, entra: { [J]: datos('Ingresos al almacén') },
    tablas: [{ campos: [
      ['orden', 'La de la hoja Órdenes abiertas', { [J]: 'orden' }, true],
      ['fecha', 'Fecha de llegada', { [J]: 'fecha' }, true],
      ['cantidad', 'Unidades recibidas', { [J]: 'cantidad' }, true],
      ['rechazadas', 'Unidades no conformes', { [J]: 'rechazadas' }],
      ['guia', 'Guía o factura de ingreso', { [J]: 'guia' }, true],
      ['lote', 'Obligatorio en medicamentos', { [J]: 'lote' }],
      ['vencimiento', 'Vencimiento del lote', { [J]: 'vencimiento' }]
    ] }]
  },

  // ---- Sistemas ----
  {
    id: 'acceso', hoja: 'Sistema clínico', area: 'Sistemas', confirmado: true, nombre: 'Conexión con el sistema de historias clínicas',
    pide: 'Cómo se puede leer: acceso, conexión o una exportación. No se piden historias de pacientes.',
    cubre: { [A]: ['Atenciones'] }, entra: { [A]: 'Reemplaza los casos de prueba. Antes se pone acceso con usuario' },
    tablas: [{ campos: [
      ['sistema', 'Nombre del sistema y quién lo desarrolló', {}, true],
      ['forma', 'Conexión (API), base de datos o exportación', {}, true],
      ['responsable', 'Con quién se coordina', {}, true],
      ['ambiente_de_prueba', 'Si hay uno sin pacientes reales: sí o no', {}],
      ['condiciones', 'Permisos o contrato que haga falta firmar', {}]
    ] }]
  },

  // ---- Áreas médicas ----
  {
    id: 'manual', hoja: 'Manual', area: 'Auditoría médica', nombre: 'Segunda parte del manual',
    pide: 'Los 50 diagnósticos siguientes. La primera parte ya está cargada.',
    formato: 'Basta el documento, en Word o PDF, como la primera parte.',
    cubre: { [A]: ['Manual de la clínica', 'Segunda parte del manual'] }, entra: { [A]: datos('Fichas del manual') },
    tablas: []
  },
  {
    id: 'criterios', hoja: 'Criterios médicos', area: 'Auditoría médica', nombre: 'Criterios que el doctor debe confirmar',
    pide: 'Ya van escritos con nuestra propuesta. Basta aprobar o corregir cada uno.',
    cubre: { [A]: ['Criterios médicos'] }, entra: { [A]: 'Los avisos que ve el médico. Se ajustan en el código, no se importan' },
    tablas: [{ campos: CONFIRMAR, filas: [
      ['Glasgow para pedir tomografía', 'El manual da dos límites: menor de 14, y 14 o menos. ¿Cuál vale?'],
      ['Medicinas de cada grupo', 'Cuando el manual dice solo «AINEs» u otro grupo, usamos la farmacología general'],
      ['Antibiótico en SOAT', 'Tras varios días con la herida infectada. El mismo día, solo si hay fractura expuesta, mordedura o herida sucia'],
      ['Asumir la responsabilidad', 'El médico puede seguir si escribe un motivo, que queda en el historial'],
      ['Cada cuántas horas', 'Avisar si no es 1, 2, 3, 4, 6, 8, 12, 24, 36, 48, 72, 96 o 168'],
      ['Medicinas que piden número de días', 'Antibióticos, analgésicos, antivirales y corticoides'],
      ['Días de tratamiento', 'Avisar si son más de 180'],
      ['Temperatura', 'Avisar fuera de 24 a 44 °C'],
      ['Presión arterial', 'Avisar si la sistólica sale de 40 a 300 o la diastólica pasa de 200'],
      ['Frecuencia cardiaca', 'Avisar fuera de 20 a 300'],
      ['Edad', 'Avisar si pasa de 115 años']
    ] }]
  },
  {
    id: 'quirurgico', hoja: 'Material quirúrgico', area: 'Traumatología y Centro quirúrgico', nombre: 'Qué material quirúrgico se puede devolver',
    pide: 'Los nombres ya se recibieron con las compras de 2026. Falta la medida, la zona y si se devuelve.',
    cubre: { [C]: ['Material quirúrgico y osteosíntesis'] },
    entra: { [C]: datos('Material quirúrgico y osteosíntesis') },
    tablas: [{ campos: [
      ['codigo', 'Código que ya usan, distinto de los de Productos', { [C]: 'codigo' }, true],
      ['descripcion', 'Tornillo cortical 3,5 mm', { [C]: 'descripcion' }, true],
      ['tipo', 'Tornillo, placa, clavo o set', { [C]: 'tipo' }],
      ['zona', 'Zona del cuerpo', { [C]: 'zona' }],
      ['medida', 'Medida', { [C]: 'medida' }],
      ['unidad', 'Unidad o set', { [C]: 'unidad' }, true],
      ['retornable', 'Si lo que sobra se puede devolver: sí o no', { [C]: 'retornable' }, true],
      ['ruc_proveedor', 'El de la hoja Proveedores', { [C]: 'proveedor' }]
    ] }]
  },
  {
    id: 'estudios', hoja: 'Estudios', area: 'Laboratorio e Imágenes', nombre: 'Estudios y procedimientos',
    pide: 'Análisis, imágenes, procedimientos e interconsultas que un médico puede pedir.',
    cubre: { [A]: ['Medicamentos, estudios y materiales'] }, entra: { [A]: datos('Productos y estudios') },
    tablas: [{ campos: [
      ['codigo', 'Código que ya usan', { [A]: 'codigo_prestacion' }, true],
      ['nombre', 'Radiografía de muñeca, hemograma', { [A]: 'nombre' }, true],
      ['tipo', 'Imagen, Laboratorio, Procedimiento o Interconsulta', { [A]: 'tipo' }, true]
    ] }]
  },
  {
    id: 'permisos', hoja: 'Permisos sanitarios', area: 'Dirección técnica de la droguería', nombre: 'Permisos sanitarios de la droguería',
    pide: 'Los números que se publican en su web, cuando DIGEMID los dé.',
    cubre: { [D]: ['Autorización sanitaria', 'Buenas Prácticas de Almacenamiento'] }, entra: { [D]: 'Archivo contacto-config.js' },
    tablas: [{ campos: [
      ['autorizacion', 'Número de la autorización de DIGEMID', { [D]: 'autorizacion' }, true],
      ['bpa', 'Número del certificado de almacenamiento', { [D]: 'bpa' }, true]
    ] }]
  },

  // ---- Contabilidad y seguros ----
  {
    id: 'compras', hoja: 'Compras', area: CONTA, confirmado: true, nombre: 'Compras de Farmacia de los últimos 12 meses',
    pide: 'Como el Excel de material quirúrgico de 2026, que ya se recibió. Falta lo que compra Farmacia.',
    cubre: { [C]: ['Histórico de compras y precios'], [J]: ['Precios anteriores'] },
    entra: { [C]: datos('Histórico de compras y precios'), [J]: datos('Precios anteriores') },
    tablas: [{ campos: [
      ['fecha', 'Fecha de la compra', { [C]: 'fecha', [J]: 'fecha' }, true],
      ['codigo', 'El de la hoja Productos', { [C]: 'codigo', [J]: 'codigo_unico' }, true],
      ['ruc_proveedor', 'El de la hoja Proveedores', { [C]: 'proveedor', [J]: 'proveedor_id' }, true],
      ['cantidad', 'Cantidad comprada', { [C]: 'cantidad', [J]: 'cantidad' }, true],
      ['unidad', 'Presentación comprada', { [J]: 'unidad' }, true],
      ['moneda', 'PEN o USD', { [C]: 'moneda', [J]: 'moneda' }, true],
      ['tipo_cambio', 'Solo si fue en dólares', { [J]: 'tipo_cambio' }],
      ['precio_unitario', 'Por presentación y sin IGV', { [C]: 'precio_unitario', [J]: 'precio_unitario' }, true],
      ['factura', 'Número de factura', { [C]: 'factura' }],
      ['fecha_prometida', 'Entrega pactada, si la tienen', { [J]: 'fecha_prometida' }],
      ['fecha_recibida', 'Llegada real, si la tienen', { [J]: 'fecha_recibida' }],
      ['conforme', '«conforme» o el problema que hubo', { [J]: 'calidad_observada' }]
    ] }]
  },
  {
    id: 'proveedores', hoja: 'Proveedores', area: CONTA, confirmado: true, nombre: 'Contactos de los proveedores',
    pide: 'El correo y teléfono de ventas. Los nombres y RUC de material quirúrgico ya se recibieron.',
    cubre: { [C]: ['Proveedores'], [J]: ['Proveedores'] },
    entra: { [C]: datos('Proveedores'), [J]: datos('Proveedores') },
    tablas: [{ campos: [
      ['razon_social', 'Como figura en sus facturas', { [C]: 'proveedor', [J]: 'nombre' }, true],
      ['ruc', '11 dígitos. En los del exterior, un código propio', { [C]: 'ruc', [J]: 'ruc' }, true],
      ['pais', 'País de origen', { [J]: 'pais' }, true],
      ['contacto', 'Persona de ventas', { [C]: 'contacto', [J]: 'persona' }],
      ['correo', 'Correo de ventas', { [C]: 'correo', [J]: 'contacto' }, true],
      ['telefono', 'Teléfono de ventas', { [C]: 'telefono' }],
      ['categorias', 'Qué les vende', { [C]: 'categorias' }],
      ['web', 'Página web, si tiene', { [J]: 'web' }],
      ['dias_entrega', 'Cuántos días suele demorar', { [J]: 'dias_entrega' }]
    ] }]
  },
  {
    id: 'atenciones', hoja: 'Atenciones', area: CONTA, confirmado: true, nombre: '10 atenciones ya cobradas',
    pide: 'Con lo pedido, lo usado, lo devuelto y lo que se facturó. Sin datos del paciente ni historia clínica.',
    cubre: { [C]: ['Atenciones cerradas de ejemplo'] }, entra: { [C]: datos('Atenciones cerradas de ejemplo') },
    tablas: [{ campos: [
      ['atencion', 'Un código que no identifique al paciente. Una fila por material', { [C]: 'atencion' }, true],
      ['aseguradora', 'La de la hoja Convenios', { [C]: 'aseguradora' }, true],
      ['codigo', 'El de Productos o Material quirúrgico', { [C]: 'codigo' }, true],
      ['solicitado', 'Unidades pedidas', { [C]: 'solicitado' }],
      ['entregado', 'Unidades entregadas', { [C]: 'entregado' }],
      ['usado', 'Unidades según la hoja de consumo', { [C]: 'usado' }, true],
      ['devuelto', 'Unidades devueltas', { [C]: 'devuelto' }],
      ['costo_unitario', 'Lo que costó a la clínica', { [C]: 'costo_unitario' }, true],
      ['precio_venta_unitario', 'Lo que se cobró por unidad', { [C]: 'precio_venta_unitario' }],
      ['total_facturado', 'Total cobrado por la línea', { [C]: 'total_facturado' }, true]
    ] }]
  },
  {
    id: 'convenios', hoja: 'Convenios', area: 'Contabilidad y Gerencia', confirmado: true, nombre: 'Porcentajes de cada seguro y plan',
    pide: 'Lo que se suma al costo en EPS, SOAT e internacional, plan por plan. Hoy solo hay dos dichos por el doctor.',
    cubre: { [C]: ['Porcentajes por aseguradora'] },
    entra: { [C]: datos('Porcentajes por aseguradora') },
    tablas: [{ campos: [
      ['aseguradora', 'El mismo nombre en todas las hojas', { [C]: 'aseguradora' }, true],
      ['tipo_seguro', 'EPS, SOAT, internacional o particular', { [C]: 'tipo_seguro' }, true],
      ['plan', 'Nombre del plan, o vacío si es igual para todos', { [C]: 'plan' }],
      ['categoria', 'Categoría de producto, o «Todas»', { [C]: 'categoria' }],
      ['porcentaje_sobre_costo', 'Cuánto se suma al costo', { [C]: 'porcentaje_sobre_costo' }, true],
      ['descuento', 'En porcentaje', { [C]: 'descuento' }],
      ['impuesto', 'IGV que se suma, en porcentaje. Confirmar si va en SOAT', { [C]: 'impuesto' }],
      ['cobertura', 'Porcentaje que paga el seguro', { [C]: 'cobertura' }],
      ['desde', 'Vigente desde', { [C]: 'desde' }],
      ['hasta', 'Vigente hasta', { [C]: 'hasta' }],
      ['aprobacion_automatica', 'Si el precio puede salir sin que nadie lo revise', { [C]: 'aprobacion_automatica' }]
    ] }]
  },
  {
    id: 'exclusiones', hoja: 'Exclusiones de seguros', area: 'Seguros y convenios', nombre: 'Lo que no cubre cada seguro',
    pide: 'La lista detallada. Ya van escritas las reglas generales que explicó el doctor.',
    cubre: { [A]: ['Exclusiones de cada seguro'] }, entra: { [A]: 'Los avisos de cobertura de cada atención. Se ajustan en el código, no se importan' },
    tablas: [{ campos: [['seguro', 'Tipo de seguro', {}, true], ['regla_actual', 'Cómo funciona hoy', {}, true], ['no_cubre', 'Qué más no cubre', {}, true], ['salvo', 'Cuándo sí lo cubre', {}]], filas: [
      ['SOAT', 'Solo lo relacionado con el accidente de tránsito'],
      ['EPS', 'Cubre de todo'],
      ['Accidentes personales', 'Solo accidentes, no enfermedades'],
      ['SCTR', 'Solo accidentes de trabajo'],
      ['Internacional', 'Sin reglas todavía']
    ] }]
  },
  {
    id: 'pagos', hoja: 'Facturas por pagar', area: 'Contabilidad y Gerencia', nombre: 'Facturas de proveedores por pagar',
    pide: 'Solo las de las órdenes abiertas.',
    cubre: { [J]: ['Facturas y pagos'] }, entra: { [J]: datos('Facturas y pagos') },
    tablas: [{ campos: [
      ['factura', 'Número', { [J]: 'factura' }, true],
      ['orden', 'La de la hoja Órdenes abiertas', { [J]: 'orden' }, true],
      ['fecha', 'Emisión', { [J]: 'fecha' }, true],
      ['vencimiento', 'Fecha límite de pago', { [J]: 'vencimiento' }, true],
      ['moneda', 'PEN o USD', { [J]: 'moneda' }],
      ['importe', 'Sin IGV', { [J]: 'importe' }, true],
      ['igv', 'Importe del IGV', { [J]: 'igv' }],
      ['pagado', 'Lo pagado hasta hoy', { [J]: 'pagado' }]
    ] }]
  },
  {
    id: 'facturacion', hoja: 'Facturación', area: 'Contabilidad y Gerencia', nombre: 'Cómo factura la clínica',
    pide: 'El sistema con el que emiten y cómo corrigen un comprobante ya emitido.',
    cubre: { [C]: ['Facturación'] }, entra: { [C]: 'Se configura al conectar el sistema de facturación' },
    tablas: [{ campos: [
      ['sistema', 'Sistema que emite', { [C]: 'sistema' }, true],
      ['serie', 'Series en uso', { [C]: 'serie' }, true],
      ['tipo', 'Factura o boleta', { [C]: 'tipo' }, true],
      ['impuesto', 'Impuesto que se aplica', { [C]: 'impuesto' }],
      ['ajuste', 'Cómo se corrige uno ya emitido', { [C]: 'ajuste' }, true]
    ] }]
  },
  {
    id: 'cuenta', hoja: 'Cuentas de la ONG', area: CONTA, nombre: 'Cuentas para donaciones',
    pide: 'Una en soles y otra en dólares, a nombre de la ONG y confirmadas por el banco. Se publican.',
    cubre: { [O]: ['Cuentas para donaciones'] }, entra: { [O]: 'Archivo donation-config.js' },
    tablas: [{ campos: [
      ['moneda', 'PEN o USD. Una fila por cuenta', { [O]: 'accounts' }, true],
      ['titular', 'Titular de la cuenta', { [O]: 'beneficiary' }, true],
      ['banco', 'Banco', { [O]: 'bank' }, true],
      ['cci', '20 dígitos', { [O]: 'cci' }, true],
      ['swift', 'Para recibir del extranjero', { [O]: 'swift' }],
      ['cuenta', 'Número de cuenta para el extranjero', { [O]: 'account' }],
      ['direccion_banco', 'Dirección del banco', { [O]: 'bankAddress' }],
      ['pago_con_tarjeta', 'Página de pago, si la contratan', { [O]: 'cardUrl' }]
    ] }]
  },

  // ---- Gerencia ----
  {
    id: 'sedes', hoja: 'Sedes', area: 'Gerencia', nombre: 'Sedes, farmacias y servicios',
    pide: 'Los nombres oficiales, para que la Calculadora y Jet Farm digan lo mismo.',
    cubre: { [C]: ['Sedes y servicios'], [J]: ['Farmacias'] },
    entra: { [C]: 'Se configura al implementar', [J]: 'Sale de la tabla «Pedidos de farmacia»' },
    tablas: [{ campos: [
      ['sede', 'Nombre oficial', { [C]: 'sede' }, true],
      ['farmacia', 'Farmacia o almacén que tiene, si tiene', { [J]: 'origen' }],
      ['servicios', 'Servicios que atiende', { [C]: 'servicio' }, true]
    ] }]
  },
  {
    id: 'personas', hoja: 'Personas', area: 'Gerencia', nombre: 'Quién usará cada sistema',
    pide: 'Una fila por persona, médicos incluidos, y qué puede aprobar cada una.',
    cubre: { [A]: ['Médicos'], [C]: ['Usuarios y responsables'], [J]: ['Quién aprueba las compras'] },
    entra: { [A]: 'Se crean los accesos al implementar', [C]: 'Se crean los accesos al implementar', [J]: 'Se crean los accesos al implementar' },
    tablas: [{ campos: [
      ['nombre', 'Nombres y apellidos', { [A]: 'profesional', [C]: 'medico', [J]: 'firmante' }, true],
      ['area', 'Área', { [C]: 'area' }, true],
      ['cargo', 'Cargo', { [C]: 'cargo' }, true],
      ['sede', 'La de la hoja Sedes', {}, true],
      ['turno', 'Día, noche o ambos', { [C]: 'turno' }],
      ['correo_institucional', 'Con él entrará al sistema', { [C]: 'correo_institucional' }, true],
      ['aprueba', 'Precios, compras, reglas o nada', { [C]: 'aprueba' }],
      ['cmp', 'Solo médicos', { [C]: 'cmp' }],
      ['especialidad', 'Solo médicos', { [C]: 'especialidad' }]
    ] }]
  },
  {
    id: 'importacion', hoja: 'Importación', area: 'Gerencia', confirmado: true, nombre: 'La jeringa eléctrica de la compra de prueba',
    pide: 'El modelo exacto. Con él se pide la cotización y se consultan los permisos.',
    cubre: { [J]: ['Trámites de importación'] }, entra: { [J]: datos('Trámites de importación') },
    tablas: [{ campos: [
      ['orden', 'La de la hoja Órdenes abiertas, si ya existe', { [J]: 'orden' }],
      ['producto', 'Nombre del equipo', { [J]: 'item' }, true],
      ['modelo', 'Modelo exacto', { [J]: 'modelo' }, true],
      ['fabricante', 'Fabricante o vendedor', { [J]: 'proveedor' }, true],
      ['pais', 'País de origen', { [J]: 'pais' }, true],
      ['cantidad', 'Unidades', { [J]: 'cantidad' }],
      ['moneda', 'PEN o USD', { [J]: 'moneda' }],
      ['precio_unitario', 'Precio de compra', { [J]: 'precio_unitario' }]
    ] }]
  },
  {
    id: 'reglas-compra', hoja: 'Reglas de compra', area: 'Gerencia', nombre: 'Reglas de compra y venta de Jet Farm',
    pide: 'Ya van escritas con nuestra propuesta. Falta sobre todo el margen de venta.',
    cubre: { [J]: ['Reglas de compra'] }, entra: { [J]: 'Menú Más, «Pendientes por área», y el margen de venta' },
    tablas: [{ campos: CONFIRMAR, filas: [
      ['Margen de venta', 'Sin definir: hoy se muestra solo el costo'],
      ['Certificado sanitario', 'Sin definir: ¿se tramita antes o después de pagar el adelanto?'],
      ['Evaluar proveedores', 'Calidad, puntualidad y precio pesan igual'],
      ['Plazo para pagar', '30 días desde la factura, si el proveedor no indica otro'],
      ['Mora por atraso', 'Desde el tercer día, con el porcentaje y el tope del contrato'],
      ['Comparar precios', 'Siempre sin IGV']
    ] }]
  },
  {
    id: 'contacto', hoja: 'Contacto de las webs', area: 'Gerencia', nombre: 'Correo, WhatsApp y teléfono de cada web',
    pide: 'Por ahora basta una sola atención para las tres. Se publican.',
    cubre: { [O]: ['Contacto'], [V]: ['WhatsApp', 'Correo', 'Teléfono'], [D]: ['Correo y WhatsApp'] },
    entra: { [O]: 'Archivo contact-config.js', [V]: 'Archivo fuente/config.cjs', [D]: 'Archivo contacto-config.js' },
    tablas: [{ campos: [
      ['web', 'ONG, Aviación, Droguería o «Todas»', {}, true],
      ['correo', 'Correo de la empresa, no personal', { [O]: 'email', [V]: 'correo', [D]: 'correo' }, true],
      ['whatsapp', 'Con código de país', { [O]: 'whatsapp', [V]: 'whatsapp', [D]: 'whatsapp' }, true],
      ['telefono', 'Número de atención', { [O]: 'phone', [V]: 'telefono' }],
      ['direccion', 'Dónde atienden', { [O]: 'address' }],
      ['horario', 'Horario de atención', { [O]: 'hours' }]
    ] }]
  },
  {
    id: 'lanzamiento', hoja: 'Lanzamiento', area: 'Gerencia', nombre: 'Dominio y visto bueno de cada web',
    pide: 'Una dirección propia para cada una, y el visto bueno cuando lo demás esté completo.',
    cubre: { [O]: ['Aparecer en Google'], [V]: ['Aparecer en Google'], [D]: ['Aparecer en Google'] },
    entra: { [O]: 'Se quita noindex de sus páginas', [V]: 'publicado en fuente/config.cjs', [D]: 'Se quita noindex en tools/build.mjs' },
    tablas: [{ campos: [
      ['web', 'ONG, Aviación o Droguería', {}, true],
      ['aprobada', 'sí o no', {}, true],
      ['dominio', 'La dirección definitiva', { [V]: 'sitio' }]
    ] }]
  },
  {
    id: 'aviones', hoja: 'Aviones', area: 'Gerencia', nombre: 'Aviones y velocidades',
    pide: 'Para confirmar los tiempos de vuelo que hoy se calculan con velocidades de referencia.',
    cubre: { [V]: ['Aviones y velocidades'] }, entra: { [V]: 'Archivo app.js' },
    tablas: [{ campos: [
      ['avion', 'Tipo de avión', {}, true],
      ['velocidad_km_h', 'Velocidad de crucero', {}, true],
      ['alcance_km', 'Hasta dónde llega sin escala', {}],
      ['servicio', 'Aeromédico, chárter o ambos', {}, true]
    ] }]
  },
  {
    id: 'difusion', hoja: 'Contactos', area: 'Gerencia', nombre: 'A quién presentar las webs',
    pide: 'Posibles donantes para la ONG, y aseguradoras y agencias de turismo para Aviación.',
    cubre: { [O]: ['Posibles donantes'], [V]: ['Aseguradoras y agencias'] },
    entra: { [O]: 'Se usa para las invitaciones. No se publica', [V]: 'Se usa para las presentaciones. No se publica' },
    tablas: [{ campos: [
      ['para', 'ONG o Aviación', {}, true],
      ['tipo', 'Donante, aseguradora o agencia', {}, true],
      ['nombre', 'Persona o empresa', {}, true],
      ['correo', 'Correo de contacto', {}, true],
      ['acepta_correos', 'Si aceptó recibir mensajes: sí o no', {}, true]
    ] }]
  },

  // ---- Legal y Marketing ----
  {
    id: 'empresas', hoja: 'Empresas', area: 'Legal', nombre: 'Ficha RUC y estatuto',
    pide: 'Solo dos empresas: la ONG y Jet Farm. Aviación y Droguería muestran el mismo RUC, pero una dice «Jet Farm» y la otra «JETFAR».',
    cubre: { [O]: ['Datos legales'], [V]: ['Domicilio'], [D]: ['Domicilio fiscal', 'Razón social, RUC y objeto social'] },
    entra: { [O]: 'Archivo legal-config.js', [V]: 'Archivo fuente/config.cjs', [D]: 'contacto-config.js y tools/build.mjs' },
    tablas: [{ campos: [
      ['razon_social', 'Como figura en la ficha RUC', { [O]: 'legalName', [V]: 'razón social', [D]: 'razón social' }, true],
      ['ruc', '11 dígitos', { [O]: 'ruc', [V]: 'RUC', [D]: 'RUC' }, true],
      ['domicilio_fiscal', 'Como figura en la ficha RUC', { [O]: 'address', [V]: 'domicilio', [D]: 'domicilio' }, true],
      ['partida', 'Partida registral', { [O]: 'registry' }, true],
      ['representante', 'Representante legal', { [O]: 'representative' }, true],
      ['objeto_social', 'Según el estatuto', { [D]: 'objeto social' }, true]
    ] }]
  },
  {
    id: 'libro', hoja: 'Libro de Reclamaciones', area: 'Legal', nombre: 'Libro de Reclamaciones',
    pide: 'Un correo que los reciba y una persona que responda. Legal confirma si a la ONG le toca.',
    cubre: { [O]: ['Libro de Reclamaciones'], [V]: ['Libro de Reclamaciones'], [D]: ['Libro de Reclamaciones'] },
    entra: { [O]: 'Página Libro de Reclamaciones', [V]: 'Página Libro de Reclamaciones', [D]: 'Página Libro de Reclamaciones' },
    tablas: [{ campos: [
      ['empresa', 'ONG o Jet Farm', {}, true],
      ['responsable', 'Quién responde los reclamos', {}, true],
      ['correo', 'Dónde se reciben', {}, true],
      ['numeracion', 'Desde qué número empieza', {}]
    ] }]
  },
  {
    id: 'imagen', hoja: 'Logos y fotos', area: 'Marketing', confirmado: true, nombre: 'Logos y fotos propias',
    pide: 'El logo final y fotos reales de cada web, con permiso de quienes aparecen.',
    formato: 'Logo en SVG o PDF. Fotos en JPG, de 2000 píxeles o más.',
    cubre: { [O]: ['Logo y fotos'], [V]: ['Logo y fotos'], [D]: ['Logo y fotos'] },
    entra: { [O]: 'Imágenes del sitio', [V]: 'Carpeta assets', [D]: 'Carpeta assets/fotos' },
    tablas: [{ campos: [
      ['web', 'ONG, Aviación o Droguería', {}, true],
      ['archivo', 'Nombre del archivo', {}, true],
      ['que_muestra', 'Almacén, avión, charla de salud', {}, true],
      ['permiso', 'Si las personas autorizaron publicarla', {}, true]
    ] }]
  }
]

// Columnas que un sistema acepta y no se piden: las llena el propio sistema o quien lo configura.
export const noSePiden = {
  // Las atenciones, historias y órdenes llegarán con la conexión al sistema clínico, y las fichas y reglas salen del manual.
  [A]: ['codigo_atencion', 'sede', 'servicio', 'cobertura', 'codigo_diagnostico', 'historia_disponible', 'anamnesis', 'antecedentes', 'alergias', 'signos_vitales', 'examen_fisico', 'hospitalizacion', 'linea', 'motivo', 'dosis', 'procedimiento', 'zona', 'cantidad_informe', 'cantidad_hoja_consumo', 'periodo', 'orden_frecuencia', 'sistema_codificacion', 'codigo', 'descripcion', 'frecuencia', 'especialidad', 'estado_revision', 'prestacion', 'evidencias', 'condicion_todas_o_alguna', 'mensaje', 'diagnostico', 'relato', 'examen', 'justificacion', 'diferenciales', 'laboratorio', 'cultivos', 'radiografia', 'tomografia', 'ecografia', 'otros', 'tratamiento', 'notas', 'interconsulta', 'glasgow', 'pagina', 'manual'],
  [C]: [],
  [J]: ['codigo_unico', 'grupo_equivalencia', 'validado_por_farmacia', 'periodo', 'criterio_top_100', 'tipo_registro', 'condiciones', 'incidencia', 'entregas', 'a_tiempo', 'conformes', 'clasificacion', 'hito', 'documento_aplicable', 'autoridad', 'estado', 'responsable', 'referencia', 'salida', 'destino', 'cotizacion', 'cotizacion_fecha', 'adelanto_fecha', 'pedido_fecha', 'precio_venta']
}
