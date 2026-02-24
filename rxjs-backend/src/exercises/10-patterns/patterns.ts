/**
 * ═══════════════════════════════════════════════════════════════════
 * EJERCICIO 10: Patrones del Mundo Real
 * ═══════════════════════════════════════════════════════════════════
 *
 * OBJETIVO:
 * Implementar patrones comunes con RxJS:
 * - Polling con interval + switchMap
 * - Cache con TTL usando shareReplay
 * - Request deduplication con exhaustMap
 * - Circuit breaker reactivo
 *
 * PROBLEMAS EN ESTE CÓDIGO:
 * - Polling con setInterval sin cancelación limpia
 * - Sin cache — cada petición hace fetch nuevo
 * - Sin deduplicación — peticiones duplicadas se procesan todas
 */
import { Router, Request, Response } from "express";

const router = Router();

// ─── Simula fuente de datos externa ───
let externalCallCount = 0;
const fetchExternalData = (): Promise<{ data: string; callNumber: number }> => {
  externalCallCount++;
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ data: `Datos externos #${externalCallCount}`, callNumber: externalCallCount });
    }, 500);
  });
};

// ❌ PROBLEMA 1: Sin cache — cada petición llama a la API externa
// TODO: Usar shareReplay({ bufferSize: 1, refCount: true }) con TTL
router.get("/cached-data", async (_req: Request, res: Response) => {
  // ❌ Siempre hace fetch — costoso y lento
  const data = await fetchExternalData();

  res.json({
    ok: true,
    data,
    note: `Llamada #${externalCallCount} a la API externa (sin cache)`,
  });
});

// ❌ PROBLEMA 2: Polling con setInterval
// TODO: Usar interval().pipe(switchMap(() => fetch$), takeUntil(stop$))
router.get("/poll/status", (req: Request, res: Response) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  // ❌ setInterval manual — no cancelable, no componible
  const id = setInterval(async () => {
    const status = {
      healthy: Math.random() > 0.2,
      uptime: process.uptime(),
      timestamp: new Date(),
    };
    res.write(`data: ${JSON.stringify(status)}\n\n`);
  }, 3000);

  req.on("close", () => clearInterval(id));
});

// ❌ PROBLEMA 3: Sin deduplicación — procesa peticiones duplicadas
// TODO: Usar exhaustMap para ignorar nuevas peticiones mientras una está en curso
let processingOrder = false;
router.post("/orders", async (req: Request, res: Response) => {
  const { product, quantity } = req.body;

  // ❌ Si el usuario hace doble click, se procesan dos pedidos
  if (processingOrder) {
    // Intento manual de dedup — frágil y no reactivo
    res.status(429).json({ ok: false, error: "Procesando pedido anterior" });
    return;
  }

  processingOrder = true;
  try {
    await new Promise((resolve) => setTimeout(resolve, 2000)); // simula procesamiento
    processingOrder = false;
    res.json({ ok: true, data: { product, quantity, orderId: Date.now() } });
  } catch {
    processingOrder = false;
    res.status(500).json({ ok: false, error: "Error procesando pedido" });
  }
});

// ❌ PROBLEMA 4: Sin circuit breaker
// TODO: Implementar circuit breaker con retry + conteo de fallos
let consecutiveFailures = 0;
const FAILURE_THRESHOLD = 3;

router.get("/external-service", async (_req: Request, res: Response) => {
  // ❌ Circuit breaker manual — debería ser reactivo
  if (consecutiveFailures >= FAILURE_THRESHOLD) {
    res.status(503).json({
      ok: false,
      error: "Circuito abierto — servicio temporalmente inaccesible",
      failures: consecutiveFailures,
    });
    return;
  }

  try {
    // Simula servicio que falla 50% del tiempo
    if (Math.random() < 0.5) throw new Error("Servicio caído");

    consecutiveFailures = 0;
    const data = await fetchExternalData();
    res.json({ ok: true, data, circuitState: "closed" });
  } catch (error: any) {
    consecutiveFailures++;
    res.status(500).json({
      ok: false,
      error: error.message,
      failures: consecutiveFailures,
      threshold: FAILURE_THRESHOLD,
    });
  }
});

// Reset del circuit breaker
router.post("/external-service/reset", (_req: Request, res: Response) => {
  consecutiveFailures = 0;
  res.json({ ok: true, message: "Circuit breaker reseteado" });
});

export default router;
