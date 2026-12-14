# Nexora Digital — Panel administrativo

## 1. Descripción del proyecto

Panel administrativo privado para el equipo de Nexora Digital. Centraliza la operación del negocio: clientes, suscripciones recurrentes (soporte y acceso a plataformas), pagos, proyectos con gastos y reparto de utilidades, y tickets de soporte con su seguimiento.

- **Usuarios:** dirección, finanzas y soporte de Nexora Digital.
- **Valor central:** saber en un solo lugar cuánto ingresa cada mes, qué se renueva pronto, qué está vencido, cómo se reparte cada proyecto y qué solicitudes de soporte están pendientes.
- **Alcance:** herramienta interna. No es una landing page y no se procesan cobros ni se envían respuestas automáticas a clientes.

## 2. Estructura de páginas

- `/` — Inicio: MRR, ARR, suscripciones activas, renovaciones, pagos vencidos, proyectos y entregas.
- `/clientes` — Listado de clientes con búsqueda y filtro por estado.
- `/clientes/:id` — Ficha de cliente: contactos, servicios, proyectos, suscripciones, pagos y notas.
- `/suscripciones` — Gestión de suscripciones y vista de detalle con equivalencias.
- `/cotizaciones` — Propuestas comerciales por cliente y editor de la plantilla del documento; al aprobar se genera el cobro en Pagos.
- `/pagos` — Registro y seguimiento de pagos; vistas de próximos y vencidos, más pestaña de gastos fijos.
- `/proyectos` — Proyectos, tareas, gastos directos, documentos y reparto del neto; pestaña de gastos fijos de herramientas.
- `/soporte` — Tickets de soporte con prioridad, responsable, compromiso de respuesta y estado.
- `/usuarios` — Cuentas de acceso al panel y sus roles (solo Control total).
- `*` — Página no encontrada.

Acceso: pantalla de inicio de sesión previa a todo el panel (una sola entrada, sin página pública).

## 3. Funcionalidades principales

- [x] Navegación lateral con secciones y alertas de renovaciones y pagos vencidos.
- [x] MRR normalizado (plan anual ÷ 12) y ARR = MRR × 12.
- [x] Suscripciones: dos tipos de servicio, plan mensual/anual, estado, unidades incluidas, historial de cambios y notas.
- [x] Pagos: monto, fecha, período cubierto, estado, referencia y enlace del procesador. Sin datos de tarjeta.
- [x] Cotizaciones: propuesta por cliente con folio correlativo, conceptos con cantidad y precio, descuento, impuesto, vigencia y condiciones tomadas de la plantilla. Al aprobar, se crea automáticamente el cobro en Pagos y se guarda una copia del PDF en los documentos del proyecto del cliente.
- [x] PDF de la cotización: descarga con el folio como nombre de archivo y envío al cliente por correo con asunto y mensaje predefinidos (editable, con copia del mensaje y descarga del adjunto).
- [x] Plantilla de cotización: datos de la empresa, lema, contacto, dirección, impuesto y vigencia por defecto, condiciones y pie del documento, con vista previa.
- [x] Mi empresa: sección propia de configuración para editar nombre, NIT, lema, correo, teléfono, sitio web y dirección. Esos datos alimentan el PDF de cotizaciones, los comprobantes de pago, los correos de propuesta y los recordatorios de WhatsApp, y se reflejan en la barra superior del panel.
- [x] Cotizaciones visibles también en la ficha de cada cliente.
- [x] Proyectos: estado, fechas, tareas, gastos directos, documentos y cálculo del neto.
- [x] Gastos fijos: herramientas y servicios que Nexora paga cada ciclo (mensual o anual), con costo mensual normalizado, próximo cobro, método de pago, proyecto relacionado y marcado de pago que adelanta el ciclo.
- [x] Reparto: Jose Omar / Lisbeth / Nexora en partes iguales; con desarrollador externo, 25% del neto y resto a Nexora.
- [x] Soporte: alta de tickets con cliente, prioridad, canal, responsable y compromiso de respuesta; acciones rápidas para resolver y reabrir.
- [x] Búsqueda, filtros, formularios con validación, vistas de detalle y estados vacíos.
- [x] Permisos por rol (control total, dirección, finanzas, soporte) que ocultan secciones y bloquean rutas.
- [x] Usuarios: listado de perfiles reales, edición de nombre, rol y estado, y baja de accesos; los perfiles de Control total (Jose Omar Hurtado y Lisbeth Martinez) administran todo.
- [x] Interfaz responsive con paleta marfil / carbón / ocre.
- [x] Autenticación real con correo y contraseña, alta de accesos y recuperación de contraseña.
- [x] Persistencia real en base de datos: clientes, contactos, notas, suscripciones, pagos, proyectos, tareas, gastos, documentos y tickets.
- [ ] Carga de archivos a almacenamiento (fase 3).
- [x] Comprobante de pago: folio correlativo `REC-AAAA-0000` emitido automáticamente al confirmar el pago, con los datos de la empresa tomados de la plantilla y opción de imprimir.
- [ ] Exportación de reportes (fase 4).

