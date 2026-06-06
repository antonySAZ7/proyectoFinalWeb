# API Pulse

API Pulse es un portafolio personal con una app SaaS full stack para monitorear APIs y servicios. El MVP permite registrar usuarios, crear endpoints, ejecutar checks periodicos, guardar historial en PostgreSQL y enviar alertas a n8n cuando un endpoint falla.

## Demo

- URL local: `http://localhost:5173`
- URL publicada: pendiente de reemplazar cuando termine el deploy en Render.
- Modo de entrega: repositorio + demo local con Docker Compose + deploy publico en Render.
- Guia de demo: [docs/demo-guide.md](docs/demo-guide.md)
- Guia de deploy en Render: [docs/render-deploy.md](docs/render-deploy.md)
- Checklist para subir repo: [docs/repo-checklist.md](docs/repo-checklist.md)

Usuario demo creado por seed:

```txt
Email: demo@apipulse.dev
Password: DemoPassword123!
```

## Capturas

### Login

![Login](docs/screenshots/login.png)

### Dashboard

![Dashboard](docs/screenshots/dashboard.png)

### Endpoints

![Endpoints](docs/screenshots/endpoints.png)

### Logs

![Logs](docs/screenshots/logs.png)

## Audiencia objetivo

Este proyecto esta pensado para aplicar a startups tecnicas o empresas SaaS que buscan un desarrollador full stack junior capaz de construir un producto funcional, conectar frontend con backend, modelar datos y automatizar procesos externos sin inflar el alcance.

## Stack

- Frontend: React + Vite para una UI rapida, modular y facil de desplegar.
- Estilos: TailwindCSS + componentes estilo shadcn/ui para una interfaz SaaS oscura, consistente y profesional.
- Backend: Node.js + Express para una API REST clara y directa.
- Base de datos: PostgreSQL por su solidez relacional para usuarios, endpoints y logs.
- ORM: Prisma para tipar el modelo de datos, acelerar consultas y simplificar cambios de esquema.
- Infraestructura: Docker + Docker Compose para levantar frontend, backend, base de datos y n8n con un solo comando.
- Automatizacion: n8n como motor externo de alertas por Discord.

## Arquitectura

```txt
frontend React/Vite
        |
        | HTTP + JWT
        v
backend Express
        |
        | Prisma
        v
PostgreSQL
        ^
        |
monitor scheduler
        |
        | POST webhook on failure
        v
n8n -> Discord
```

El backend es dueno del monitoreo. n8n no reemplaza la logica del producto; solo recibe eventos de falla y ejecuta la automatizacion externa.

## Funcionalidades MVP

- Registro e inicio de sesion con JWT.
- CRUD de endpoints a monitorear.
- Estados: `running`, `failed`, `paused`.
- Dashboard con resumen, tabla de endpoints y grafica de response time.
- Logs con status code, response time, timestamp y errores.
- Check manual por endpoint.
- Scheduler backend para checks periodicos.
- Webhook a n8n cuando un endpoint falla.
- Workflow importable de n8n para enviar alertas a Discord.

## Modelo de datos

Los modelos principales estan en [backend/prisma/schema.prisma](backend/prisma/schema.prisma):

- `User`: propietario de endpoints.
- `Endpoint`: URL, metodo, estado, intervalo, timeout y configuracion de alerta.
- `CheckLog`: historial de checks con codigo HTTP, latencia, fecha y error.

## Rutas principales

```txt
POST   /api/auth/register
POST   /api/auth/login
GET    /api/auth/me
GET    /api/endpoints
POST   /api/endpoints
PATCH  /api/endpoints/:id
DELETE /api/endpoints/:id
POST   /api/endpoints/:id/check-now
GET    /api/endpoints/:id/checks
GET    /api/dashboard/summary
GET    /api/dashboard/logs
```

## Ejecutar con Docker

```bash
docker compose up --build
```

Servicios:

- Frontend: `http://localhost:5173`
- Backend health check: `http://localhost:4000/health`
- n8n: `http://localhost:5678`
- PostgreSQL: `localhost:5432`

El backend ejecuta `npx prisma db push` y `npm run seed` al iniciar. Esto sincroniza el esquema y crea datos demo idempotentes.

Para detener los servicios:

```bash
docker compose down
```

## Publicar en Render

El repo incluye [render.yaml](render.yaml) para crear el stack publico en Render:

