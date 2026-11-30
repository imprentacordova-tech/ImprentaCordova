# Inventario de pantallas y botones — Imprenta Córdova

Fecha: 2026-12-01

- Promedio ponderado global de **Avance**: **84.0 %**
- Promedio ponderado global de **Perfección**: **73.2 %**
- Ponderación: por Utilidad de cada pantalla. Pantallas inventariadas: 46. Botones/acciones: 207.
- Método: lectura de navModel.ts, App.tsx, grep de onClick/alert/confirm/catch vacíos/panelTheme/aria y lectura parcial de handlers. Los puntajes son estimaciones orientativas, no mediciones.
- Nota: /panel-interno ya no existe en App.tsx ni en pages/ y no se inventarió.
- Problemas transversales: sin aria en la mayoría de modales (solo 3 con role="dialog"); alert()/confirm() nativos en ~15 pantallas; hojas de impresión sin panelTheme.

## Sitio público

### Público

| Pantalla | Ruta | Avance | Utilidad | Perfección | Qué falta (máx 15 palabras) |
|---|---|---|---|---|---|
| Inicio (landing) | / | 80 % | 70 % | 72 % | Catálogo ITEMS fijo en código; buscador de orden solo redirige; sin estados de error. |

| Botón | Qué hace | Funciona (sí/parcial/no/mock) | Nota |
|---|---|---|---|
| Cotizador en vivo (CotizadorRapido) | Calcula precio estimado de impresión | sí | Precios del componente, no del catálogo real |
| Filtro de categoría (CATS) | Filtra galería de productos | sí | Datos fijos en VisualLanding.tsx:124 |
| Elegir acabado (setFinishId) | Cambia vista del acabado | sí | Solo visual |
| Buscar orden (buscarOrden) | Lleva a /tracking con el código | sí | Sin validar formato |
| Enlaces a #sri / #cotizador | Scroll interno | sí |  |
| Widget RUC (RucValidatorWidget) | Consulta RUC en padrón vía backend | parcial | Depende del backend en Render; error genérico |

| Pantalla | Ruta | Avance | Utilidad | Perfección | Qué falta (máx 15 palabras) |
|---|---|---|---|---|---|
| Vitrina pública | /vitrina | 65 % | 55 % | 68 % | Catálogo ITEMS fijo (Vitrina.tsx:23), no lee productos de Supabase. |

| Botón | Qué hace | Funciona (sí/parcial/no/mock) | Nota |
|---|---|---|---|
| Limpiar búsqueda | Vacía el texto | sí |  |
| Chips de categoría | Filtra por categoría | sí | Sobre datos fijos |
| Chips de plazo (eta) | Filtra por tiempo de entrega | sí | Sobre datos fijos |
| Restablecer filtros | Vuelve a Todo/Cualquiera | sí |  |

| Pantalla | Ruta | Avance | Utilidad | Perfección | Qué falta (máx 15 palabras) |
|---|---|---|---|---|---|
| Rastreo de pedido | /tracking | 85 % | 85 % | 72 % | Usa alert()/confirm() nativos; sin panelTheme; pocos estados de carga. |

| Botón | Qué hace | Funciona (sí/parcial/no/mock) | Nota |
|---|---|---|---|
| Buscar (form) | Consulta orden por código/cédula | sí | Búsqueda acotada |
| Seleccionar orden | Muestra detalle de la orden | sí |  |
| Aprobar arte (handleAprobarArte) | Registra aprobación del cliente | parcial | confirm() y alert() nativos en :132 y :139 |

| Pantalla | Ruta | Avance | Utilidad | Perfección | Qué falta (máx 15 palabras) |
|---|---|---|---|---|---|
| Solicitar online (wizard) | /solicitar | 90 % | 85 % | 82 % | Sin spinner de carga de catálogo; sin panelTheme (sitio público). |

| Botón | Qué hace | Funciona (sí/parcial/no/mock) | Nota |
|---|---|---|---|
| Pasos (stepper) | Salta a pasos ya vistos | sí |  |
| Opción documento/cantidad/trámite/entrega | Selecciona opciones del wizard | sí |  |
| Atrás | Paso anterior | sí |  |
| Siguiente | Valida y avanza | sí |  |
| Enviar solicitud | Guarda en Supabase y llega a Solicitudes Web | sí | Si falla ofrece WhatsApp |
| Enviar por WhatsApp | Abre wa.me con los datos | sí |  |

| Pantalla | Ruta | Avance | Utilidad | Perfección | Qué falta (máx 15 palabras) |
|---|---|---|---|---|---|
| Login | /login | 95 % | 100 % | 85 % | Sin recordar usuario; aria mínimo. |

