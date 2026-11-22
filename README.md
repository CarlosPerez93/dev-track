# DevTrack

Aplicación para registrar contribuciones de agentes de IA y atribuir costos a proyectos.

## Desarrollo

Requisitos: Node.js 22, npm y Docker con Compose.

```powershell
Copy-Item .env.example .env
```

Edita `.env`: establece una contraseña local en `POSTGRES_PASSWORD` y en
`DATABASE_URL`, codificada para URL si incluye caracteres especiales. Genera un
valor aleatorio para `AUTH_SECRET` con `npx auth secret` o un generador seguro.
`AUTH_URL` debe coincidir con la URL utilizada para acceder a la aplicación.

```powershell
docker compose up -d
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

Abre http://localhost:3000. PostgreSQL usa el puerto local 5433 para evitar
conflictos con instalaciones existentes. No uses credenciales reales en `.env.example`.

## Base de datos y demo

```powershell
npm run db:migrate
npm run db:seed
```

El seed solo admite la base local de Compose y no se ejecuta en producción.
Crea una cuenta demo con correo `demo@devtrack.local` y contraseña
`DevTrackDemo2026!`; son credenciales públicas exclusivamente para desarrollo.
Repetir el seed conserva los datos existentes del usuario demo.
Tras iniciar sesión, las secciones Clientes y Proyectos permiten crear y editar
registros. No se pueden eliminar clientes con proyectos ni proyectos con
contribuciones; las tarifas admiten EUR o USD y hasta dos decimales.
En Suscripciones y Agentes se pueden registrar planes, finalizar suscripciones
indicando una fecha de fin y vincular agentes. No se pueden eliminar agentes con
contribuciones. Cambiar precios, vigencias o vínculos alterará los cálculos
históricos del dashboard de costos.
En Contribuciones se registra, edita y elimina trabajo, y se filtra por
proyecto, agente, tipo y fechas UTC. El formulario recuerda el último proyecto
y agente utilizados en este navegador para cada usuario.
El Dashboard permite elegir un mes UTC y consultar uso y costos estimados por
proyecto y cliente. Cada suscripción activa durante cualquier día del mes se
reparte por número de contribuciones; si no tiene uso, aparece como «Sin
asignar». Las monedas se muestran por separado y no se convierten.

## Verificación

```powershell
npm run lint
npm run typecheck
npm test
npm run build
```

Las pruebas de integración requieren una base PostgreSQL local separada llamada
`devtrack_test`. La primera vez:

```powershell
docker compose exec -T db createdb -U devtrack devtrack_test
```

En cada sesión de PowerShell, carga la URL de prueba desde `.env`, aplica las
migraciones y ejecuta las pruebas:

```powershell
$line = Get-Content .env | Where-Object { $_ -like 'DATABASE_URL=*' }
$env:TEST_DATABASE_URL = $line.Substring('DATABASE_URL='.Length) -replace '/devtrack$', '/devtrack_test'
$env:DATABASE_URL = $env:TEST_DATABASE_URL
npx prisma migrate deploy
npm run test:integration
npx playwright install chromium
npm run test:e2e
Remove-Item Env:DATABASE_URL
```

Las pruebas E2E levantan un servidor temporal en el puerto 3127, crean cuentas
de prueba únicas y las eliminan al terminar. No utilizan la base de desarrollo.

La aplicación se desarrolla por fases; consulta `PLAN.md` para su estado.
