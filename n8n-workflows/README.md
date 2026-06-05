# n8n workflows

## API Pulse - Alertas a Discord

Importa `api-pulse-alert-discord.json` en n8n.

Pasos:

1. Abre n8n en `http://localhost:5678`.
2. Importa el archivo JSON.
3. Abre el nodo `Send Discord Alert`.
4. Reemplaza la URL placeholder por tu Discord Webhook URL.
5. Guarda y activa el workflow.

La URL de produccion del webhook debe quedar:

```txt
http://localhost:5678/webhook/api-alert
```

Desde Docker, el backend le pega a:

```txt
http://n8n:5678/webhook/api-alert
```

Ese valor ya esta configurado en `docker-compose.yml`.

## Por que Discord y no Gmail

Gmail funciona, pero requiere configurar OAuth de Google en n8n. Para una demo rapida y confiable, Discord Webhook es mas directo: solo copias una URL y n8n puede enviar la alerta.

## Por que el workflow usa HTTP Request y no el nodo nativo de Discord

Los templates de Discord de n8n muestran dos caminos:

- Nodo nativo `Discord`, que puede requerir credenciales configuradas dentro de n8n.
- Webhook directo de Discord, que recibe un `POST` JSON.

Para este MVP use `HTTP Request` hacia el Discord Webhook porque es mas facil de importar, no necesita OAuth ni credenciales especiales, y permite enviar un mensaje con `embeds` para que la alerta se vea mas profesional.

Si quieres usar el nodo nativo de Discord despues, puedes reemplazar `Send Discord Alert` por un nodo `Discord` con autenticacion `webhook`.

## Troubleshooting: unknown webhook

Si el backend muestra:

```txt
n8n webhook returned 404
```

y n8n muestra:

```txt
Received request for unknown webhook: POST api-alert
```

el workflow puede estar publicado pero n8n no ha recargado los webhooks activos. Reinicia solo n8n:

```bash
docker compose restart n8n
```

Luego prueba de nuevo con un endpoint fallando y el boton de check manual.
