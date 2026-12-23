// El pedido único a la clínica: cada dato se pide una sola vez, aunque lo usen varios proyectos.
// cubre: qué pendientes de cada proyecto resuelve (los nombres de lib/proyectos.js y lib/datos.js).
// entra: dónde se carga en cada proyecto cuando llegue.
// tablas: columnas que se piden, [columna, qué es, { proyecto: columna con la que la recibe }, obligatoria].
// confirmado: el área se dijo en las reuniones. Sin eso es una propuesta nuestra y la página lo dice.

const A = 'auditor', C = 'calculadora', J = 'jet-farm', O = 'ong', V = 'aviacion', D = 'drogueria'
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
    id: 'compras', hoja: 'Compras', area: 'Farmacia y Logística', confirmado: true, nombre: 'Compras de los últimos 12 meses',
    pide: 'Una fila por producto comprado, como figura en la factura.',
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
    id: 'proveedores', hoja: 'Proveedores', area: 'Farmacia y Logística', nombre: 'Proveedores actuales',
    pide: 'Los que ya venden a la clínica, también los de material quirúrgico y los del exterior.',
    cubre: { [C]: ['Proveedores'], [J]: ['Proveedores'] },
    entra: { [C]: datos('Proveedores'), [J]: datos('Proveedores') },
    tablas: [{ campos: [
      ['razon_social', 'Como figura en sus facturas', { [C]: 'proveedor', [J]: 'nombre' }, true],
      ['ruc', '11 dígitos. En los del exterior, un código propio', { [C]: 'ruc', [J]: 'proveedor_id' }, true],
      ['pais', 'País de origen', { [J]: 'pais' }, true],
      ['contacto', 'Persona de ventas', { [C]: 'contacto' }],
      ['correo', 'Correo de ventas', { [C]: 'correo', [J]: 'contacto' }, true],
      ['telefono', 'Teléfono de ventas', { [C]: 'telefono' }],
      ['categorias', 'Qué les vende', { [C]: 'categorias' }],
      ['dias_entrega', 'Cuántos días suele demorar', { [J]: 'dias_entrega' }]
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
    id: 'atenciones', hoja: 'Atenciones', area: 'Sistemas, con Admisión', nombre: 'Atenciones ya cerradas y cobradas',
    pide: '50 atenciones, las mismas para el Auditor y la Calculadora. Sin nombre, documento ni teléfono del paciente.',
    cubre: { [A]: ['Atenciones', 'Historias clínicas', 'Órdenes y consumos'], [C]: ['Atenciones cerradas de ejemplo'] },
    entra: { [A]: 'Pantalla Datos, «Atenciones», «Historias clínicas» y «Órdenes y consumos»', [C]: datos('Atenciones cerradas de ejemplo') },
    tablas: [
      { nombre: 'Una fila por atención', campos: [
        ['atencion', 'Un código que no identifique al paciente', { [A]: 'codigo_atencion', [C]: 'atencion' }, true],
        ['sede', 'La de la hoja Sedes', { [A]: 'sede' }],
        ['servicio', 'Traumatología, emergencia', { [A]: 'servicio' }],
        ['aseguradora', 'La de la hoja Convenios', { [A]: 'cobertura', [C]: 'aseguradora' }, true],
        ['codigo_diagnostico', 'CIE-10 principal', { [A]: 'codigo_diagnostico' }, true],
        ['anamnesis', 'Lo que el médico escribió, sin datos personales', { [A]: 'anamnesis' }, true],
        ['antecedentes', 'Antecedentes registrados', { [A]: 'antecedentes' }],
        ['alergias', 'Alergias registradas, o «no refiere»', { [A]: 'alergias' }]
      ] },
      { nombre: 'Una fila por cada orden o material', hoja: 'Órdenes y consumo', campos: [
        ['atencion', 'El mismo código de la hoja anterior', { [A]: 'codigo_atencion', [C]: 'atencion' }, true],
        ['linea', '1, 2, 3 dentro de la atención', { [A]: 'linea' }, true],
        ['codigo', 'El de Productos, Material quirúrgico o Estudios', { [A]: 'codigo_prestacion', [C]: 'codigo' }, true],
        ['motivo', 'Para qué se indicó', { [A]: 'motivo' }],
        ['dosis', 'Dosis e indicación, en medicamentos', { [A]: 'dosis' }],
        ['procedimiento', 'Cirugía en la que se usó el material', { [A]: 'procedimiento' }],
        ['zona', 'Zona intervenida', { [A]: 'zona' }],
        ['cantidad_informe', 'Unidades según el informe operatorio', { [A]: 'cantidad_informe' }],
        ['solicitado', 'Unidades pedidas', { [C]: 'solicitado' }],
        ['entregado', 'Unidades entregadas', { [C]: 'entregado' }],
        ['usado', 'Unidades según la hoja de consumo', { [A]: 'cantidad_hoja_consumo', [C]: 'usado' }, true],
        ['devuelto', 'Unidades devueltas', { [C]: 'devuelto' }],
        ['costo_unitario', 'Lo que costó a la clínica', { [C]: 'costo_unitario' }, true],
        ['precio_venta_unitario', 'Lo que se cobró por unidad', { [C]: 'precio_venta_unitario' }],
        ['total_facturado', 'Total cobrado por la línea', { [C]: 'total_facturado' }, true]
      ] }
    ]
  },
  {
    id: 'diagnosticos', hoja: 'Diagnósticos', area: 'Sistemas, con Admisión', nombre: 'Los 50 diagnósticos más frecuentes',
    pide: 'Contados en los últimos 6 meses.',
    cubre: { [A]: ['Diagnósticos principales'] }, entra: { [A]: datos('Diagnósticos principales') },
    tablas: [{ campos: [
      ['codigo', 'Código CIE-10', { [A]: 'codigo' }, true],
      ['descripcion', 'Nombre del diagnóstico', { [A]: 'descripcion' }, true],
      ['puesto', 'Del 1 al 50', { [A]: 'orden_frecuencia' }],
      ['atenciones', 'Cuántas atenciones hubo', { [A]: 'frecuencia' }],
      ['periodo', 'Meses que se contaron', { [A]: 'periodo' }],
      ['especialidad', 'La que más lo usa', { [A]: 'especialidad' }]
    ] }]
  },

  // ---- Áreas médicas ----
  {
    id: 'manual', hoja: 'Reglas médicas', area: 'Auditoría médica', nombre: 'Manual médico',
    pide: 'El manual vigente. Con él se llenan las reglas, empezando por los 50 diagnósticos más frecuentes.',
    cubre: { [A]: ['Reglas del manual médico'] }, entra: { [A]: 'Pantalla Reglas' },
    tablas: [{ campos: [
      ['codigo_diagnostico', 'A qué diagnóstico aplica, o * para todos', { [A]: 'codigo_diagnostico' }, true],
      ['prestacion', 'Medicamento, estudio o material', { [A]: 'prestacion' }, true],
      ['aseguradora', 'Seguro al que aplica, o * para todos', { [A]: 'cobertura' }, true],
      ['debe_constar', 'Lo que la historia tiene que decir', { [A]: 'evidencias' }, true],
      ['todas_o_alguna', 'Si se exige todo o basta uno', { [A]: 'condicion_todas_o_alguna' }, true],
      ['mensaje', 'Aviso que verá el médico', { [A]: 'mensaje' }],
      ['seccion', 'Página o sección del manual', { [A]: 'seccion' }]
    ] }]
  },
  {
    id: 'limites', hoja: 'Límites de los avisos', area: 'Auditoría médica', nombre: 'Límites para avisar de un dato poco creíble',
    pide: 'Basta una fila: confirmar o corregir los límites que proponemos. El médico corrige el dato o toca «Está bien» antes de guardar.',
    cubre: { [A]: ['Límites de los avisos'] }, entra: { [A]: 'Los avisos que ve el médico al escribir. Se ajustan en el código, no se importan' },
    tablas: [{ campos: [
      ['intervalos_en_horas', 'Cada cuántas horas es habitual indicar un medicamento. Proponemos 1, 2, 3, 4, 6, 8, 12, 24, 36, 48, 72, 96 y 168', {}, true],
      ['piden_numero_de_dias', 'Qué medicamentos deben decir por cuántos días. Proponemos antibióticos, analgésicos, antivirales y corticoides', {}, true],
      ['dias_maximos', 'Desde cuántos días avisar. Proponemos más de 180', {}, true],
      ['temperatura', 'Mínima y máxima posibles. Proponemos 24 a 44 °C', {}],
      ['presion_arterial', 'Mínima y máxima posibles. Proponemos sistólica de 40 a 300 y diastólica hasta 200', {}],
      ['frecuencia_cardiaca', 'Mínima y máxima posibles. Proponemos 20 a 300', {}],
      ['edad_maxima', 'Proponemos 115 años', {}]
    ] }]
  },
  {
    id: 'quirurgico', hoja: 'Material quirúrgico', area: 'Traumatología y Centro quirúrgico', nombre: 'Material quirúrgico y osteosíntesis',
    pide: 'Placas, tornillos, clavos y sets. Va aparte porque Farmacia no maneja esta lista.',
    cubre: { [A]: ['Medicamentos, estudios y materiales'], [C]: ['Material quirúrgico y osteosíntesis'], [J]: ['Productos'] },
    entra: { [A]: datos('Productos y estudios'), [C]: datos('Material quirúrgico y osteosíntesis'), [J]: datos('Productos') },
    tablas: [{ campos: [
      ['codigo', 'Código que ya usan, distinto de los de Productos', { [A]: 'codigo_prestacion', [C]: 'codigo', [J]: 'codigo_origen' }, true],
      ['descripcion', 'Tornillo cortical 3,5 mm', { [A]: 'nombre', [C]: 'descripcion', [J]: 'descripcion' }, true],
      ['tipo', 'Tornillo, placa, clavo o set', { [C]: 'tipo' }],
      ['zona', 'Zona del cuerpo', { [C]: 'zona' }],
      ['medida', 'Medida', { [C]: 'medida' }],
      ['unidad', 'Unidad o set', { [A]: 'presentacion', [C]: 'unidad', [J]: 'unidad' }, true],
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
    pide: 'Los números que se publican en su web.',
    cubre: { [D]: ['Autorización sanitaria', 'Buenas Prácticas de Almacenamiento'] }, entra: { [D]: 'Archivo contacto-config.js' },
    tablas: [{ campos: [
      ['autorizacion', 'Número de la autorización de DIGEMID', { [D]: 'autorizacion' }, true],
      ['bpa', 'Número del certificado de almacenamiento', { [D]: 'bpa' }, true]
    ] }]
  },

  // ---- Contabilidad ----
  {
    id: 'convenios', hoja: 'Convenios', area: 'Contabilidad y Gerencia', confirmado: true, nombre: 'Seguros y convenios',
    pide: 'Todas las aseguradoras, también SOAT y particular, con el porcentaje que se suma al costo.',
    cubre: { [A]: ['Seguros'], [C]: ['Porcentajes por aseguradora'] },
    entra: { [A]: 'Sale de la tabla «Atenciones»: el nombre debe ser igual al de esta hoja', [C]: datos('Porcentajes por aseguradora') },
    tablas: [{ campos: [
      ['aseguradora', 'El mismo nombre en todas las hojas', { [A]: 'cobertura', [C]: 'aseguradora' }, true],
      ['categoria', 'Categoría de producto, o «Todas»', { [C]: 'categoria' }],
      ['porcentaje_sobre_costo', 'Cuánto se suma al costo', { [C]: 'porcentaje_sobre_costo' }, true],
      ['descuento', 'En porcentaje', { [C]: 'descuento' }],
      ['impuesto', 'En porcentaje', { [C]: 'impuesto' }],
      ['cobertura', 'Porcentaje que paga el seguro', { [C]: 'cobertura' }],
      ['desde', 'Vigente desde', { [C]: 'desde' }],
      ['hasta', 'Vigente hasta', { [C]: 'hasta' }],
      ['aprobacion_automatica', 'Si el precio puede salir sin que nadie lo revise', { [C]: 'aprobacion_automatica' }]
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
    id: 'cuenta', hoja: 'Cuenta de la ONG', area: 'Contabilidad y Gerencia', nombre: 'Cuenta para donaciones',
    pide: 'La cuenta a nombre de la ONG, confirmada por el banco. Estos datos sí se publican.',
    cubre: { [O]: ['Cuenta para donaciones'] }, entra: { [O]: 'Archivo donation-config.js' },
    tablas: [{ campos: [
      ['titular', 'Titular de la cuenta', { [O]: 'beneficiary' }, true],
      ['banco', 'Banco', { [O]: 'bank' }, true],
      ['moneda', 'PEN o USD', { [O]: 'currency' }, true],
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
    pide: 'Los nombres oficiales, para que los tres sistemas digan lo mismo.',
    cubre: { [A]: ['Sedes y servicios'], [C]: ['Sedes y servicios'], [J]: ['Farmacias'] },
    entra: { [A]: 'Sale de la tabla «Atenciones»', [C]: 'Se configura al implementar', [J]: 'Sale de la tabla «Pedidos de farmacia»' },
    tablas: [{ campos: [
      ['sede', 'Nombre oficial', { [A]: 'sede', [C]: 'sede' }, true],
      ['farmacia', 'Farmacia o almacén que tiene, si tiene', { [J]: 'origen' }],
      ['servicios', 'Servicios que atiende', { [A]: 'servicio', [C]: 'servicio' }, true]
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
    id: 'importacion', hoja: 'Importación', area: 'Gerencia', confirmado: true, nombre: 'La jeringa electrónica que se importará',
    pide: 'El modelo exacto. Con él se consultan los permisos de DIGEMID y aduanas.',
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
    id: 'contacto', hoja: 'Contacto de las webs', area: 'Gerencia', nombre: 'Correo, WhatsApp y teléfono de cada web',
    pide: 'Una fila por web: ONG, Aviación y Droguería. Se publican.',
    cubre: { [O]: ['Contacto'], [V]: ['WhatsApp', 'Correo', 'Teléfono'], [D]: ['Correo y WhatsApp'] },
    entra: { [O]: 'Archivo contact-config.js', [V]: 'Archivo fuente/config.cjs', [D]: 'Archivo contacto-config.js' },
    tablas: [{ campos: [
      ['web', 'ONG, Aviación o Droguería', {}, true],
      ['correo', 'Correo de la empresa, no personal', { [O]: 'email', [V]: 'correo', [D]: 'correo' }, true],
      ['whatsapp', 'Con código de país', { [O]: 'whatsapp', [V]: 'whatsapp', [D]: 'whatsapp' }, true],
      ['telefono', 'Número de atención', { [O]: 'phone', [V]: 'telefono' }],
      ['direccion', 'Dónde atienden', { [O]: 'address' }],
      ['horario', 'Horario de atención', { [O]: 'hours' }]
    ] }]
  },
  {
    id: 'lanzamiento', hoja: 'Lanzamiento', area: 'Gerencia', nombre: 'Visto bueno para lanzar cada web',
    pide: 'Una fila por web, cuando lo demás esté completo.',
    cubre: { [O]: ['Aparecer en Google'], [V]: ['Aparecer en Google'], [D]: ['Aparecer en Google'] },
    entra: { [O]: 'Se quita noindex de sus páginas', [V]: 'publicado en fuente/config.cjs', [D]: 'Se quita noindex en tools/build.mjs' },
    tablas: [{ campos: [
      ['web', 'ONG, Aviación o Droguería', {}, true],
      ['aprobada', 'sí o no', {}, true],
      ['dominio', 'La dirección definitiva', { [V]: 'sitio' }]
    ] }]
  },

  // ---- Legal y Marketing ----
  {
    id: 'empresas', hoja: 'Empresas', area: 'Legal', nombre: 'Ficha RUC y estatuto',
    pide: 'Solo dos empresas: la ONG y Jet Farm. Aviación y Droguería usan el mismo RUC, así que basta una vez.',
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
    pide: 'Una fila por empresa.',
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
  [A]: ['historia_disponible', 'sistema_codificacion', 'estado_revision'],
  [C]: [],
  [J]: ['codigo_unico', 'grupo_equivalencia', 'validado_por_farmacia', 'periodo', 'criterio_top_100', 'tipo_registro', 'condiciones', 'incidencia', 'entregas', 'a_tiempo', 'conformes', 'clasificacion', 'hito', 'documento_aplicable', 'autoridad', 'estado', 'responsable', 'referencia', 'salida', 'destino']
}
