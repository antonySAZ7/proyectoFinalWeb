import { mkdir, writeFile } from "node:fs/promises";
import { spawn } from "node:child_process";
import { setTimeout as wait } from "node:timers/promises";

const chromePath = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const appUrl = "http://127.0.0.1:5173";
const apiUrl = "http://127.0.0.1:4000/api";
const outputDir = "docs/screenshots";

async function login() {
  const response = await fetch(`${apiUrl}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "demo@apipulse.dev",
      password: "DemoPassword123!"
    })
  });

  if (!response.ok) {
    throw new Error(`Login failed with ${response.status}`);
  }

  return response.json();
}

async function openCdp() {
  const chrome = spawn(chromePath, [
    "--headless=new",
    "--disable-gpu",
    "--hide-scrollbars",
    "--remote-debugging-port=9222",
    "--user-data-dir=C:/tmp/api-pulse-chrome-profile",
    "--window-size=1440,1000",
    "about:blank"
  ]);

  chrome.stderr.on("data", () => {});

  let page;
  for (let index = 0; index < 40; index += 1) {
    try {
      const response = await fetch("http://127.0.0.1:9222/json");
      const targets = await response.json();
      page = targets.find((target) => target.type === "page");
      if (page?.webSocketDebuggerUrl) break;
    } catch {
      // Chrome is still starting.
    }
    await wait(250);
  }

  if (!page?.webSocketDebuggerUrl) {
    chrome.kill();
    throw new Error("Could not connect to Chrome DevTools");
  }

  const socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener("open", resolve, { once: true });
    socket.addEventListener("error", reject, { once: true });
  });

  let id = 0;
  const pending = new Map();

  socket.addEventListener("message", (event) => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      const { resolve, reject } = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) reject(new Error(message.error.message));
      else resolve(message.result);
    }
  });

  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      id += 1;
      pending.set(id, { resolve, reject });
      socket.send(JSON.stringify({ id, method, params }));
    });

  return { chrome, socket, send };
}

async function capture(send, url, outputPath, token) {
  await send("Page.enable");
  await send("Runtime.enable");
  await send("Emulation.setDeviceMetricsOverride", {
    width: 1440,
    height: 1000,
    deviceScaleFactor: 1,
    mobile: false
  });

  await send("Page.navigate", { url: `${appUrl}/login` });
  await wait(900);

  if (token) {
    await send("Runtime.evaluate", {
      expression: `localStorage.setItem("api-pulse-token", ${JSON.stringify(token)})`
    });
  } else {
    await send("Runtime.evaluate", {
      expression: 'localStorage.removeItem("api-pulse-token")'
    });
  }

  await send("Page.navigate", { url });
  await wait(2200);

  const screenshot = await send("Page.captureScreenshot", {
    format: "png",
    captureBeyondViewport: true,
    fromSurface: true
  });

  await writeFile(outputPath, Buffer.from(screenshot.data, "base64"));
}

const auth = await login();
await mkdir(outputDir, { recursive: true });

const { chrome, socket, send } = await openCdp();

try {
  await capture(send, `${appUrl}/login`, `${outputDir}/login.png`, null);
  await capture(send, `${appUrl}/dashboard`, `${outputDir}/dashboard.png`, auth.token);
  await capture(send, `${appUrl}/endpoints`, `${outputDir}/endpoints.png`, auth.token);
  await capture(send, `${appUrl}/logs`, `${outputDir}/logs.png`, auth.token);
  console.log("Screenshots captured in docs/screenshots");
} finally {
  socket.close();
  chrome.kill();
}