| Botón | Qué hace | Funciona (sí/parcial/no/mock) | Nota |
|---|---|---|---|
| Elegir operador | Preselecciona usuario | sí |  |
| Ver/ocultar clave | Alterna visibilidad | sí |  |
| Ingresar (form) | Autentica contra backend | sí | Rate limit en backend |

| Pantalla | Ruta | Avance | Utilidad | Perfección | Qué falta (máx 15 palabras) |
|---|---|---|---|---|---|
| Recuperar acceso | /recuperar-acceso | 60 % | 60 % | 65 % | Sin botones propios ni estados; flujo de cambio de clave poco visible. |

| Botón | Qué hace | Funciona (sí/parcial/no/mock) | Nota |
|---|---|---|---|
| Formulario de recuperación | Pide el cambio de acceso | parcial | Sin onClick; revisar flujo real |

| Pantalla | Ruta | Avance | Utilidad | Perfección | Qué falta (máx 15 palabras) |
|---|---|---|---|---|---|
| Barra pública (PublicNavbar) | (componente) | 95 % | 70 % | 80 % | Poca accesibilidad de submenús. |

| Botón | Qué hace | Funciona (sí/parcial/no/mock) | Nota |
|---|---|---|---|
| Menú móvil | Abre/cierra navegación | sí | aria-expanded presente |

## Menú interno

### Grupo: Operaciones

| Pantalla | Ruta | Avance | Utilidad | Perfección | Qué falta (máx 15 palabras) |
|---|---|---|---|---|---|
| Panel Principal | /dashboard | 90 % | 95 % | 76 % | Archivo de 1677 líneas; sin aria; estados de error limitados. |

| Botón | Qué hace | Funciona (sí/parcial/no/mock) | Nota |
|---|---|---|---|
| Nueva orden / Nueva SRI | Navega a /nuevo (con parámetros SRI) | sí |  |
| Arqueo de caja | Abre ModalArqueoCaja | sí |  |
| Ir a KDS / Despacho | Navega | sí |  |
| Ver cuentas por cobrar | Navega a /cuentas | sí |  |
| Calculadora | Navega a /calculadora | sí |  |
| Pestañas de filtro | Filtra tabla de trabajos | sí |  |
| Ver todas / Restablecer filtros | Limpia filtros | sí |  |
| Fila de orden | Abre /trabajos/:id | sí |  |
| Nota de venta (por fila) | Abre /nota-de-venta/:id en pestaña | sí |  |

| Pantalla | Ruta | Avance | Utilidad | Perfección | Qué falta (máx 15 palabras) |
|---|---|---|---|---|---|
| Órdenes | /trabajos | 90 % | 95 % | 85 % | Falta paginación; sin aria en filtros; lote sin deshacer. |

| Botón | Qué hace | Funciona (sí/parcial/no/mock) | Nota |
|---|---|---|---|
| Nueva orden | Navega a /nuevo | sí |  |
| Filtro tipo (Todos/SRI/Comercial) | Filtra lista | sí |  |
| Tabs de estado | Filtra por estado | sí |  |
| Abrir orden (fila) | Abre drawer de orden | sí |  |
| Seleccionar fila | Selección múltiple | sí |  |
| Lote: a Proceso | Cambia estado masivo | sí | Sin confirmación |
| Lote: a Vitrina | Cambia estado masivo | sí | Sin confirmación |
| Lote: imprimir | Imprime solicitudes seleccionadas | sí |  |
| Limpiar selección | Vacía selección | sí |  |

| Pantalla | Ruta | Avance | Utilidad | Perfección | Qué falta (máx 15 palabras) |
|---|---|---|---|---|---|
| Nueva Orden | /nuevo | 92 % | 100 % | 74 % | Archivo de 2543 líneas; alert() en paso Pago; catch(()=>{}) al guardar. |

| Botón | Qué hace | Funciona (sí/parcial/no/mock) | Nota |
|---|---|---|---|
| Calculadora | Navega a /calculadora | sí |  |
| Aplicar/descartar precarga SRI | Autorrellena desde extensión | sí |  |
| Pasos (stepper) | Navega entre pasos | sí |  |
| Ítem personalizado | Agrega ítem libre | sí |  |
| Elegir producto rápido | Agrega producto del catálogo | sí |  |
| Renovación express | Clona orden anterior | sí |  |
| Filtro categoría | Filtra catálogo | sí |  |
| Siguiente (paso 2) | Valida y avanza | parcial | alert() en NuevoPedido.tsx:2382 si falta cliente |
| Opciones SRI (establec./actividad/trámite) | Configura preimpreso | sí |  |
| Guardar pedido | Crea orden en Supabase | parcial | Catch vacío en :749-750 (log y refresh) |

| Pantalla | Ruta | Avance | Utilidad | Perfección | Qué falta (máx 15 palabras) |
|---|---|---|---|---|---|
| Solicitudes Web | /solicitudes | 90 % | 85 % | 80 % | confirm() nativo al descartar; catch vacío en log; sin paginación. |

