# Deploy en Render

Esta guia explica la forma mas directa de publicar API Pulse sin usar VPS.

Render crea una URL publica para cada servicio `onrender.com`. El archivo [render.yaml](../render.yaml) define:

- `api-pulse-frontend`: frontend React/Vite como Static Site.
- `api-pulse-backend`: API Node/Express.
- `api-pulse-n8n`: n8n usando la imagen publica de Docker Hub.
- `api-pulse-db`: PostgreSQL administrado por Render para la app.

## 1. Subir el repo a GitHub

Desde la raiz del proyecto:

```bash
git init
git add .
git commit -m "Initial API Pulse portfolio project"
git branch -M main
git remote add origin TU_URL_DEL_REPO
git push -u origin main
```

## 2. Crear el Blueprint

1. Entrar a Render.
2. Ir a `New` > `Blueprint`.
3. Conectar el repo de GitHub.
4. Seleccionar la rama `main`.
5. Confirmar que Render detecta `render.yaml`.
6. Hacer deploy del Blueprint.

Render va a crear el frontend, backend, n8n y PostgreSQL.

En el plan gratis de Render solo puede haber una base de datos free activa. Por eso PostgreSQL queda reservado para API Pulse y n8n usa su almacenamiento interno para esta demo publicada.

## 3. Revisar URLs publicas

Cuando termine el deploy, copia las URLs publicas:

```txt
Frontend: https://api-pulse-frontend.onrender.com
Backend:  https://api-pulse-backend.onrender.com
n8n:      https://api-pulse-n8n.onrender.com
```

Si Render genera URLs con otro nombre o sufijo, actualiza estas variables:

Frontend service:

```txt
VITE_API_URL=https://TU_BACKEND.onrender.com/api
```

Backend service:

```txt
FRONTEND_URL=https://TU_FRONTEND.onrender.com
N8N_WEBHOOK_URL=https://TU_N8N.onrender.com/webhook/api-alert
```

n8n service:

```txt
WEBHOOK_URL=https://TU_N8N.onrender.com
N8N_HOST=TU_N8N.onrender.com
N8N_PROTOCOL=https
```

Despues de cambiar variables, redeploya los servicios afectados.

## 4. Preparar n8n publicado

1. Abrir la URL publica de n8n.
2. Crear la cuenta inicial de n8n.
3. Importar `n8n-workflows/api-pulse-alert-discord.json`.
4. Abrir el nodo `Send Discord Alert`.
5. Pegar tu Discord Webhook URL real.
6. Guardar y publicar/activar el workflow.

El webhook de produccion debe quedar asi:

```txt
https://TU_N8N.onrender.com/webhook/api-alert
```

No uses la URL de test `webhook-test` para la app publicada.

## 5. Probar la app publicada

1. Abrir la URL publica del frontend.
2. Iniciar sesion con:

```txt
Email: demo@apipulse.dev
Password: DemoPassword123!
```

3. Ir a `Endpoints`.
4. Ejecutar check manual en `Backend Health`.
5. Ejecutar check manual en `Stable Failure Demo`.
6. Revisar `Logs`.
7. Revisar `Executions` en n8n.
8. Confirmar la alerta en Discord.

## 6. Actualizar README

Cuando tengas la URL publica real, cambia la seccion `Demo` del README:

```txt
URL publicada: https://TU_FRONTEND.onrender.com
Repositorio: https://github.com/TU_USUARIO/TU_REPO
```

Con eso el repo cumple el requisito de tener URL publicada.

## Notas importantes

- Los servicios gratis de Render pueden dormir tras inactividad; la primera carga puede tardar.
- En el plan gratis de Render, el backend ejecuta `prisma db push --accept-data-loss` y el seed al iniciar porque `preDeployCommand` no esta disponible para free tier. Esto limpia tablas residuales de una configuracion previa de n8n en la base demo.
- Para un proyecto real, usa un plan que soporte comandos de deploy o ejecuta migraciones controladas con `prisma migrate deploy`.
- Si el webhook no dispara, revisa que n8n este publicado y que el backend use `/webhook/api-alert`, no `/webhook-test/api-alert`.
- Si CORS falla, revisa que `FRONTEND_URL` sea exactamente la URL publica del frontend.
