# Repo checklist

Checklist antes de subir el repo a GitHub.

## Archivos principales

- [x] `README.md` con descripcion, stack, arquitectura y capturas.
- [x] `docker-compose.yml` para levantar todo el stack.
- [x] `backend/.env.example`.
- [x] `frontend/.env.example`.
- [x] `backend/prisma/schema.prisma`.
- [x] `backend/prisma/seed.js`.
- [x] `n8n-workflows/api-pulse-alert-discord.json`.
- [x] `docs/screenshots/`.
- [x] `docs/demo-guide.md`.
- [x] `docs/render-deploy.md`.
- [x] `render.yaml`.

## Verificacion local

```bash
docker compose up --build
```

Revisar:

- [ ] Frontend abre en `http://localhost:5173`.
- [ ] Login demo funciona.
- [ ] `Backend Health` queda `running`.
- [ ] `Stable Failure Demo` queda `failed`.
- [ ] Logs muestran checks.
- [ ] n8n ejecuta el workflow.
- [ ] Discord recibe alerta.

## Verificacion en Render

- [ ] Repo subido a GitHub.
- [ ] Blueprint creado desde `render.yaml`.
- [ ] Frontend publico abre correctamente.
- [ ] Backend publico responde en `/health`.
- [ ] n8n publico abre correctamente.
- [ ] Variables de entorno revisadas si Render cambio las URLs.
- [ ] Workflow de n8n importado y publicado.
- [ ] Discord Webhook URL pegada en el nodo `Send Discord Alert`.
- [ ] `Stable Failure Demo` dispara alerta en Discord.
- [ ] README actualizado con la URL publicada real.

## Antes de hacer commit

No subir:

- `.env`
- `node_modules/`
- `dist/`
- datos locales de Postgres
- datos locales de n8n

Ya estan cubiertos por `.gitignore`.

## Comandos utiles

```bash
docker compose ps
docker compose logs -f backend
docker compose logs -f n8n
docker compose restart n8n
docker compose down
```

## Nota de seguridad

El `JWT_SECRET` incluido en `docker-compose.yml` es aceptable para demo local. Para un servidor real debe moverse a variables de entorno privadas.
