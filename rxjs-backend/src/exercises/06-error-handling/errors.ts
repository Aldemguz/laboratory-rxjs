/**
 * ═══════════════════════════════════════════════════════════════════
 * EJERCICIO 06: Manejo de Errores en RxJS
 * ═══════════════════════════════════════════════════════════════════
 *
 * OBJETIVO:
 * Dominar catchError, retry, retryWhen (ahora retry con config),
 * finalize, y el patrón de fallback.
 *
 * PROBLEMAS EN ESTE CÓDIGO:
 * - try/catch genérico sin recovery
 * - No reintenta operaciones fallidas
 * - No tiene fallback cuando el servicio principal falla
 * - No limpia recursos (necesita finalize)
 */
import { Router, Request, Response } from "express";

const router = Router();

// Simula una API que falla aleatoriamente
let callCount = 0;
const unreliableApi = (): Promise<{ data: string; attempt: number }> => {
  callCount++;
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      // Falla 60% de las veces
      if (Math.random() < 0.6) {
        reject(new Error(`API falló en intento #${callCount}`));
      } else {
        resolve({ data: "Datos del servidor", attempt: callCount });
      }
    }, 200);
  });
};

// ❌ PROBLEMA 1: No reintenta cuando falla
// TODO: Usar retry(3) o retry({ count: 3, delay: 1000 }) para reintentar
router.get("/unreliable", async (_req: Request, res: Response) => {
  try {
    // ❌ Si falla, simplemente devuelve error — no reintenta
    const result = await unreliableApi();
    res.json({ ok: true, data: result });
  } catch (error: any) {
    res.status(500).json({ ok: false, error: error.message });
  }
});

// ❌ PROBLEMA 2: No tiene fallback
// TODO: Usar catchError(() => of(fallbackData)) para devolver datos alternativos
router.get("/with-fallback", async (_req: Request, res: Response) => {
  try {
    const result = await unreliableApi();
    res.json({ ok: true, data: result, source: "primary" });
  } catch (error: any) {
    // ❌ Devuelve error en vez de datos de fallback
    res.status(500).json({ ok: false, error: error.message });
  }
});

// ❌ PROBLEMA 3: No limpia recursos después de la operación
// TODO: Usar finalize(() => cleanup()) para garantizar limpieza
router.get("/with-cleanup", async (_req: Request, res: Response) => {
  let resourceAcquired = false;

  try {
    // Simula adquirir un recurso
    resourceAcquired = true;
    console.log("[RESOURCE] Adquirido");

    const result = await unreliableApi();
    res.json({ ok: true, data: result, cleaned: false });
  } catch (error: any) {
    res.status(500).json({ ok: false, error: error.message, cleaned: false });
  }
  // ❌ La limpieza no está garantizada en todos los paths
  // Con finalize() se ejecutaría SIEMPRE
  if (resourceAcquired) {
    console.log("[RESOURCE] Liberado (manual)");
  }
});

// ❌ PROBLEMA 4: Múltiples llamadas sin manejo de errores parciales
// TODO: Usar forkJoin con catchError individual para que un fallo no cancele todo
router.get("/multiple", async (_req: Request, res: Response) => {
  try {
    // ❌ Si UNA falla, TODAS fallan — no hay recovery parcial
    const [result1, result2, result3] = await Promise.all([
      unreliableApi(),
      unreliableApi(),
      unreliableApi(),
    ]);
    res.json({ ok: true, data: [result1, result2, result3] });
  } catch (error: any) {
    res.status(500).json({
      ok: false,
      error: error.message,
      note: "Todo falló porque una petición falló",
    });
  }
});

export default router;
