### Contexto del producto

DevTrak es para desarrolladores independientes/freelancers que trabajan en varios proyectos de software para distintos clientes,
apoyándose en agentes y suscripciones de IA (Claude code, Cursor, GitHub copilot, Codex, etc.).

## El problema:

No saben qué parte de su trabajo hizo cada agente, ni cuanto de cada suscripción de IA "se fue" a cada proyecto o cliente.

### Funcionalidades núcleo (MVP)

1. Autenticación (registro/login) - cada freelancer ve solo datos.
2. Clientes: CRUD basico (nombre, contacto, tarifa por ora opcional).
3. Proyectos: CRUD, ligados a un cliente, con estado (activo, pausado, terminado), repositorios (URL opcional) y stack.
4. Suscripción de IA: proveedor, plan, costo mensual, moneda, fecha de renovación y que agentes/herramientas incluye.
5. Agentes: catálogo (Claude code, Cursor, Copilot, Codex, etc.) ligado a una suscripción; el usuario puede agregar los suyos.
6. Registro de trabajo ("Contribución"): el núcleo de la app. Cada registro indica: proyecto, agente usado, modelo (ej. Opus 5.5),
   tipo de tarea (feature, brgfix, refactor, tests, docs), descripción, tiempo estimado ahorrado, link a commit/PR opcional y fecha.
7. Dashboard: uso por agente, por proyecto y por cliente; costo prorrateado de las cuscripciones por proyectoen el mes; graficas simples

## Loque necesito de ti

1. Hazme hasta 5 preguntas clave antes de cerrar e plan si algo es ambiguo (si no hay ambiguedad relevante, decide tú y justifica).
2. Propón el stack y justificalo en dos o tres lineas. Prioriza: rapido de levantar en local, Typescript de punta a punta, base de datos relacional con ORM, y facil de desplegar.
   (Sugerencia de partida: Next.js App Router + Typescript + tailwind + Prisma ´SQLite en dev / PostgresSql en prod.).
3. Modelo de datos: entidades, campos, relaciones y como vas a calcular el costo prorrateado de una suscripción por proyecto.
4. Arquitectura de carpetas.
5. Endpoints / Server actions pricipales.
6. Pantallas y flujo de navegación.
7. Estrategia de pruebas (qué se prueba y con qué).
8. Plan de implementacion en FASES pequeñas y verificables, cada una con criterios de "terminado".
9. Riesgos y decisiones que dejas fuera del MVP.

Cuando termine la planeacion, guarda TODo el plan en un archivo PLAN.md en la raiz, con las fases como checklist (- []), para que la ejecución pueda irlas marcando.
