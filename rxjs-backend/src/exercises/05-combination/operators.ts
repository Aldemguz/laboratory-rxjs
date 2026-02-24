/**
 * ═══════════════════════════════════════════════════════════════════
 * EJERCICIO 05: Operadores de Combinación
 * ═══════════════════════════════════════════════════════════════════
 *
 * OBJETIVO:
 * Dominar forkJoin, combineLatest, merge, zip y concat.
 * Entender cuándo usar cada uno para combinar múltiples fuentes.
 *
 * PROBLEMAS EN ESTE CÓDIGO:
 * - Usa Promise.all en vez de forkJoin para esperar múltiples fuentes
 * - No combina streams en tiempo real (necesita combineLatest/merge)
 * - Procesamiento secuencial en vez de concat para orden garantizado
 */
import { Router, Request, Response } from "express";

const router = Router();

// ─── Simulación de APIs externas ───
const fetchUsers = (): Promise<Array<{ id: number; nombre: string }>> =>
  new Promise((resolve) =>
    setTimeout(() => resolve([
      { id: 1, nombre: "Linda" },
      { id: 2, nombre: "Jorge" },
    ]), 200)
  );

const fetchProducts = (): Promise<Array<{ id: number; nombre: string; precio: number }>> =>
  new Promise((resolve) =>
    setTimeout(() => resolve([
      { id: 1, nombre: "Laptop", precio: 999 },
      { id: 2, nombre: "Mouse", precio: 25 },
    ]), 300)
  );

const fetchStats = (): Promise<{ totalUsers: number; totalProducts: number }> =>
  new Promise((resolve) =>
    setTimeout(() => resolve({ totalUsers: 150, totalProducts: 45 }), 150)
  );

// ❌ PROBLEMA 1: Promise.all en vez de forkJoin
// TODO: Usar forkJoin({ users$, products$, stats$ }) para combinar
router.get("/dashboard", async (_req: Request, res: Response) => {
  try {
    // ❌ Promise.all funciona, pero no es cancelable ni componible con RxJS
    const [users, products, stats] = await Promise.all([
      fetchUsers(),
      fetchProducts(),
      fetchStats(),
    ]);

    res.json({
      ok: true,
      data: { users, products, stats },
    });
  } catch (error) {
    res.status(500).json({ ok: false, error: "Error al cargar dashboard" });
  }
});

// ❌ PROBLEMA 2: No combina múltiples streams de eventos
// TODO: Usar merge() para combinar streams de diferentes fuentes
router.get("/all-events", (req: Request, res: Response) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  // ❌ Solo una fuente de eventos — debería combinar varias con merge()
  let count = 0;
  const id = setInterval(() => {
    if (count >= 10) {
      clearInterval(id);
      res.end();
      return;
    }
    res.write(`data: ${JSON.stringify({ source: "only-one", count: count++ })}\n\n`);
  }, 500);

  req.on("close", () => clearInterval(id));
});

// ❌ PROBLEMA 3: Peticiones secuenciales en vez de zip
// TODO: Usar zip() para emparejar resultados 1:1 de dos fuentes
router.get("/paired-data", async (_req: Request, res: Response) => {
  // ❌ Fetch secuencial y combinación manual
  const users = await fetchUsers();
  const products = await fetchProducts();

  // ❌ Emparejamiento manual — zip() lo haría automáticamente
  const paired = users.map((user, i) => ({
    user,
    product: products[i] || null,
  }));

  res.json({ ok: true, data: paired });
});

// ❌ PROBLEMA 4: No usa concat para procesamiento secuencial garantizado
// TODO: Usar concat(phase1$, phase2$, phase3$) para orden estricto
router.get("/sequential-process", async (_req: Request, res: Response) => {
  const results: string[] = [];

  // ❌ El orden depende de los tiempos — no está garantizado
  await Promise.all([
    new Promise<void>((resolve) => setTimeout(() => { results.push("Fase 1: Validación"); resolve(); }, 300)),
    new Promise<void>((resolve) => setTimeout(() => { results.push("Fase 2: Procesamiento"); resolve(); }, 100)),
    new Promise<void>((resolve) => setTimeout(() => { results.push("Fase 3: Notificación"); resolve(); }, 200)),
  ]);

  res.json({ ok: true, data: results, note: "El orden puede no ser 1→2→3" });
});

export default router;
