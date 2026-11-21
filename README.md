# DevTrack

Aplicación para registrar contribuciones de agentes de IA y atribuir costos a proyectos.

## Desarrollo

Requisitos: Node.js 22, npm y Docker con Compose.

```powershell
Copy-Item .env.example .env
```

Edita `.env`: establece una contraseña local en `POSTGRES_PASSWORD` y en
`DATABASE_URL`, codificada para URL si incluye caracteres especiales.

```powershell
docker compose up -d
npm install
npm run dev
```

Abre http://localhost:3000. PostgreSQL usa el puerto local 5433 para evitar
conflictos con instalaciones existentes. No uses credenciales reales en `.env.example`.

## Verificación

```powershell
npm run lint
npm run typecheck
npm test
npm run build
```

La aplicación se desarrolla por fases; consulta `PLAN.md` para su estado.