| Botón | Qué hace | Funciona (sí/parcial/no/mock) | Nota |
|---|---|---|---|
| Copiar enlace público | Copia URL de /solicitar | parcial | Sin aviso de copiado ni catch |
| Actualizar | Recarga lista | sí |  |
| Filtros de estado | Filtra solicitudes | sí |  |
| Crear orden | Abre Nueva Orden precargada | sí |  |
| Ver orden creada | Navega a /trabajos/:id | sí |  |
| Descartar | Marca DESCARTADA | parcial | window.confirm nativo :209 |
| Reabrir | Vuelve a NUEVA | sí |  |

| Pantalla | Ruta | Avance | Utilidad | Perfección | Qué falta (máx 15 palabras) |
|---|---|---|---|---|---|
| Despacho | /retiros | 88 % | 95 % | 74 % | alert() nativos (:127,:201); sin aria; 600 líneas con lógica mezclada. |

| Botón | Qué hace | Funciona (sí/parcial/no/mock) | Nota |
|---|---|---|---|
| Buscar orden (lookup express) | Encuentra orden por número/código | sí |  |
| Escanear QR | Abre QrScannerModal | sí |  |
| Adelantar y entregar | Avanza estado y abre entrega | parcial | alert() si falla :127 |
| Cancelar hallazgo | Cierra resultado | sí |  |
| Filtros (Todos/Con saldo/Pagados/Rezagados) | Filtra vitrina | sí |  |
| Notificar cliente | WhatsApp o correo | parcial | alert() en :201; error de correo solo en consola |
| Abrir detalle de entrega | Abre ModalDespachoEntrega | sí |  |

### Grupo: Taller

| Pantalla | Ruta | Avance | Utilidad | Perfección | Qué falta (máx 15 palabras) |
|---|---|---|---|---|---|
| Monitor de Taller (KDS) | /kds | 85 % | 90 % | 68 % | Sin estado de carga ni vacío; catch que traga errores (:124,:133,:187). |

| Botón | Qué hace | Funciona (sí/parcial/no/mock) | Nota |
|---|---|---|---|
| Tarjeta de orden | Abre detalle | sí |  |
| Avanzar estado | Mueve la orden de columna | parcial | Error solo a consola :187 |
| Filtros por etiqueta | Filtra tarjetas | sí |  |
| Pestañas móviles | Cambia columna visible | sí |  |
| Ver solicitud SRI | Navega a la solicitud | sí |  |
| Enviar aviso WhatsApp | Abre wa.me al terminar | sí |  |
| Omitir aviso | Cierra diálogo | sí |  |

| Pantalla | Ruta | Avance | Utilidad | Perfección | Qué falta (máx 15 palabras) |
|---|---|---|---|---|---|
| Diseño Gráfico | /diseno | 75 % | 80 % | 60 % | 5 alert() nativos; OCR/IA dependen de Gemini sin fallback; sin aria. |

| Botón | Qué hace | Funciona (sí/parcial/no/mock) | Nota |
|---|---|---|---|
| Seleccionar trabajo | Carga orden en el editor | sí |  |
| Aprobación por WhatsApp | Envía arte al cliente | parcial | alert() si no hay teléfono :109 |
| Enviar a Producción | Pasa a PROCESO | parcial | confirm y alert nativos :115/:120 |
| Salto a Vitrina | Pasa directo a VITRINA | parcial | confirm y alert nativos :125/:130 |
| Extraer OCR | Lee texto del arte con IA | parcial | Depende de servicio IA externo |
| Supervisor IA | Valida el diseño con IA | parcial | Depende de servicio IA externo |
| Copiar OCR | Copia texto | sí |  |

| Pantalla | Ruta | Avance | Utilidad | Perfección | Qué falta (máx 15 palabras) |
|---|---|---|---|---|---|
| Flujo de Producción | /produccion | 70 % | 70 % | 66 % | alert() en :48; solapado con KDS y Diseño; sin vacío. |

| Botón | Qué hace | Funciona (sí/parcial/no/mock) | Nota |
|---|---|---|---|
| Seleccionar trabajo | Carga detalle | sí |  |
| Anexar evidencia | Sube foto del trabajo | sí |  |
| Finalizar y pasar a vitrina | Cambia estado a VITRINA | parcial | alert() nativo en :48 |

| Pantalla | Ruta | Avance | Utilidad | Perfección | Qué falta (máx 15 palabras) |
|---|---|---|---|---|---|
| Bodega de Insumos | /inventario | 75 % | 65 % | 72 % | confirm() nativo al eliminar; sin aria; sin paginación. |

