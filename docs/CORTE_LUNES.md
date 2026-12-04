# Corte del lunes 7-dic — guía paso a paso

**Para quién:** el dueño (Pedro), con Claude acompañando.
**Tiempo:** unos 60–90 minutos. Hacelo **con el taller tranquilo** (temprano o al mediodía).
**Regla de oro:** un paso a la vez. Si un paso falla, **pará** y avisá antes de seguir.
Cada paso dice cómo comprobar que salió bien y cómo deshacerlo.

> Nunca copies en el chat las claves (`SESSION_SECRET`, `service_role`). Pegalas directo en Render.

---

## Paso 1 — Las 3 tablas/permisos que faltan en Supabase (10 min)

**Dónde:** supabase.com → tu proyecto → **SQL Editor** → **New query**.

Abrí cada archivo de la carpeta `supabase/` del proyecto, copiá **todo** el texto, pegalo y tocá **Run**. En este orden:

| # | Archivo | Para qué sirve |
|---|---|---|
| 1a | `PRODUCCION_tablas_faltantes.sql` | Crea Registro de Actividad, libro de Cuentas y Facturas |
| 1b | `PRODUCCION_solicitudes_web.sql` | Hace funcionar el formulario «Pedir en línea» |
| 1c | `PRODUCCION_registro_inborrable.sql` | Nadie puede borrar el registro de actividad |

Los tres se pueden correr dos veces sin romper nada.

**✅ Cómo comprobar:**
- Debajo del editor tiene que decir **Success** (no un texto rojo).
- En el panel, **Auditoría** empieza a mostrar movimientos.
- Desde el celular, entrá a `imprentacordova.net/solicitar`, mandá una solicitud de prueba y fijate que aparezca en **Solicitudes Web**. Después descartala.

**↩ Si algo falla:** copiá el texto rojo y mandámelo. Estos scripts no borran datos.

---

## Paso 2 — Las 3 variables del servidor en Render (10 min)

**Dónde:** render.com → servicio **cordova-sri-api** → **Environment** → **Add Environment Variable**.

| Nombre | Qué poner | De dónde sale |
|---|---|---|
| `SESSION_SECRET` | Un texto al azar de 48 caracteres | Generalo con el comando de abajo |
| `SUPABASE_URL` | `https://keilxgrrevfsvyxufecz.supabase.co` | Supabase → Settings → API → Project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | La clave **service_role** | Supabase → Settings → API → `service_role` (**secret**) |

Para generar `SESSION_SECRET`, abrí PowerShell en tu PC y pegá esto. Copiá el resultado **directo en Render**, no lo mandes por chat:

```powershell
-join ((48..57)+(65..90)+(97..122) | Get-Random -Count 48 | ForEach-Object {[char]$_})
```

Tocá **Save Changes**. Render se reinicia solo y tarda unos 2 minutos.

**✅ Cómo comprobar:** abrí `https://cordova-sri-api.onrender.com/ping`. Tiene que decir:

```
"config": { "sesiones": true, "baseDeDatos": true, ..., "listoParaCorte": true }
```

(Muestra solo sí o no; nunca muestra las claves.)

**↩ Si algo falla:** borrá la variable que agregaste y guardá; todo vuelve a como estaba.

---

## Paso 3 — Todos los usuarios «en verde» (15 min)

**Dónde:** panel → **Sistema → Usuarios**.

1. Si algún usuario aparece **en rojo**, abrilo: tiene que estar **Activo**, con su **rol** y con **contraseña**.
2. Cada operador cierra sesión y vuelve a entrar con **su** usuario y contraseña.

**✅ Cómo comprobar:** no queda ningún aviso rojo y todos los que trabajan pudieron entrar.

**↩ Si alguien no puede entrar:** todavía funciona el acceso viejo de respaldo (se apaga recién en el paso 4).

---

## Paso 4 — Apagar el acceso viejo (5 min)

**Dónde:** vercel.com → proyecto del sitio → **Settings → Environment Variables**.

1. Agregá `VITE_LOGIN_LEGACY` con valor `false` (Environment: **Production**).
2. **Deployments** → el último → **⋯ → Redeploy**. Tarda unos 2 minutos.

**✅ Cómo comprobar:** cada operador entra con su contraseña. Un nombre sin contraseña ya **no** entra.

**↩ Si algo falla:** cambiá el valor a `true`, hacé **Redeploy** y vuelve el acceso viejo.

---

## Paso 5 — Cerrar las tablas sensibles (5 min)

> Hacelo **solo si los pasos 2, 3 y 4 salieron bien**.

**Dónde:** Supabase → **SQL Editor**. Pegá `PRODUCCION_cerrar_tablas_sensibles.sql` y tocá **Run**.

Con esto, nadie puede leer desde la página las contraseñas de los usuarios ni las claves del SRI de los clientes.

**✅ Cómo comprobar:** todos siguen entrando al panel y **Configuración → Claves SRI** sigue mostrando las credenciales.

**↩ Si algo falla:** al final del mismo archivo está el bloque **DESHACER**. Copialo, pegalo y tocá **Run**.

---

## Paso 6 — Recorrido real completo (20 min)

Con un pedido de verdad (o uno de prueba que después anulás):

1. **Nueva Orden** → cliente con celular → guardar con abono. Tiene que salir el aviso verde.
2. **Diseño** → abrir la orden → enviar a producción.
3. **Flujo de Producción** → **Anexar evidencia** → sacar una foto. Tiene que decir **«Foto de evidencia guardada…»**.
4. **Monitor de Taller** → pasar la orden hasta **Vitrina**. Ofrece el aviso por WhatsApp.
5. **Despacho** → cobrar el saldo → entregar → imprimir el recibo. El QR del recibo tiene que abrir el rastreo.
6. **Auditoría** → tienen que aparecer todos los pasos de arriba.
7. **Extensión v3.4.0** → una solicitud real en el SRI. Al terminar abre la orden para confirmar abono, celular y actividad.

**✅ Listo:** si los 7 puntos salieron, el sistema queda en **versión final**.

---

## Datos que siguen faltando (no frenan el corte)

- Dirección, horario, ubicación de Google Maps y redes reales. Hoy dice Calle Colón entre Sucre y Rocafuerte, Pasaje (sale del recibo preimpreso), y el pin del mapa cae en un terreno vacío. Se corrige en `services/negocio.ts`.
- Fotos propias del local y de los trabajos.
- Certificado `.p12` para facturar electrónicamente; hoy la facturación está simulada.
