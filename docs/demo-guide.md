# Demo guide

Esta guia deja el proyecto listo para presentarlo desde un repo normal, sin GitHub Pages ni despliegue publico.

## 1. Levantar el stack

Desde la raiz del repo:

```bash
docker compose up --build
```

Servicios:

```txt
Frontend: http://localhost:5173
Backend:  http://localhost:4000/health
n8n:      http://localhost:5678
```

Usuario demo:

```txt
Email: demo@apipulse.dev
Password: DemoPassword123!
```

## 2. Preparar n8n

1. Abrir `http://localhost:5678`.
2. Importar `n8n-workflows/api-pulse-alert-discord.json`.
3. Abrir el nodo `Send Discord Alert`.
4. Pegar el Discord Webhook URL real.
5. Guardar y publicar/activar el workflow.

Si aparece `unknown webhook`, reiniciar n8n:

```bash
docker compose restart n8n
```

## 3. Mostrar el flujo sano

1. Abrir `http://localhost:5173`.
2. Iniciar sesion con el usuario demo.
3. Ir a `Endpoints`.
4. Ejecutar check manual sobre `Backend Health`.
5. Confirmar estado `running`, status code `200` y response time.

## 4. Mostrar el flujo de falla

1. Ejecutar check manual sobre `Stable Failure Demo`.
2. Confirmar estado `failed`.
3. Ir a `Logs`.
4. Confirmar status code `500`, response time y error.
5. Ir a n8n > `Executions`.
6. Confirmar ejecucion `Succeeded`.
7. Abrir Discord y mostrar la alerta.

Endpoint estable para falla:

```txt
https://httpbin.org/status/500
```

Expected status:

```txt
200
```

## 5. Cierre de presentacion

Puntos clave para explicar:

- React consume una API Express protegida con JWT.
- Prisma modela `User`, `Endpoint` y `CheckLog`.
- El backend ejecuta checks periodicos y manuales.
- n8n no es clonado; solo recibe eventos por webhook.
- Discord demuestra automatizacion externa real.

## 6. Apagar servicios

```bash
docker compose down
```

