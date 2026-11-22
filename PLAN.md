# DevTrack: plan de implementación del MVP

## Objetivo y enfoque

Aplicación fullstack para freelancers que gestionan clientes, proyectos, agentes y suscripciones de IA, registran contribuciones y consultan uso y costos atribuidos. La interfaz será en español. Se implementará por fases verificables y en orden.

## Decisiones confirmadas

- PostgreSQL en local y producción, con Docker para desarrollo y un único historial de migraciones. Prisma no permite reutilizar las migraciones de SQLite para PostgreSQL.
- El histórico se recalcula con los valores y vínculos actuales: cambiar costo, moneda, vigencia o suscripción de un agente puede cambiar cifras anteriores. La interfaz debe advertirlo. No hay snapshots ni historial de precios o asignaciones.
- Despliegue público en Netlify con PostgreSQL gestionado compatible. Antes de crear recursos o transferir código se solicitarán autorización y acceso; no se asumen credenciales ni costes.
- Remoto existente: `https://github.com/CarlosPerez93/dev-track.git`. Inicializar Git local y enlazarlo preservando los archivos, sin hacer push automático; verificar antes el estado local y remoto.
- Credenciales demo conocidas, públicas y documentadas, exclusivamente locales. El seed no se ejecutará automáticamente en producción. Nunca incluir secretos reales en código, Git ni `.env.example`.

## Stack y justificación

Next.js App Router, TypeScript, Tailwind CSS, Prisma y PostgreSQL; Auth.js con credenciales, Zod, Recharts, Vitest y Playwright. Un único proyecto TypeScript simplifica desarrollo y despliegue; PostgreSQL uniforme evita divergencias de proveedor, mientras Server Actions eliminan una API pública innecesaria. Se fijarán versiones compatibles entre sí y con el runtime de Netlify.

## Modelo de datos y reglas

Todas las entidades salvo `User` pertenecen a un usuario. Todo acceso deriva `userId` de la sesión, nunca del formulario. Comprobar propiedad de cada referencia relacionada y usar restricciones o transacciones que impidan asociaciones cruzadas incluso bajo concurrencia.

- `User`: id, email único normalizado, nombre opcional, hash de contraseña, fecha de creación.
- `Client`: id, userId, nombre, contacto opcional, tarifa por hora en unidades menores y moneda opcionales, fecha de creación.
- `Project`: id, userId, clientId, nombre, estado `active | paused | done`, URL de repositorio opcional, stack como etiquetas, fecha de creación.
- `Subscription`: id, userId, proveedor, plan, costo mensual en unidades menores, moneda, fecha de renovación, inicio, fin opcional, fecha de creación.
- `Agent`: id, userId, nombre, subscriptionId opcional y marca de agente inicial. Un agente pertenece como máximo a una suscripción actual; se permiten agentes gratuitos.
- `Contribution`: id, userId, projectId, agentId, modelo, tipo `feature | bugfix | refactor | tests | docs`, descripción, minutos ahorrados opcionales, URL opcional de commit/PR, fecha y fecha de creación.

Relaciones: cliente 1:N proyectos, proyecto 1:N contribuciones, agente 1:N contribuciones y suscripción 1:N agentes. Se indexarán usuario y fecha de contribución y claves de relación. Impedir borrar clientes con proyectos y proyectos o agentes con contribuciones; permitir finalizar una suscripción conservando sus datos. Especificar y probar el comportamiento de eliminación de cada entidad antes de implementarlo.

Datos monetarios enteros; para el MVP admitir explícitamente monedas de dos decimales (por ejemplo USD y EUR), sin conversión ni suma entre monedas. Las fechas de actividad y los meses del dashboard se interpretarán en UTC de forma consistente. Las entradas inválidas, enlaces de otro usuario y errores de persistencia deben producir mensajes explícitos.

### Cálculo de costos

Para cada suscripción del usuario activa al menos un día del mes UTC, tomar el costo mensual actual completo, sin prorrateo por días. Filtrar contribuciones del mes cuyos agentes están vinculados actualmente a esa suscripción. Distribuir el costo entre proyectos en proporción al número de contribuciones, no a los minutos. Aplicar el método de mayor resto con desempate determinista por id de proyecto para conservar exactamente los centavos. Si no hay contribuciones, mostrar el costo completo como «Sin asignar». Agregar por proyecto y cliente, y presentar totales separados por moneda. Agentes sin suscripción aportan uso, pero no costo de suscripción.