- Frontend como Static Site.
- Backend como Web Service Node.
- PostgreSQL administrado por Render.
- n8n como Web Service usando la imagen oficial de Docker.

Pasos detallados:

```txt
docs/render-deploy.md
```

Cuando Render entregue la URL publica del frontend, reemplazar en este README:

```txt
URL publicada: pendiente de reemplazar cuando termine el deploy en Render.
```

## Datos demo

El seed esta en [backend/prisma/seed.js](backend/prisma/seed.js). Crea:

- Usuario demo: `demo@apipulse.dev`
- Endpoint sano: `http://backend:4000/health`
- Endpoint fallando estable: `https://httpbin.org/status/500`
- Endpoint pausado: `https://httpbin.org/status/200`

Para ejecutar el seed manualmente:

```bash
cd backend
npm run seed
```

## Integracion con n8n

Hay un workflow listo para importar en:

```txt
n8n-workflows/api-pulse-alert-discord.json
```

Ese workflow recibe el webhook de API Pulse, arma un mensaje con severidad y envia una alerta formateada a Discord usando un Discord Webhook URL.

El backend envia alertas a:

```txt
http://n8n:5678/webhook/api-alert
```

Payload esperado:

```json
{
  "endpointName": "API Usuarios",
  "url": "https://api.example.com/health",
  "status": "failed",
  "statusCode": 500,
  "responseTime": 1200,
  "errorMessage": "Request failed",
  "checkedAt": "2026-05-26T10:30:00.000Z"
}
```

Si n8n muestra `unknown webhook`, reinicia solo n8n para recargar workflows activos:

```bash
docker compose restart n8n
```

## Probar la demo

La demo completa esta documentada en [docs/demo-guide.md](docs/demo-guide.md).

Resumen rapido:

1. Abrir `http://localhost:5173`.
2. Iniciar sesion con `demo@apipulse.dev` y `DemoPassword123!`.
3. Ejecutar check manual sobre `Backend Health`.
4. Ejecutar check manual sobre `Stable Failure Demo`.
5. Revisar `Logs`, n8n y Discord.

Endpoint recomendado para demo de falla:

```txt
https://httpbin.org/status/500
```

Expected status:

```txt
200
```

## Seguridad y configuracion

El `JWT_SECRET` de Docker Compose fue reemplazado por un secreto largo para desarrollo local. Para produccion se debe mover a variables de entorno reales y no versionarlo en texto plano.

Tambien se debe considerar:

- HTTPS en produccion.
- Rate limiting en auth.
- Refresh tokens o sesiones rotables.
- Separar secretos por ambiente.

## Desarrollo local sin Docker

Backend:

```bash
cd backend
cp .env.example .env
npm install
npx prisma db push
npm run seed
npm run dev
```

Frontend:

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

## Regenerar capturas

Con el stack corriendo:

```bash
node scripts/capture-screenshots.mjs
```

Las imagenes se guardan en:

```txt
docs/screenshots/
```

## Tecnologia del curso que decidi no usar

Decidi no usar MongoDB para este MVP. Aunque es util para documentos flexibles, este proyecto tiene relaciones claras entre usuarios, endpoints y logs. PostgreSQL permite consultar historial, agrupar estados y mantener integridad referencial de forma mas natural.

## Donde me arriesgue y donde jugue seguro

Me arriesgue al integrar monitoreo real con un scheduler backend, historial persistente y alertas externas hacia n8n. Esa parte demuestra que el proyecto no es solo una maqueta visual.

Jugue seguro al evitar pagos, multi-tenant avanzado y un builder visual de automatizaciones. Tambien use JWT, Express, Prisma y Docker Compose porque son herramientas conocidas y defendibles para un MVP universitario.

## Que mejoraria con una semana mas

- Tests de integracion para auth, endpoints y scheduler.
- Incidentes con acknowledgements y resolucion.
- Deploy completo con base de datos administrada y workflow n8n activo.
- Filtros avanzados para logs.
- Rate limiting y refresh tokens para auth mas robusta.
- Un pipeline CI que ejecute build, lint y pruebas.

## Alcance intencional

API Pulse no intenta clonar n8n, Better Stack o Datadog. El objetivo es mostrar arquitectura limpia, UX profesional y una demo completa: monitoreo, persistencia, autenticacion y automatizacion externa funcionando juntas.
