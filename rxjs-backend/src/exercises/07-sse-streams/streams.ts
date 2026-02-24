/**
 * ═══════════════════════════════════════════════════════════════════
 * EJERCICIO 07: Server-Sent Events (SSE) con RxJS
 * ═══════════════════════════════════════════════════════════════════
 *
 * OBJETIVO:
 * Crear endpoints SSE usando Observables para streaming en tiempo real.
 * Usar interval, map, takeUntil, share para streams eficientes.
 *
 * PROBLEMAS EN ESTE CÓDIGO:
 * - Usa setInterval manual en vez de interval() de RxJS
 * - No comparte el stream entre múltiples clientes (necesita share())
 * - No cancela correctamente con takeUntil()
 * - No transforma datos con pipe()
 */
import { Router, Request, Response } from "express";

const router = Router();

// ❌ PROBLEMA 1: Ticker de precios con setInterval manual
// TODO: Usar interval().pipe(map(), share()) para stream compartido
router.get("/prices", (req: Request, res: Response) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  const symbols = ["BTC", "ETH", "SOL", "ADA"];

  // ❌ setInterval manual — no es componible ni cancelable limpiamente
  const id = setInterval(() => {
    const symbol = symbols[Math.floor(Math.random() * symbols.length)];
    const price = (Math.random() * 50000 + 1000).toFixed(2);
    const change = (Math.random() * 10 - 5).toFixed(2);

    res.write(`data: ${JSON.stringify({ symbol, price, change, timestamp: new Date() })}\n\n`);
  }, 1000);

  req.on("close", () => {
    clearInterval(id);
  });
});

// ❌ PROBLEMA 2: Log streaming sin Observable — no puede componer
// TODO: Usar Subject para emitir logs y suscribirse con SSE
const logs: string[] = [];

router.post("/logs", (req: Request, res: Response) => {
  const { level, message } = req.body;
  const logEntry = `[${new Date().toISOString()}] [${level || "INFO"}] ${message}`;

  // ❌ Solo guarda en array — no notifica a clientes SSE
  logs.push(logEntry);

  res.status(201).json({ ok: true, log: logEntry });
});

router.get("/logs/stream", (req: Request, res: Response) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  // ❌ Polling manual en vez de suscripción reactiva
  let lastIndex = logs.length;
  const id = setInterval(() => {
    while (lastIndex < logs.length) {
      res.write(`data: ${JSON.stringify({ log: logs[lastIndex] })}\n\n`);
      lastIndex++;
    }
  }, 500);

  req.on("close", () => clearInterval(id));
});

// ❌ PROBLEMA 3: Métricas del servidor sin stream compartido
// TODO: Usar interval().pipe(map(...), share()) para que todos los clientes
//       compartan UN solo cálculo
router.get("/metrics", (req: Request, res: Response) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  // ❌ Cada cliente crea su propio interval — desperdicio de recursos
  // Con share(), UN solo Observable alimenta a TODOS los clientes
  const id = setInterval(() => {
    const metrics = {
      cpu: (Math.random() * 100).toFixed(1),
      memory: (Math.random() * 8192).toFixed(0),
      requests: Math.floor(Math.random() * 1000),
      timestamp: new Date(),
    };
    res.write(`data: ${JSON.stringify(metrics)}\n\n`);
  }, 2000);

  req.on("close", () => clearInterval(id));
});

export default router;