## Arquitectura

```text
dev-track/
  prisma/                 schema.prisma, migrations/, seed.ts
  src/app/                rutas App Router; (auth), (app), api/auth
  src/features/           auth, clients, projects, subscriptions, agents,
                          contributions, dashboard: schema, queries, actions, components
  src/lib/                db, auth, costing, money, dates
  src/components/ui/      componentes compartidos
  tests/                  unit, integration, e2e
  .env.example            nombres de variables y valores no sensibles
  CLAUDE.md               guía de proyecto, máximo 40 líneas
  PLAN.md                 fases como checklist y decisiones de ejecución
```

Server Components obtienen datos mediante consultas de dominio; Server Actions validan con Zod, comprueban sesión y propiedad, y realizan mutaciones. El cliente Prisma se centraliza. No se expone API REST pública; Auth.js conserva sus endpoints propios.

## Operaciones y navegación

- Auth: registro, inicio y cierre de sesión; contraseña almacenada con hash resistente; rutas protegidas. Al registrarse crear agentes iniciales Claude Code, Cursor, GitHub Copilot y Codex sin suscripción.
- Clientes y proyectos: listar, crear, editar, detalle, eliminación condicionada; estados y validación de relación cliente-proyecto.
- Suscripciones y agentes: listar, crear y editar; finalizar suscripción; vincular o desvincular agente, crear agentes propios y eliminar únicamente cuando proceda.
- Contribuciones: listar, crear, editar y borrar; filtros por proyecto, agente, tipo y fechas; fecha actual por defecto y recordar proyecto/agente de la última captura de forma segura por usuario.
- Dashboard: mes seleccionable, tarjetas de contribuciones y minutos, uso por agente/proyecto/cliente, costos por proyecto y cliente por moneda y costo sin asignar. Consultas siempre aisladas por usuario.

Navegación lateral: Dashboard, Contribuciones, Proyectos, Clientes, Suscripciones y Agentes. Login/registro conducen al Dashboard. Los estados vacíos orientan el primer uso: crear suscripción y vincular agentes, crear cliente y proyecto, registrar contribución y revisar el dashboard. Diseño responsive básico y errores accesibles.

## Pruebas y verificaciones

- Vitest unitario: cálculo de costos y redondeo exacto, empates, actividad mensual, monedas separadas, fechas UTC y validación de negocio.
- Integración con PostgreSQL de prueba aislado: CRUD, restricciones, referencias de otros usuarios y aislamiento de lectura/escritura; sin conexión a la base de producción.
- Playwright: flujo registro/login → cliente → proyecto → suscripción/agente → contribución → dashboard y permisos básicos. Usar datos aislados; no correr escrituras indiscriminadas contra producción.
- CI: lint, typecheck y pruebas correspondientes a cada fase; cuando existan, integración con servicio PostgreSQL y E2E. Verificar build y migraciones de despliegue antes de publicar.
- En cada fase, ejecutar los comandos reales de lint, typecheck y todas las pruebas aplicables disponibles, corregir los fallos introducidos antes de avanzar, marcar su checklist y crear un commit convencional. Si hay un bloqueo externo o fallo preexistente irresoluble, detenerse e informarlo; no marcar la fase completa.

## Preparación previa a la primera fase

1. Verificar directorio, remoto y ausencia de trabajo ajeno; inicializar Git y conectar el remoto autorizado sin sobrescribir ni hacer push.
2. Actualizar este plan y conservar el contexto de producto. Crear `CLAUDE.md` de máximo 40 líneas antes de la fase 0: descripción de una línea, comandos de instalación, desarrollo/debug, lint, build, migraciones y seed; estructura y convenciones; reglas sobre no modificar migraciones aplicadas, pruebas para lógica de negocio, aislamiento y secretos. Actualizar comandos conforme se implementen.
3. Incluir estos archivos de preparación en el commit convencional de la fase 0; registrar desviaciones en la sección final «Decisiones».

## Fases y criterios de terminado

