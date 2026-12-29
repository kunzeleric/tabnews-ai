import { spawn } from "node:child_process";
import { once } from "node:events";
import { createRequire } from "node:module";
import { createServer } from "node:net";
import { setTimeout as sleep } from "node:timers/promises";
import { fileURLToPath } from "node:url";

const STARTUP_TIMEOUT_MS = 60_000;
const SHUTDOWN_TIMEOUT_MS = 5_000;

async function getFreePort() {
  const probe = createServer().listen(0, "127.0.0.1");
  await once(probe, "listening");
  const { port } = probe.address();
  probe.close();
  await once(probe, "close");
  return port;
}

function isRunning(server) {
  return server.exitCode === null && server.signalCode === null;
}

async function waitUntilReady(server, baseUrl) {
  // Relógio monotônico: o do sistema pode saltar (ex.: sincronização no WSL).
  const deadline = performance.now() + STARTUP_TIMEOUT_MS;

  while (performance.now() < deadline) {
    if (!isRunning(server)) {
      throw new Error("O servidor do Next.js encerrou antes de ficar pronto.");
    }

    try {
      // Qualquer resposta HTTP serve: o status é verificado nos testes.
      await fetch(baseUrl, { signal: AbortSignal.timeout(5_000) });
      return;
    } catch {
      await sleep(200);
    }
  }

  throw new Error("O servidor do Next.js não ficou pronto a tempo.");
}

async function stopServer(server) {
  if (!isRunning(server)) {
    return;
  }

  const exited = once(server, "exit");
  const forceKill = setTimeout(
    () => server.kill("SIGKILL"),
    SHUTDOWN_TIMEOUT_MS,
  );

  server.kill("SIGTERM");
  await exited;
  clearTimeout(forceKill);
}

// Sobe o build de produção antes dos testes e o desliga ao final,
// inclusive quando algum teste falha.
export default async function setup(project) {
  // O `next start` roda em modo de produção e não lê o .env.development.
  // Variáveis já definidas no ambiente têm prioridade sobre as do arquivo.
  process.loadEnvFile(
    fileURLToPath(new URL("../.env.development", import.meta.url)),
  );

  const port = await getFreePort();
  const baseUrl = `http://127.0.0.1:${port}`;

  // Executa o Next.js direto pelo Node (sem npm/npx) para que o sinal de
  // encerramento chegue ao próprio servidor.
  const nextBin = createRequire(import.meta.url).resolve("next/dist/bin/next");
  const server = spawn(
    process.execPath,
    [nextBin, "start", "--hostname", "127.0.0.1", "--port", String(port)],
    {
      env: { ...process.env, NODE_ENV: "production" },
      stdio: ["ignore", "ignore", "inherit"],
    },
  );

  try {
    await waitUntilReady(server, baseUrl);
  } catch (error) {
    await stopServer(server);
    throw error;
  }

  project.provide("baseUrl", baseUrl);

  return () => stopServer(server);
}
