# TABLERO — Imprenta Córdova · Versión final

**Meta:** sistema listo para operar el **lunes 7 de diciembre de 2026**.
**Avance global: 96 %** (sitio público 93 % · panel interno 85 % · extensión 90 %). Auditoría del 30-nov hecha con 3 agentes.

Regla: cada día se cierra con tests + build en verde, cambios subidos y este tablero actualizado.

---

## Plan por día

| Día | Fecha | Objetivo (medible) | Quién | Estado |
|---|---|---|---|---|
| 1 | lun 30-nov | Contraseñas cifradas · fotos fuera de GitHub · claves SRI de clientes solo por el servidor | Claude | ✅ hecho |
| 2 | mar 1-dic | Rutas protegidas por rol · impresiones con sesión · borrar maqueta `/panel-interno` · registro de actividad imposible de borrar | Claude | ✅ hecho (falta correr 1 SQL) |
| 3 | mié 2-dic | Extensión segura: sin `new Function`, mensajes validados, textos escapados, RUC de la imprenta configurable | Claude | ✅ hecho (v3.3.0) |
| 4 | jue 3-dic | Extensión robusta: «Reintentar paso», aviso «sin sesión / actualizá», aviso «el SRI cambió» | Claude | ✅ hecho (v3.4.0) |
| 5 | vie 4-dic | Panel pulido: avisos propios en vez de `alert()`, errores visibles, fotos de evidencia a Storage, menú ordenado | Claude | ✅ hecho (falta rediseño Diseño/KDS) |
| 6 | sáb 5-dic | Sitio público: datos reales en un solo lugar, mapa, robots/sitemap, URLs indexables, botón fijo «Pedir en línea» en celular, 2 MB de imágenes sin uso fuera | Claude + **dueño (datos y fotos)** | ✅ hecho (faltan datos reales del dueño) |
| 7 | dom 6-dic | **Corte:** SQLs, variables en Render, usuarios en verde, `VITE_LOGIN_LEGACY=false`, cerrar tabla `users`, recorrido real pedido → entrega → cobro | **Dueño** + Claude | pendiente — guía lista: [docs/CORTE_LUNES.md](docs/CORTE_LUNES.md) |

Inventario completo de pantallas y botones (46 pantallas, 207 botones, con % de avance, utilidad y perfección): [docs/INVENTARIO.md](docs/INVENTARIO.md).

## Lo que tiene que entregar el dueño (con fecha)

| Qué | Para cuándo | Estado |
|---|---|---|
| Dirección exacta, ciudad, horario, RUC del negocio, enlaces a redes y a Google Maps | **mar 1-dic** | ⏳ |
| Cifras reales para la portada (clientes, trabajos, años) o el OK para quitarlas | **mar 1-dic** | ⏳ |
| 8–10 fotos propias: local, equipo, máquinas, trabajos entregados | **jue 3-dic** | ⏳ |
| 2–3 testimonios de clientes (nombre + frase), si los hay | jue 3-dic | ⏳ |
| Correr YA `supabase/PRODUCCION_registro_inborrable.sql` (no depende del corte) | **mar 1-dic** | ⏳ |
| Correr los SQL en Supabase y cargar las variables en Render (guía paso a paso al final de la semana) | **dom 6-dic** | ⏳ |
| Probar en una PC real: login, nueva orden, extensión en el SRI | **dom 6-dic** | ⏳ |

## Fuera de esta semana (fase 2)
- **Facturación electrónica real con el SRI**: necesita el certificado de firma electrónica (.p12) del negocio.
- Pasar las tablas de clientes y trabajos a acceso solo por el servidor (hoy se leen con la clave pública).
- Partir las páginas gigantes (Nueva Orden: 2.500 líneas).
- Auto-actualización de la extensión (Chrome Web Store «no listada»: pago único de USD 5).

## Hallazgos de la auditoría (resumen)

**Bloquean la versión final (P0)**
- Panel: las rutas solo se ocultan del menú; cualquiera entra a `/usuarios` o `/finanzas` escribiendo la URL. Las páginas de impresión no piden sesión y muestran datos de clientes.
- Panel: tablas con datos personales (clientes, trabajos, finanzas, registro de actividad) se leen y escriben con la clave pública.
- Extensión: `new Function` sobre el portal, un mensaje del panel sin validar origen, textos del SRI sin escapar, RUC de la imprenta y datos de prueba fijos en el código, sin forma de reintentar un paso que falla.
- Sitio: 3 direcciones distintas, cifras y fotos que no son reales, sin robots/sitemap, URLs con `#` que Google no indexa.

**Importantes (P1)**: `alert()` sueltos, errores silenciados, fotos de evidencia guardadas dentro de la base, menú con nombres confusos y rutas duplicadas, selectores frágiles del SRI, datos personales guardados sin caducidad en la extensión, mapa y horario faltantes, fuentes pesadas.

**Pulido (P2)**: estados de error en pantallas, 100 avisos de lint, página 404 propia, emojis y textos muy chicos.