- [x] **Fase 0 — Fundamentos.** Preparar Next.js, TypeScript, Tailwind, lint, typecheck, Vitest, scripts, Docker/PostgreSQL local, `.env.example` y README mínimo. Terminado: la app arranca en local, los comandos de calidad y una prueba inicial pertinente pasan, y el entorno está documentado.
- [x] **Fase 1 — Modelo y seed.** Definir esquema Prisma, migración inicial, cliente de base y seed reproducible; 1 usuario demo, 3 clientes, 5 proyectos, 3 suscripciones (Claude Max, Cursor Pro, GitHub Copilot) y 30 contribuciones realistas distribuidas entre agentes. El seed debe ser seguro de repetir, no borrar datos ajenos ni ejecutarse automáticamente en producción. Terminado: migración y seed funcionan en base local aislada, se verifican cantidades y relaciones y pasan comprobaciones de fase.
- [x] **Fase 2 — Autenticación y aislamiento.** Registro/login/logout, hash de contraseña, guard de sesión y agentes iniciales. Terminado: login y registro funcionan; rutas protegidas rechazan sesiones ausentes; pruebas verifican aislamiento y acceso cruzado denegado.
- [x] **Fase 3 — Clientes y proyectos.** CRUD, validación, estados y restricciones de borrado y propiedad. Terminado: flujo UI completo persiste; relaciones inválidas, referencias ajenas y borrados con dependencias se rechazan con pruebas.
- [x] **Fase 4 — Suscripciones y agentes.** Gestión de ambos, vínculo opcional y finalización; advertencia sobre impacto histórico. Terminado: UI y pruebas cubren creación, edición, vínculo, finalización, permisos y restricciones.
- [x] **Fase 5 — Contribuciones.** Formulario rápido, historial, filtros, edición y borrado. Terminado: flujo persiste y filtra correctamente; datos obligatorios y referencias se validan; últimos valores se recuerdan por usuario y no se filtran entre cuentas.
- [x] **Fase 6 — Prorrateo.** Función pura de reparto y consulta de costos con reglas anteriores. Terminado: pruebas incluyen sin asignar, repartos, empates, meses, monedas y vínculos actuales; los centavos asignados más los no asignados igualan el costo.
- [x] **Fase 7 — Dashboard.** Selector de mes, tarjetas, gráficas de uso y tablas de costos. Terminado: cifras del seed se contrastan con cálculos independientes por mes y moneda, incluidos costos sin asignar y efecto de editar vínculos.
- [x] **Fase 8 — Pulido y E2E.** Responsive, estados vacíos, carga y errores, documentación de uso y flujo E2E. Terminado: E2E pasa en entorno aislado, flujo nuevo usuario completo y guía local verificable.
- [ ] **Fase 9 — CI y despliegue público.** Configurar CI y publicación en Netlify con PostgreSQL gestionado compatible, variables y migraciones de producción. Antes de crear recursos o transferir código se solicitará autorización y acceso; si no existen, detenerse sin declarar éxito. Terminado: build, migraciones y verificaciones aisladas pasan y la URL pública funciona sin seed demo automático ni secretos expuestos.

## Riesgos y fuera del MVP

- El reparto por conteo no mide esfuerzo real; se mostrará como estimación. Los cambios actuales reescriben el histórico, tal como se acordó.
- Netlify y PostgreSQL gestionado requieren verificar runtime, conexión, migraciones, cuotas y autorización; no se promete despliegue sin recursos disponibles.
- Sin OAuth, recuperación de contraseñas, equipos, importación automática, API pública, exportación, conversión monetaria, monedas con otros decimales, prorrateo por días/minutos o archivado genérico.
- Antes de producción revisar riesgos de credenciales, protección ante abuso y política de registro; no considerar el usuario demo una cuenta de producción.

## Resultado final solicitado

Al completar todas las fases: comandos exactos verificados para levantar la app localmente, credenciales demo locales y resumen de cinco líneas con lo construido y lo pendiente. No afirmar despliegue ni pruebas exitosas sin verificarlas.

## Decisiones

Registrar aquí durante la ejecución cualquier desviación aprobada respecto a este plan y su motivo. Las decisiones anteriores fueron acordadas durante la planeación y no son desviaciones de la ejecución.

- Fase 1: se fija `effect` 3.22.5 mediante override para corregir una vulnerabilidad de la dependencia transitiva de Prisma; generación, migraciones y pruebas se verificaron con esa versión.
