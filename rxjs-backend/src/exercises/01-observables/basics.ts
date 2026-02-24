/**
 * ═══════════════════════════════════════════════════════════════════
 * EJERCICIO 01: Fundamentos de Observables
 * ═══════════════════════════════════════════════════════════════════
 *
 * OBJETIVO:
 * Entender cómo crear Observables, suscribirse y manejar el ciclo
 * de vida (next, error, complete). Convertir callbacks y promesas
 * a Observables.
 *
 * PROBLEMAS EN ESTE CÓDIGO:
 * - Se usan Promesas directamente en vez de Observables
 * - No hay manejo de unsubscribe (memory leaks)
 * - No se usa pipe() ni operadores
 * - Los streams no se completan correctamente
 */
import { Router, Request, Response } from "express";

const router = Router();

// ─── Datos simulados ───
const users = [
  { id: 1, nombre: "Linda Montoya", email: "lmontoya@test.com" },
  { id: 2, nombre: "Jorge López", email: "jlopez@test.com" },
  { id: 3, nombre: "Aldemaro Guzmán", email: "aguzman@test.com" },
];

// ❌ PROBLEMA 1: Usa Promise directamente en vez de Observable
// TODO: Convertir a Observable usando `from()` o `of()`
router.get("/users", async (_req: Request, res: Response) => {
  try {
    // ❌ Esto es una promesa, no un Observable
    const data = await new Promise((resolve) => {
      setTimeout(() => resolve(users), 100);
    });
    res.json({ ok: true, data });
  } catch (error) {
    res.status(500).json({ ok: false, error: "Error interno" });
  }
});

// ❌ PROBLEMA 2: Callback hell sin Observable
// TODO: Usar `new Observable()` o `bindCallback()`
router.get("/users/:id", (req: Request, res: Response) => {
  const id = parseInt(req.params.id);

  // ❌ Simulando callback style — debería ser un Observable
  setTimeout(() => {
    const user = users.find((u) => u.id === id);
    if (user) {
      res.json({ ok: true, data: user });
    } else {
      res.status(404).json({ ok: false, error: "No encontrado" });
    }
  }, 100);
});

// ❌ PROBLEMA 3: Stream sin Observable — usa setInterval sin cleanup
// TODO: Usar `interval()` + `pipe()` + operadores para crear un stream SSE
router.get("/countdown", (req: Request, res: Response) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  let count = 10;

  // ❌ No hay forma de cancelar esto limpiamente
  // ❌ No usa Observables — no se puede componer con operadores
  const intervalId = setInterval(() => {
    if (count >= 0) {
      res.write(`data: ${JSON.stringify({ count })}\n\n`);
      count--;
    } else {
      res.write(`data: ${JSON.stringify({ count: 0, done: true })}\n\n`);
      clearInterval(intervalId);
      res.end();
    }
  }, 1000);

  // ❌ Si el cliente se desconecta, el interval sigue corriendo
  req.on("close", () => {
    clearInterval(intervalId);
  });
});

// ❌ PROBLEMA 4: No aprovecha la composición de Observables
// TODO: Usar `of()` + `pipe(delay(), map())` para transformar datos
router.get("/transform", (_req: Request, res: Response) => {
  // ❌ Transformación manual sin pipe
  const rawData = [10, 20, 30, 40, 50];
  const result = rawData
    .filter((n) => n > 15)
    .map((n) => n * 2)
    .map((n) => ({ value: n, label: `Item ${n}` }));

  res.json({ ok: true, data: result });
});

export default router;