## Registro
- **30-nov** — Contraseñas de operadores cifradas y Gestión de Usuarios por el servidor (commit `502519c`). Auditoría completa. Fotos de solicitudes reales quitadas del historial de GitHub.
- **1-dic** — Día 2: permisos reales por rol (Operador no entra a Usuarios, Auditoría, Configuración ni Flujo de Caja; Diseñador tampoco a Cobros ni Facturación), hojas de impresión con sesión, maqueta `/panel-interno` borrada (1.340 líneas), la página pública ya no borra el registro de actividad en cada visita. Inventario de 46 pantallas y 207 botones.
- **1-dic** — Día 3 (parte 1), pedido del dueño «la extensión es muy sensible»: extensión v3.1.0 en **modo profesional**. Asistido de fábrica (cada paso con botón «Continuar» / «Detener»); solo actúa si el operador tocó «Iniciar solicitud»; elegir cantidad ya no arranca nada; el envío final al SRI siempre pide confirmación con resumen (cliente, RUC, documento, hojas). 6 tests nuevos que lo vigilan.
- **1-dic** — Pedido del dueño: extensión v3.2.0. Al terminar la solicitud en el SRI crea la orden y abre la web en esa orden con una ventana para confirmar solo **abono, celular (¿es el mismo?) y actividad**. Si la solicitud se lanzó desde Nueva Orden, vuelve sola a esa pestaña.
- **3-dic** — Día 3 cerrado: extensión v3.3.0 **segura**. Se quitó el código que ejecutaba instrucciones tomadas de la página (`new Function`, no lo usaba nadie); la extensión solo acepta pedidos de imprentacordova.net y con datos válidos (RUC de 10/13 dígitos, hojas 1–5000, tipo de documento); solo el portal del SRI puede pedirle clics; los textos del SRI se escapan antes de mostrarse; RUC y código 8634 en un solo lugar (`seguridad.js`). 12 tests nuevos.
- **3-dic** — Día 4: extensión v3.4.0 **robusta**. Si una pantalla del SRI no tiene lo que se espera (cambió, tardó, o el cliente no tiene esa opción), aparece un aviso con «Reintentar paso» / «Detener» en vez de quedarse callada, en los 6 pasos. Botón «↻ Reintentar paso» en el panel flotante. Al empezar avisa si no hay sesión del panel. Si el servidor rechaza la orden, dice por qué (sin sesión, sin permiso, extensión vieja, servidor dormido). Nueva Orden avisa si la extensión instalada es más vieja que la publicada. 9 tests nuevos.
- **3-dic** — Día 5: panel **pulido**. Los 19 `alert()` y 9 `confirm()` del navegador se reemplazaron por avisos y una ventana de confirmación propios (rojo para borrar). 12 errores que se tragaban en silencio ahora se muestran con el motivo. Las fotos de evidencia de Producción van a Storage achicadas (~300 KB) en vez de guardarse como texto en la orden; si Storage falla, plan B dentro de la orden. Las fotos de retiro también se achican. Menú ordenado según el camino de una orden (Mostrador → Taller → Dinero → Contactos). 14 tests nuevos. Pendiente: rediseño de Diseño y KDS.
- **3-dic** — Día 6: sitio público. Datos del negocio en **un solo lugar** (`services/negocio.ts`): había 4 direcciones y 3 horarios distintos; ahora portada, catálogo, rastreo, barra superior, SEO de Google y mensajes de WhatsApp leen de ahí. Dirección tomada del recibo preimpreso: Calle Colón entre Sucre y Rocafuerte, Pasaje, **por confirmar**. Mapa con «Cómo llegar». Direcciones limpias (`/tracking` en vez de `/#/tracking`) para que Google las indexe; los enlaces viejos (QR impresos, extensión) se traducen solos. Cada página con su URL canónica. `robots.txt` + `sitemap.xml`. Barra fija en celular «Pedir en línea» + WhatsApp + llamar en portada, catálogo y rastreo. Se quitaron 2 MB de maquetas sin uso. 16 tests nuevos.
- **3-dic** — Extra: si no cargan las órdenes (sin internet), **todas** las pantallas del panel muestran un aviso rojo con «Reintentar» (antes mostraban «Sin trabajos» como si no hubiera pedidos). Monitor de Taller dice «Cargando…» mientras carga. Diseño: arreglado que el resultado de la IA quedara pegado a otra orden si se cambiaba de orden mientras analizaba. Backend: `/ping` muestra un semáforo sí/no de las variables del corte (sin valores). Guía del lunes paso a paso en `docs/CORTE_LUNES.md`.
- **4-dic** — Semáforo de Render publicado: confirma que **faltan las 3 variables del corte** (paso 2 de la guía). Dirección corregida a la del **recibo preimpreso**: Calle Colón entre Sucre y Rocafuerte, Pasaje (coincide con el SEO viejo; por confirmar). Recibo en modo directo ya no inventa datos (orden #1, 100 unidades, y el celular de la imprenta como si fuera del cliente). Despacho: dejó de decir «correo enviado» cuando el cliente no tiene correo; avisa si el correo falla o si nadie fue avisado. Ventanas de Clientes, Cuentas e Inventario: se cierran con Esc, el foco queda adentro y son legibles por lector de pantalla. 3 tests nuevos.
- **4-dic** — Punto 8: el **cotizador de la portada sigue los precios del panel**. Cada producto del cotizador está atado a uno del catálogo (facturas, notas y recibos → «Talonario 1 Block»; tarjetas → «Tarjetas x1000»; sellos → «Sellos Automáticos»; lonas → «Gigantografía m²»). Si el dueño sube o baja ese precio, la web sube o baja en la misma proporción. Si el dato falta o parece un error de tipeo (×4 o más), usa los precios de siempre. Además, un visitante anónimo ya no intenta cargar el catálogo inicial. 12 tests nuevos.
- **5-dic** — La web pública **dejó de descargar datos del panel**. Antes, cualquier visitante de la portada bajaba órdenes, clientes, usuarios, proveedores y claves SRI (si los permisos de Supabase lo dejaban). Ahora eso solo se carga con alguien logueado, y al cerrar sesión se borra de la memoria. La portada solo pide el catálogo de productos (para el cotizador): de 10 tablas a 1. Esto **no reemplaza** el paso 5 del corte (cerrar tablas en Supabase): alguien con conocimientos igual podría pedir esos datos a mano hasta que se corra ese SQL. 5 tests nuevos.