| Botón | Qué hace | Funciona (sí/parcial/no/mock) | Nota |
|---|---|---|---|
| Importar CSV | Carga insumos masivos | sí |  |
| Registrar insumo | Abre formulario | sí |  |
| Guardar insumo | Crea/actualiza | sí |  |
| Editar | Abre formulario | sí |  |
| Eliminar | Borra insumo y registra actividad | parcial | window.confirm nativo :201 |

| Pantalla | Ruta | Avance | Utilidad | Perfección | Qué falta (máx 15 palabras) |
|---|---|---|---|---|---|
| Catálogo de Productos | /productos | 90 % | 80 % | 76 % | 3 alert/confirm nativos; sin aria; matriz de precios dentro de modal grande. |

| Botón | Qué hace | Funciona (sí/parcial/no/mock) | Nota |
|---|---|---|---|
| Cotizador | Navega a /calculadora | sí |  |
| Matriz de precios | Abre ProductManagementModal | sí |  |
| + Nuevo producto | Abre modal | sí |  |
| Filtro categoría | Filtra | sí |  |
| Restaurar catálogo maestro | Siembra productos faltantes | parcial | confirm nativo :70 |
| Ver producto | Abre detalle | sí |  |
| Editar | Abre modal | sí |  |
| Eliminar | Borra producto | parcial | confirm y alert nativos :81/:87 |

### Grupo: Finanzas

| Pantalla | Ruta | Avance | Utilidad | Perfección | Qué falta (máx 15 palabras) |
|---|---|---|---|---|---|
| Cuentas por Cobrar | /cuentas | 85 % | 90 % | 80 % | Sin aria; exportación CSV sin feedback de error. |

| Botón | Qué hace | Funciona (sí/parcial/no/mock) | Nota |
|---|---|---|---|
| Exportar historial | Descarga CSV | sí |  |
| Nueva operación | Abre formulario de abono/cargo | sí |  |
| Registrar operación | Guarda en libro financiero | sí |  |
| Tipo de operación | Alterna tipo | sí |  |
| Paginación anterior/siguiente | Navega páginas | sí |  |

| Pantalla | Ruta | Avance | Utilidad | Perfección | Qué falta (máx 15 palabras) |
|---|---|---|---|---|---|
| Facturación SRI | /facturacion | 60 % | 85 % | 75 % | Emisión SRI sin confirmar contra producción; sin aria; datos de prueba. |

| Botón | Qué hace | Funciona (sí/parcial/no/mock) | Nota |
|---|---|---|---|
| Actualizar | Recarga facturas | sí |  |
| Nueva factura directa | Abre modal de emisión | sí |  |
| Pestañas | Cambia vista | sí |  |
| Facturar → | Precarga orden en modal | sí |  |
| + Ítem / quitar ítem | Edita líneas | sí |  |
| Emitir factura | Envía al backend/SRI | mock | Memoria del proyecto: facturación SRI simulada, pendiente de producción |
| Cancelar | Cierra modal | sí |  |

| Pantalla | Ruta | Avance | Utilidad | Perfección | Qué falta (máx 15 palabras) |
|---|---|---|---|---|---|
| Flujo de Caja | /finanzas | 75 % | 70 % | 74 % | Error de IA solo en consola (:45); sin vacío; sin aria. |

| Botón | Qué hace | Funciona (sí/parcial/no/mock) | Nota |
|---|---|---|---|
| Simulación IA | Proyección financiera con IA | parcial | catch solo console.error, sin aviso al usuario |
| Cerrar proyección | Oculta resultado | sí |  |

| Pantalla | Ruta | Avance | Utilidad | Perfección | Qué falta (máx 15 palabras) |
|---|---|---|---|---|---|
| Calculadora | /calculadora | 90 % | 80 % | 72 % | 4 alert() nativos al guardar/añadir; sin aria; 540 líneas. |

| Botón | Qué hace | Funciona (sí/parcial/no/mock) | Nota |
|---|---|---|---|
| Con arte / Sin arte | Alterna diseño incluido | sí |  |
| SRI / Comercial | Alterna tipo | sí |  |
| Selectores formato/color/caras | Ajusta cálculo | sí |  |
| Guardar en catálogo | Crea producto | parcial | alert() :446/:450 |
| Añadir a pedido | Envía ítem a Nueva Orden | parcial | alert() :436 |
| Matriz de referencia | Abre tabla maestra | sí |  |
| Guardar costos | Persiste configuración | parcial | alert() :421 |
| Modos HUB | Cambia tipo de cálculo | sí |  |

### Grupo: Entidades

| Pantalla | Ruta | Avance | Utilidad | Perfección | Qué falta (máx 15 palabras) |
|---|---|---|---|---|---|
| Clientes | /clientes | 90 % | 90 % | 84 % | Sin aria; sin paginación; copiar sin catch. |