## 4. Modelo de datos

Moneda base: USD. Todas las fechas en formato ISO (`YYYY-MM-DD`).

### `customers`
| Campo | Tipo | Notas |
|-------|------|-------|
| id | uuid | PK |
| company | text | Nombre comercial |
| industry | text | Giro |
| country, city | text | Ubicación |
| tax_id | text | NIT / identificación |
| status | enum | `activo`, `prospecto`, `inactivo` |
| since | date | Alta como cliente |

### `contacts`
| Campo | Tipo | Notas |
|-------|------|-------|
| id | uuid | PK |
| customer_id | uuid | FK → customers |
| name, role, email, phone | text | Datos de contacto |
| is_primary | boolean | Contacto principal |

### `customer_notes`
| Campo | Tipo | Notas |
|-------|------|-------|
| id | uuid | PK |
| customer_id | uuid | FK → customers |
| body | text | Máx. 500 caracteres en UI |
| author | text | Usuario que registra |
| created_at | timestamptz | Orden cronológico |

### `subscriptions`
| Campo | Tipo | Notas |
|-------|------|-------|
| id | uuid | PK |
| customer_id | uuid | FK → customers |
| service | enum | `soporte`, `plataforma` |
| plan_name | text | Nombre del plan |
| amount | numeric(12,2) | Monto por ciclo |
| currency | char(3) | `USD` |
| billing_cycle | enum | `mensual`, `anual` |
| start_date, next_renewal | date | Renovación obligatoria |
| status | enum | `activa`, `pendiente`, `vencida`, `pausada`, `cancelada` |
| included_units | integer | Usuarios o sucursales incluidas |
| unit_label | text | `usuarios`, `sucursales`, `empresa` |
| notes | text | Condiciones |

MRR por suscripción = `amount` si es mensual; `amount / 12` si es anual. Solo cuentan las `activa`.
ARR = Σ MRR × 12.

### `subscription_changes`
| Campo | Tipo | Notas |
|-------|------|-------|
| id | uuid | PK |
| subscription_id | uuid | FK → subscriptions |
| description | text | Cambio realizado |
| author | text | Responsable |
| created_at | timestamptz | Fecha del cambio |

### `payments`
| Campo | Tipo | Notas |
|-------|------|-------|
| id | uuid | PK |
| customer_id | uuid | FK → customers |
| subscription_id | uuid | FK opcional → subscriptions |
| concept | text | Descripción del cobro |
| amount | numeric(12,2) | Monto |
| currency | char(3) | `USD` |
| date | date | Fecha del pago |
| period_start, period_end | date | Período cubierto |
| status | enum | `pagado`, `pendiente`, `vencido` |
| reference | text | Referencia del procesador |
| processor_url | text | Enlace, no datos de tarjeta |
| receipt_code | text | Folio del comprobante (`REC-2026-0001`). Único; se asigna al pasar a `pagado` |

**Comprobante:** se genera automáticamente cuando el pago queda en estado `pagado` (al registrarlo así o al marcarlo como pagado). Toma el folio consecutivo del año, los datos del cliente y la identidad de la empresa desde `quote_templates` (`is_default`).

**Regla de seguridad:** la tabla no admite campos de tarjeta, CVV ni cuentas bancarias.

