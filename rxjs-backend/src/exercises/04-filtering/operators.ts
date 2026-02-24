/**
 * ═══════════════════════════════════════════════════════════════════
 * EJERCICIO 04: Operadores de Filtrado
 * ═══════════════════════════════════════════════════════════════════
 *
 * OBJETIVO:
 * Dominar filter, debounceTime, distinctUntilChanged, take, skip,
 * first, last, takeUntil.
 *
 * PROBLEMAS EN ESTE CÓDIGO:
 * - No filtra eventos duplicados (necesita distinctUntilChanged)
 * - No hace debounce en búsqueda (necesita debounceTime)
 * - No limita la cantidad de resultados con operadores (take/skip)
 * - No usa takeUntil para cancelar streams
 */
import { Router, Request, Response } from "express";

const router = Router();

// ─── Simulación de log de eventos ───
const eventLog: Array<{ type: string; value: string; timestamp: Date }> = [];

// ❌ PROBLEMA 1: Acepta eventos duplicados consecutivos
// TODO: Usar distinctUntilChanged() para ignorar duplicados consecutivos
router.post("/events", (req: Request, res: Response) => {
  const { type, value } = req.body;

  // ❌ No verifica si el último evento es idéntico
  eventLog.push({ type, value, timestamp: new Date() });

  res.status(201).json({ ok: true, data: eventLog[eventLog.length - 1] });
});

// ❌ PROBLEMA 2: Devuelve todos los eventos sin filtrar
// TODO: Usar filter() + take() para limitar resultados
router.get("/events", (req: Request, res: Response) => {
  const type = req.query.type as string | undefined;
  const limit = parseInt(req.query.limit as string) || 100;

  // ❌ Filtrado manual — debería usar operadores RxJS
  let result = eventLog;
  if (type) {
    result = result.filter((e) => e.type === type);
  }
  result = result.slice(0, limit);

  res.json({ ok: true, data: result, total: eventLog.length });
});

// ❌ PROBLEMA 3: Búsqueda sin debounce
// En un escenario real, múltiples llamadas rápidas sobrecargan el servidor
// TODO: Usar debounceTime() + distinctUntilChanged() + switchMap()
router.get("/search", (req: Request, res: Response) => {
  const query = (req.query.q as string) || "";

  // ❌ Cada llamada se procesa inmediatamente — sin debounce
  const results = eventLog.filter(
    (e) => e.value.toLowerCase().includes(query.toLowerCase())
  );

  res.json({ ok: true, data: results, query });
});

// ❌ PROBLEMA 4: Stream SSE sin límite — no usa take() ni takeUntil()
// TODO: Usar interval().pipe(take(N)) para emitir N eventos y completar
router.get("/events/stream", (req: Request, res: Response) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  const limit = parseInt(req.query.limit as string) || 10;
  let count = 0;

  // ❌ setInterval manual — debería ser interval().pipe(take(limit))
  const id = setInterval(() => {
    if (count >= limit) {
      clearInterval(id);
      res.end();
      return;
    }
    const event = {
      id: count + 1,
      type: ["click", "scroll", "keypress"][Math.floor(Math.random() * 3)],
      value: `event-${count + 1}`,
      timestamp: new Date(),
    };
    res.write(`data: ${JSON.stringify(event)}\n\n`);
    count++;
  }, 500);

  req.on("close", () => clearInterval(id));
});

// ❌ PROBLEMA 5: Paginación manual sin skip/take
// TODO: Usar from(data).pipe(skip(offset), take(limit))
router.get("/events/paginated", (req: Request, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 5;
  const offset = (page - 1) * limit;

  // ❌ Paginación imperativa — debería usar skip() + take()
  const paginated = eventLog.slice(offset, offset + limit);

  res.json({
    ok: true,
    data: paginated,
    meta: { page, limit, total: eventLog.length },
  });
});

export default router;