| Botón | Qué hace | Funciona (sí/parcial/no/mock) | Nota |
|---|---|---|---|
| Registrar cliente | Abre formulario | sí |  |
| Guardar/Actualizar | Crea o edita cliente | sí |  |
| Promo IA | Genera mensaje con IA | parcial | Depende de servicio IA |
| Enviar por WhatsApp | Abre wa.me | sí |  |
| Copiar mensaje | Portapapeles | parcial | Sin manejo de error |
| Editar | Abre formulario | sí |  |

| Pantalla | Ruta | Avance | Utilidad | Perfección | Qué falta (máx 15 palabras) |
|---|---|---|---|---|---|
| Proveedores | /proveedores | 85 % | 60 % | 80 % | Eliminar sin confirmar; sin aria; sin vacío. |

| Botón | Qué hace | Funciona (sí/parcial/no/mock) | Nota |
|---|---|---|---|
| Registrar proveedor | Abre formulario | sí |  |
| Guardar | Crea/edita | sí |  |
| Ver proveedor (tarjeta) | Abre detalle y agenda | sí |  |
| WhatsApp | Abre enlace | sí |  |
| Añadir a agenda | Agrega nota/contacto | sí |  |
| Pestañas de agenda | Cambia vista | sí |  |
| Eliminar | Borra proveedor | parcial | Sin confirmación (:249) |

### Grupo: Sistema (solo admin)

| Pantalla | Ruta | Avance | Utilidad | Perfección | Qué falta (máx 15 palabras) |
|---|---|---|---|---|---|
| Usuarios | /usuarios | 90 % | 75 % | 80 % | window.alert nativo (:151); clave visible por botón; sin aria en modal. |

| Botón | Qué hace | Funciona (sí/parcial/no/mock) | Nota |
|---|---|---|---|
| Crear usuario | Abre formulario | sí |  |
| Ver/ocultar clave | Alterna visibilidad | sí |  |
| Guardar | Crea/edita vía backend | sí |  |
| Activar/Desactivar | Cambia estado | parcial | window.alert nativo :151 |
| Editar | Abre formulario | sí |  |
| Reintentar | Recarga lista | sí |  |

| Pantalla | Ruta | Avance | Utilidad | Perfección | Qué falta (máx 15 palabras) |
|---|---|---|---|---|---|
| Auditoría | /registro | 90 % | 60 % | 86 % | Sin aria; filtros limitados. |

| Botón | Qué hace | Funciona (sí/parcial/no/mock) | Nota |
|---|---|---|---|
| Exportar CSV | Descarga registros | sí |  |
| Paginación | Navega páginas | sí |  |

| Pantalla | Ruta | Avance | Utilidad | Perfección | Qué falta (máx 15 palabras) |
|---|---|---|---|---|---|
| Configuración | /configuracion | 80 % | 75 % | 70 % | confirm() nativos; sin estado de carga; mezcla claves SRI y datos generales. |

| Botón | Qué hace | Funciona (sí/parcial/no/mock) | Nota |
|---|---|---|---|
| Sincronizar catálogo maestro | Siembra catálogo | parcial | window.confirm nativo :225 |
| Guardar cambios | Persiste datos generales | sí |  |
| Importar claves (Chrome) | Carga claves exportadas | sí | Maneja secretos; revisar cifrado |
| Importar claves SRI | Carga credenciales SRI | sí |  |
| Quitar credencial | Borra clave SRI | parcial | window.confirm nativo :302 |
| Mostrar/ocultar clave | Alterna | sí |  |

| Pantalla | Ruta | Avance | Utilidad | Perfección | Qué falta (máx 15 palabras) |
|---|---|---|---|---|---|
| Descargar Extensión | /extension-cordova.zip | 90 % | 80 % | 70 % | Enlace a ZIP; versión leída de manifest; sin verificación de integridad. |

| Botón | Qué hace | Funciona (sí/parcial/no/mock) | Nota |
|---|---|---|---|
| Descargar Extensión | Descarga el ZIP de la extensión | sí | Archivo estático en public/ |

## Páginas sin menú

### Detalle e impresiones

| Pantalla | Ruta | Avance | Utilidad | Perfección | Qué falta (máx 15 palabras) |
|---|---|---|---|---|---|
| Detalle de trabajo | /trabajos/:trabajoId | 85 % | 85 % | 76 % | catch en log de actividad; sin aria; estados con botones sueltos. |

| Botón | Qué hace | Funciona (sí/parcial/no/mock) | Nota |
|---|---|---|---|
| Regresar | navigate(-1) | sí |  |
| Solicitud SRI / Orden de taller | Abre impresión según tipo | sí |  |
| Ticket 80mm | Abre /recibo-abono | sí |  |
| Recibo comercial 1/4 oficio | Abre /recibo-epson | sí |  |
| Factura SRI | Navega a /facturacion | sí | No precarga la orden |
| Nota de venta | Abre /nota-de-venta | sí |  |
| Abrir directorio | Navega a /clientes | sí |  |
| Cambiar estado | Actualiza estado | sí |  |