### `projects`
| Campo | Tipo | Notas |
|-------|------|-------|
| id | uuid | PK |
| customer_id | uuid | FK → customers |
| name | text | Nombre del proyecto |
| model | enum | `jose_lisbeth`, `externo` |
| status | enum | `planificado`, `en_curso`, `en_revision`, `completado`, `pausado` |
| contract_amount | numeric(12,2) | Monto contratado |
| start_date, due_date, delivered_at | date | Fechas |
| external_developer | text | Requerido si `model = externo` |
| notes | text | Condiciones |

Cálculo del neto: `neto = contract_amount − Σ gastos directos` (mínimo 0).
- `jose_lisbeth`: neto / 3 para Jose Omar, Lisbeth y Nexora.
- `externo`: 25% del neto al desarrollador externo (pagadero al completar y entregar); el 75% restante a Nexora.

### `quote_templates`
| Campo | Tipo | Notas |
|-------|------|-------|
| id | text | PK |
| name | text | Nombre de la plantilla |
| is_default | boolean | Plantilla activa para nuevas cotizaciones |
| company_name, company_tagline | text | Identidad de la empresa |
| company_email, company_phone, company_address | text | Datos de contacto del documento |
| company_tax_id, company_website | text | NIT y sitio web que aparecen en el documento |
| tax_rate | numeric | Impuesto por defecto (%) |
| validity_days | integer | Vigencia por defecto en días |
| terms | text | Condiciones del documento |
| footer_note | text | Pie o mensaje de cierre |

### `quotes`
| Campo | Tipo | Notas |
|-------|------|-------|
| id | text | PK |
| code | text | Folio visible. Ej. COT-2026-041 |
| customer_id | text | FK → customers |
| title | text | Nombre de la propuesta |
| quote_date, valid_until | date | Emisión y vigencia |
| currency | char(3) | `USD` |
| status | enum | `borrador`, `enviada`, `aprobada`, `rechazada`, `vencida` |
| tax_rate | numeric | Impuesto aplicado (%) |
| discount | numeric(12,2) | Descuento sobre el subtotal |
| items | jsonb | Conceptos: descripción, cantidad y precio unitario |
| notes | text | Notas para el cliente |
| terms | text | Condiciones congeladas al crear la cotización |
| template_id | text | Plantilla usada |
| payment_id | text | Cobro generado al aprobar (FK lógica → payments) |

Totales: `subtotal = Σ cantidad × precio`; `total = (subtotal − descuento) + impuesto`.

### `project_tasks` / `project_expenses` / `project_documents`
| Tabla | Campos principales |
|-------|--------------------|
| project_tasks | id, project_id, title, is_done, due_date |
| project_expenses | id, project_id, concept, amount, date |
| project_documents | id, project_id, name, doc_type, added_at, file_url (copia del PDF en data URI) |

### `fixed_expenses`
| Campo | Tipo | Notas |
|-------|------|-------|
| id | text | PK |
| name | text | Herramienta o servicio (ej. Adobe Creative Cloud) |
| category | enum | `diseno`, `desarrollo`, `hosting`, `dominio`, `productividad`, `marketing`, `otro` |
| amount | numeric(12,2) | Costo por ciclo |
| currency | char(3) | `USD` |
| billing_cycle | enum | `mensual`, `anual` |
| renewal_date | date | Próximo cobro |
| last_paid_date | date | Último ciclo cubierto |
| status | enum | `activa`, `pausada`, `cancelada` |
| payment_method | text | Tarjeta, transferencia, etc. |
| project_id | text | FK opcional → projects (NULL = gasto general del negocio) |
| notes | text | Condiciones o uso |

Costo fijo mensual = Σ `amount` de herramientas `activa` (anual ÷ 12). No se descuenta del neto de un proyecto: es costo operativo del negocio.

### `support_tickets`
| Campo | Tipo | Notas |
|-------|------|-------|
| id | uuid | PK |
| code | text | Folio visible (ej. SP-1042) |
| subject | text | Asunto del ticket |
| customer_id | uuid | FK opcional → customers |
| status | enum | `abierto`, `en_progreso`, `esperando_cliente`, `resuelto`, `cerrado` |
| priority | enum | `baja`, `media`, `alta`, `urgente` |
| channel | enum | `correo`, `whatsapp`, `telefono`, `portal` |
| assignee | text | Responsable interno |
| opened_at, due_date | date | Apertura y compromiso de respuesta |
| description | text | Máx. 500 caracteres |
| resolution | text | Nota de resolución |
| updated_at | timestamptz | Última actualización |

