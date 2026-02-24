/**
 * ═══════════════════════════════════════════════════════════════════
 * EJERCICIO 08: Rate Limiting y Backpressure
 * ═══════════════════════════════════════════════════════════════════
 *
 * OBJETIVO:
 * Dominar throttleTime, debounceTime, bufferTime, sample y audit
 * para controlar la frecuencia de emisiones.
 *
 * PROBLEMAS EN ESTE CÓDIGO:
 * - No limita la frecuencia de peticiones (necesita throttleTime)
 * - No agrupa eventos en lotes (necesita bufferTime)
 * - No muestrea datos a intervalos (necesita sample/auditTime)
 */
import { Router, Request, Response } from "express";

const router = Router();

// ─── Métricas de peticiones ───
const requestLog: Array<{ endpoint: string; timestamp: Date }> = [];

// ❌ PROBLEMA 1: No limita la frecuencia de peticiones
// TODO: Usar Subject + throttleTime() para limitar a 1 request/segundo
router.post("/action", (req: Request, res: Response) => {
  const { action } = req.body;

  // ❌ Acepta TODAS las peticiones sin throttle
  requestLog.push({ endpoint: "/action", timestamp: new Date() });

  res.json({
    ok: true,
    data: { action, processed: true },
    requestCount: requestLog.length,
  });
});

// ❌ PROBLEMA 2: No agrupa eventos en lotes
// TODO: Usar Subject + bufferTime(2000) para agrupar eventos cada 2s
const eventBuffer: Array<{ type: string; data: any }> = [];

router.post("/events/batch", (req: Request, res: Response) => {
  const { type, data } = req.body;

  // ❌ Procesa cada evento individualmente en vez de agrupar
  eventBuffer.push({ type, data });

  res.status(201).json({
    ok: true,
    buffered: eventBuffer.length,
    note: "Cada evento se procesa individualmente — debería agruparse",
  });
});

router.get("/events/batch", (_req: Request, res: Response) => {
  // ❌ Devuelve todo el buffer — debería vaciarse periódicamente con bufferTime
  res.json({ ok: true, data: eventBuffer, total: eventBuffer.length });
});

// ❌ PROBLEMA 3: Métricas sin sampling
// TODO: Usar interval().pipe(sample(timer(5000))) para muestrear cada 5s
router.get("/metrics/sampled", (_req: Request, res: Response) => {
  // ❌ Devuelve métricas en cada petición sin control de frecuencia
  const metrics = {
    cpu: Math.random() * 100,
    memory: Math.random() * 8192,
    requests: requestLog.length,
    timestamp: new Date(),
  };

  res.json({ ok: true, data: metrics });
});

// ❌ PROBLEMA 4: Stream sin control de backpressure
// TODO: Usar interval().pipe(auditTime(1000)) para controlar emisiones
router.get("/firehose", (req: Request, res: Response) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  let count = 0;

  // ❌ Emite cada 100ms — puede saturar al cliente
  // Con auditTime o sample se controlaría la frecuencia
  const id = setInterval(() => {
    if (count >= 50) {
      clearInterval(id);
      res.end();
      return;
    }
    res.write(`data: ${JSON.stringify({ value: Math.random(), count: count++ })}\n\n`);
  }, 100);

  req.on("close", () => clearInterval(id));
});

// ❌ PROBLEMA 5: No tiene rate limiting por IP/usuario
router.get("/limited", (req: Request, res: Response) => {
  // ❌ Sin límite — cualquiera puede hacer infinitas peticiones
  res.json({
    ok: true,
    data: { message: "Respuesta sin rate limit" },
    note: "Debería limitar a N peticiones por ventana de tiempo",
  });
});

export default router;