| Pantalla | Ruta | Avance | Utilidad | Perfección | Qué falta (máx 15 palabras) |
|---|---|---|---|---|---|
| Solicitud de impresión SRI | /solicitud-impresion/:trabajoId | 88 % | 100 % | 70 % | 2163 líneas; sin panelTheme; sin aria; falta estado de error visible. |

| Botón | Qué hace | Funciona (sí/parcial/no/mock) | Nota |
|---|---|---|---|
| Volver a nuevo pedido | Navega | sí |  |
| Cerrar (handleCerrar) | Cierra hoja | sí |  |
| Ir al panel | Navega a /dashboard | sí |  |
| WhatsApp | Comparte documento | sí |  |
| Descargar PDF | Genera PDF | sí |  |
| Imprimir | window.print() | sí |  |
| Calibrar registro | Abre CalibradorRegistro | sí |  |

| Pantalla | Ruta | Avance | Utilidad | Perfección | Qué falta (máx 15 palabras) |
|---|---|---|---|---|---|
| Nota de venta | /nota-de-venta/:trabajoId | 88 % | 90 % | 70 % | alert() en :242; 1088 líneas; sin panelTheme; sin aria. |

| Botón | Qué hace | Funciona (sí/parcial/no/mock) | Nota |
|---|---|---|---|
| Regresar | navigate(-1) | sí |  |
| Refrescar datos | refreshData() | sí |  |
| Cerrar/Imprimir | Cierra hoja o imprime | sí |  |
| PDF | Genera PDF | parcial | alert() nativo :242 si falla |
| Ir al dashboard | Navega | sí |  |

| Pantalla | Ruta | Avance | Utilidad | Perfección | Qué falta (máx 15 palabras) |
|---|---|---|---|---|---|
| Orden de producción | /orden-produccion/:trabajoId | 85 % | 85 % | 72 % | Sin panelTheme; sin aria; sin manejo de error si falta la orden. |

| Botón | Qué hace | Funciona (sí/parcial/no/mock) | Nota |
|---|---|---|---|
| Cerrar | Vuelve atrás | sí |  |
| Imprimir | window.print() | sí |  |

| Pantalla | Ruta | Avance | Utilidad | Perfección | Qué falta (máx 15 palabras) |
|---|---|---|---|---|---|
| Recibo de abono (80 mm) | /recibo-abono/:trabajoId | 85 % | 80 % | 70 % | alert() en :69; sin panelTheme; sin aria. |

| Botón | Qué hace | Funciona (sí/parcial/no/mock) | Nota |
|---|---|---|---|
| Cerrar | Vuelve atrás | sí |  |
| Térmico/Normal | Cambia formato | sí |  |
| WhatsApp | Comparte recibo | parcial | alert() si no hay teléfono :69 |
| Imprimir | window.print() | sí |  |

| Pantalla | Ruta | Avance | Utilidad | Perfección | Qué falta (máx 15 palabras) |
|---|---|---|---|---|---|
| Recibo comercial (1/4 oficio) | /recibo-epson/:trabajoId (y /recibo-comercial) | 85 % | 90 % | 68 % | 1618 líneas; modo "directo" crea trabajo ficticio; alert() :279; sin aria. |

| Botón | Qué hace | Funciona (sí/parcial/no/mock) | Nota |
|---|---|---|---|
| Guía visual | Muestra guía de papel | sí |  |
| Consumidor final | Alterna datos de cliente | sí |  |
| WhatsApp | Comparte recibo | parcial | alert() :279 |
| Descargar PDF | Genera PDF | sí |  |
| Modo directo (extensión) | Imprime con parámetros de URL | mock | Trabajo/cliente armados desde query (:137-175), no existen en BD |
| Cerrar | Vuelve atrás | sí |  |

### Shell y componentes transversales

| Pantalla | Ruta | Avance | Utilidad | Perfección | Qué falta (máx 15 palabras) |
|---|---|---|---|---|---|
| Layout y barra lateral | (shell) | 95 % | 100 % | 80 % | Catch vacío en contadores (:82); aria parcial. |

| Botón | Qué hace | Funciona (sí/parcial/no/mock) | Nota |
|---|---|---|---|
| Abrir/cerrar menú móvil | Muestra sidebar | sí |  |
| Ir a Órdenes (campana) | Navega /trabajos | sí |  |
| Menú de usuario | Despliega opciones | sí |  |
| Cerrar sesión | Termina sesión | sí |  |
| Nueva orden / SRI (CTA) | Atajos de creación | sí |  |