### `profiles`
| Campo | Tipo | Notas |
|-------|------|-------|
| id | uuid | PK, igual a `auth.users.id` |
| full_name | text | Nombre visible |
| role | enum | `control`, `admin`, `finanzas`, `soporte` |

### Relaciones
`customers` 1—N `contacts`, `customer_notes`, `subscriptions`, `payments`, `projects`, `support_tickets`.
`subscriptions` 1—N `subscription_changes`, `payments`.
`projects` 1—N `project_tasks`, `project_expenses`, `project_documents`, `fixed_expenses`.

### `fixed_expenses` (RLS)
- Lectura: cualquier perfil activo del panel (`has_panel_access()`).
- Escritura: `control`, `admin` y `finanzas` (`can_write_finance()`).

### `quote_templates` y `quotes` (RLS)
- Lectura: cualquier perfil activo del panel (`has_panel_access()`).
- Escritura: `control`, `admin` y `finanzas` (`can_write_finance()`).

### Políticas de acceso (RLS)
- Todas las tablas con RLS habilitado; sin acceso anónimo.
- Lectura de `customers`, `contacts`, `customer_notes`, `subscriptions`, `payments`, `projects` y sus hijos: cualquier perfil activo del panel (`control`, `admin`, `finanzas`, `soporte`).
- Escritura financiera (`customers`, contactos, notas, suscripciones, pagos, proyectos, tareas, gastos y documentos): `control`, `admin` y `finanzas`.
- `support_tickets`: `control`, `admin` y `soporte` leen y escriben.
- `profiles`: cada usuario ve su perfil y solo `control` los ve todos, los edita y los elimina. Al registrarse, un acceso nuevo queda como `pendiente` (sin acceso) salvo los correos de control, que se crean con rol `control`.

## 5. Backend e integraciones

- **Base de datos y autenticación:** conectadas a Supabase. El esquema de la sección 4 está creado con RLS por rol, los datos operativos se leen y escriben en la base y el acceso es con correo y contraseña reales.
- **Accesos:** el panel no crea contraseñas. Cada persona registra su acceso desde la pantalla de inicio de sesión y un perfil de Control total le asigna el rol en `/usuarios`.
- **Cobros:** no conectados. No hay Stripe ni pasarela activa; los pagos son registros manuales.
- **Redes sociales:** sin integración de publicación. Los tickets solo documentan la atención; las respuestas al cliente se envían por fuera del panel.
- **Almacenamiento de documentos:** los documentos del proyecto son registros con nombre y tipo; las cotizaciones aprobadas guardan además una copia descargable de su PDF en `file_url`. La carga de archivos externos sigue pendiente.

## 6. Plan de fases

### Fase 1 — Panel funcional con datos de demostración (completada)
- Objetivo: entregar todas las secciones navegables y utilizables.
- Entregable: inicio, clientes, suscripciones, pagos, proyectos y soporte, con formularios, filtros, detalles, alertas y permisos por rol visualizados.

### Fase 2 — Backend real (completada)
- Objetivo: persistencia y autenticación verdaderas.
- Entregable: esquema migrado con los datos actuales, políticas RLS activas, inicio de sesión real con correo y contraseña, y datos compartidos entre usuarios.

### Fase 3 — Documentos y adjuntos
- Objetivo: almacenar contratos, actas y artes.
- Entregable: carga y descarga de documentos desde la ficha de proyecto y de cada ticket de soporte.
- **Comprobantes de pago (completado):** el comprobante no se sube, se genera solo. Al confirmar un pago el sistema emite el folio `REC-AAAA-0000`, arma el documento con los datos del cliente y de la empresa, y permite imprimirlo.
- **PDF de cotizaciones (completado):** se descarga con el folio como nombre, se comparte por correo con asunto y mensaje predefinidos, y al aprobar la cotización queda una copia en los documentos del proyecto del cliente. Pendiente para más adelante: envío automático del adjunto sin abrir el correo (requiere proveedor de correo conectado).

### Fase 4 — Reportería
- Objetivo: exportar información para contabilidad.
- Entregable: exportación de pagos, suscripciones y reparto por proyecto en CSV o PDF.