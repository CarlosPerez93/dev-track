# DevTrack

Aplicación para freelancers que registra trabajo con agentes de IA y atribuye costos a proyectos.

## Comandos

- Instalar: `npm install`
- Desarrollo y debug: `npm run dev`
- Lint: `npm run lint`
- Tipos: `npm run typecheck`
- Pruebas: `npm test`
- Build: `npm run build`
- Migraciones locales: `npm run db:migrate`
- Seed local: `npm run db:seed`

Los comandos se habilitan progresivamente según las fases de `PLAN.md`.

## Convenciones

- TypeScript estricto; interfaz en español y nombres de código en inglés.
- `src/app`: rutas; `src/features`: lógica por dominio; `src/lib`: utilidades compartidas.
- `prisma`: esquema y migraciones; `tests`: pruebas unitarias, integración y E2E.
- Validar entradas en servidor y verificar sesión y propiedad en cada operación.
- No modificar migraciones ya aplicadas: crear otra migración.
- Toda lógica de negocio debe tener pruebas.
- No guardar secretos reales; documentar variables en `.env.example`.
- Ejecutar lint, tipos y pruebas antes de completar cada fase.