| Pantalla | Ruta | Avance | Utilidad | Perfección | Qué falta (máx 15 palabras) |
|---|---|---|---|---|---|
| Búsqueda global (SearchOmni) | (Ctrl+K) | 85 % | 80 % | 78 % | Sin aria-combobox; sin paginación. |

| Botón | Qué hace | Funciona (sí/parcial/no/mock) | Nota |
|---|---|---|---|
| Abrir búsqueda | Abre modal | sí |  |
| Elegir resultado | Navega | sí |  |
| Limpiar | Vacía consulta | sí |  |

| Pantalla | Ruta | Avance | Utilidad | Perfección | Qué falta (máx 15 palabras) |
|---|---|---|---|---|---|
| Asistente IA (AIHelper) | (flotante) | 60 % | 40 % | 65 % | Depende de IA externa; sin fallback visible. |

| Botón | Qué hace | Funciona (sí/parcial/no/mock) | Nota |
|---|---|---|---|
| Enviar consulta | Consulta a IA | parcial | Servicio externo, error genérico |

| Pantalla | Ruta | Avance | Utilidad | Perfección | Qué falta (máx 15 palabras) |
|---|---|---|---|---|---|
| Modal de entrega (ModalDespachoEntrega) | (componente) | 90 % | 95 % | 72 % | alert() en uno; 928 líneas; solo 3 aria. |

| Botón | Qué hace | Funciona (sí/parcial/no/mock) | Nota |
|---|---|---|---|
| Confirmar entrega | Cierra orden y registra pago | parcial | alert() nativo presente |
| Cobrar saldo | Registra abono final | sí |  |

| Pantalla | Ruta | Avance | Utilidad | Perfección | Qué falta (máx 15 palabras) |
|---|---|---|---|---|---|
| Cajón de orden (OrderDrawer/OrderDetails) | (componente) | 90 % | 90 % | 78 % | Aria parcial; sin estados de error. |

| Botón | Qué hace | Funciona (sí/parcial/no/mock) | Nota |
|---|---|---|---|
| Cambiar estado / imprimir / WhatsApp | Acciones sobre la orden | sí |  |

| Pantalla | Ruta | Avance | Utilidad | Perfección | Qué falta (máx 15 palabras) |
|---|---|---|---|---|---|
| Arqueo de caja (ModalArqueoCaja) | (componente) | 85 % | 85 % | 78 % | Sin estado de carga; sin aria. |

| Botón | Qué hace | Funciona (sí/parcial/no/mock) | Nota |
|---|---|---|---|
| Guardar arqueo | Registra el cierre de caja | sí |  |
| Cancelar | Cierra | sí |  |

| Pantalla | Ruta | Avance | Utilidad | Perfección | Qué falta (máx 15 palabras) |
|---|---|---|---|---|---|
| Escáner QR (QrScannerModal) | (componente) | 85 % | 70 % | 70 % | catch(()=>{}) al iniciar video; sin mensaje de permiso de cámara. |

| Botón | Qué hace | Funciona (sí/parcial/no/mock) | Nota |
|---|---|---|---|
| Abrir cámara / Cerrar | Escanea QR de la orden | parcial | play().catch(()=>{}) traga error |

| Pantalla | Ruta | Avance | Utilidad | Perfección | Qué falta (máx 15 palabras) |
|---|---|---|---|---|---|
| Calibrador de registro | (componente) | 70 % | 70 % | 65 % | Sin panelTheme; sin aria. |

| Botón | Qué hace | Funciona (sí/parcial/no/mock) | Nota |
|---|---|---|---|
| Ajustar márgenes / Guardar | Calibra impresión sobre preimpreso | sí |  |

| Pantalla | Ruta | Avance | Utilidad | Perfección | Qué falta (máx 15 palabras) |
|---|---|---|---|---|---|
| Selector de cliente / Renovar orden | (componentes) | 88 % | 90 % | 72 % | catch(()=>{}) en :354/:112; sin panelTheme en ClientSelector. |

| Botón | Qué hace | Funciona (sí/parcial/no/mock) | Nota |
|---|---|---|---|
| Buscar/crear cliente, renovar orden | Selección y clonado | parcial | Errores de log tragados |

## Extensión

### Chrome (Imprenta Córdova)

| Pantalla | Ruta | Avance | Utilidad | Perfección | Qué falta (máx 15 palabras) |
|---|---|---|---|---|---|
| Popup: modo Cliente | popup.html | 80 % | 90 % | 65 % | Estilos inline; sin accesibilidad; mensajes de error genéricos. |

| Botón | Qué hace | Funciona (sí/parcial/no/mock) | Nota |
|---|---|---|---|
| Pestañas Cliente/Imprenta | Cambia modo | sí |  |
| INICIAR AUTOMATIZACIÓN | Llena trámite en portal SRI | sí | Frágil ante cambios del portal |
| Abrir Solicitud | Abre /solicitud-impresion en panel | sí |  |
| Abrir Recibo | Abre /recibo-epson directo | mock | Usa modo directo con trabajo ficticio |
| Abrir Nota | Abre nota de venta | sí |  |
| Registro | Abre registro.html | sí |  |

| Pantalla | Ruta | Avance | Utilidad | Perfección | Qué falta (máx 15 palabras) |
|---|---|---|---|---|---|
| Popup: modo Imprenta / Reportador | popup.html | 70 % | 80 % | 62 % | Sin pruebas; reportador IA aparte sin integración clara. |

| Botón | Qué hace | Funciona (sí/parcial/no/mock) | Nota |
|---|---|---|---|
| Iniciar reporte | Arranca reporte de documentos | sí |  |
| Aceptar | Confirma lectura | sí |  |
| Detener / Reiniciar | Controla el proceso | sí |  |
| Registro imprenta | Abre registro | sí |  |

| Pantalla | Ruta | Avance | Utilidad | Perfección | Qué falta (máx 15 palabras) |
|---|---|---|---|---|---|
| Registro de órdenes | registro.html | 78 % | 85 % | 60 % | registro.js 1495 líneas; alert() nativo; sin pruebas. |

| Botón | Qué hace | Funciona (sí/parcial/no/mock) | Nota |
|---|---|---|---|
| Generador y registro de órdenes | Captura y lista documentos SRI | parcial | 4 usos de alert()/catch vacío |

| Pantalla | Ruta | Avance | Utilidad | Perfección | Qué falta (máx 15 palabras) |
|---|---|---|---|---|---|
| HUD en portal SRI (content.js) | content/content.js | 80 % | 85 % | 60 % | 1687 líneas; selectores frágiles; catch vacíos. |

| Botón | Qué hace | Funciona (sí/parcial/no/mock) | Nota |
|---|---|---|---|
| Botones HUD flotantes | Guía y autollena el formulario del portal | parcial | 3 catch vacíos/alert() |

## Top 15 arreglos

Orden: Utilidad × (100 − Perfección). Tamaño: S = menos de 1 h, M = medio día, L = 1 día o más.

| # | Arreglo | Archivo:línea | Puntaje | Tamaño |
|---|---|---|---|---|
| 1 | Extensión: catch vacíos y alert() en HUD y registro | sri-chrome-extension/Solicitador de documentos/Extension_Imprenta_Cordova/content/content.js:1 | 3400 | L |
| 2 | Diseño: 5 alert()/confirm() nativos y errores de IA | pages/Diseno.tsx:109-130 | 3200 | M |
| 3 | Recibo comercial: quitar trabajo ficticio del modo directo | pages/ReciboEpson.tsx:137-175, :279 | 2880 | M |
| 4 | KDS: estado de carga/vacío y error visible al avanzar | pages/KDS.tsx:124, :133, :187 | 2880 | S |
| 5 | Hojas de impresión: aplicar panelTheme y aria | pages/NotaDeVenta.tsx:242, pages/SolicitudImpresion.tsx:561, pages/ReciboAbono.tsx:69 | 2760 | L |
| 6 | Nueva Orden: reemplazar alert() y catch(()=>{}) por avisos del tema | pages/NuevoPedido.tsx:2382, :749-750 | 2600 | M |
| 7 | Despacho: alert() nativos y errores de correo solo en consola | pages/Retiros.tsx:127, :201, :197 | 2470 | S |
| 8 | Vitrina y landing: leer catálogo real en vez de ITEMS fijo | pages/Vitrina.tsx:23, pages/VisualLanding.tsx:124 | 2380 | L |
| 9 | Rastreo público: alert()/confirm() al aprobar arte | pages/Tracking.tsx:132-139 | 2380 | S |
| 10 | Dashboard: dividir archivo de 1677 líneas y añadir aria | pages/Dashboard.tsx:1 | 2280 | L |
| 11 | Calculadora: 4 alert() nativos en guardar/añadir | pages/CalculadoraPrecios.tsx:421-450 | 2240 | S |
| 12 | Facturación SRI: confirmar emisión real vs simulada y mostrar estado | pages/FacturacionElectronica.tsx:323-324 | 2125 | L |
| 13 | Catálogo: confirm()/alert() al borrar/restaurar | pages/Productos.tsx:70, :81, :87 | 1920 | S |
| 14 | Finanzas: mostrar al usuario el error de IA | pages/Finanzas.tsx:45 | 1820 | S |
| 15 | Modales sin role="dialog" ni foco atrapado | pages/Clientes.tsx:83, pages/Cuentas.tsx:35, pages/Inventario.tsx:22 | 1700 | M |
