/**
 * ═══════════════════════════════════════════════════════════════════
 * EJERCICIO 09: Reactive Store con BehaviorSubject
 * ═══════════════════════════════════════════════════════════════════
 *
 * OBJETIVO:
 * Implementar un store reactivo usando BehaviorSubject que notifique
 * cambios automáticamente a todos los suscriptores (SSE).
 *
 * PROBLEMAS EN ESTE CÓDIGO:
 * - Usa un objeto plano en vez de BehaviorSubject
 * - Los cambios no se propagan automáticamente
 * - No hay forma de suscribirse a cambios en tiempo real
 * - No usa scan() para acumular estado
 */
import { Router, Request, Response } from "express";

const router = Router();

// ─── Store con objeto plano — NO reactivo ───
interface User {
  id: number;
  nombre: string;
  email: string;
  activo: boolean;
}

// ❌ PROBLEMA: Objeto plano — no notifica cambios
// TODO: Reemplazar con BehaviorSubject<User[]> para reactividad
let users: User[] = [
  { id: 1, nombre: "Linda Montoya", email: "lmontoya@test.com", activo: true },
  { id: 2, nombre: "Jorge López", email: "jlopez@test.com", activo: true },
];
let nextId = 3;

// ❌ PROBLEMA: CRUD sin notificación a suscriptores
// TODO: Usar store$.next([...]) para notificar cambios

router.get("/users", (_req: Request, res: Response) => {
  // ❌ Snapshot estático — no es reactivo
  res.json({ ok: true, data: users });
});

router.post("/users", (req: Request, res: Response) => {
  const { nombre, email } = req.body;
  const newUser: User = { id: nextId++, nombre, email, activo: true };

  // ❌ Muta el array directamente — no notifica a nadie
  users.push(newUser);

  res.status(201).json({ ok: true, data: newUser });
});

router.put("/users/:id", (req: Request, res: Response): void => {
  const id = parseInt(req.params.id);
  const index = users.findIndex((u) => u.id === id);

  if (index === -1) {
    res.status(404).json({ ok: false, error: "No encontrado" });
    return;
  }

  // ❌ Mutación directa sin notificación
  users[index] = { ...users[index], ...req.body };

  res.json({ ok: true, data: users[index] });
});

router.delete("/users/:id", (req: Request, res: Response): void => {
  const id = parseInt(req.params.id);
  const index = users.findIndex((u) => u.id === id);

  if (index === -1) {
    res.status(404).json({ ok: false, error: "No encontrado" });
    return;
  }

  // ❌ Mutación directa sin notificación
  const deleted = users.splice(index, 1)[0];

  res.json({ ok: true, data: deleted });
});

// ❌ PROBLEMA: No hay stream de cambios
// TODO: Suscribirse al BehaviorSubject y enviar cambios por SSE
router.get("/users/stream", (req: Request, res: Response) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  // ❌ Polling manual — debería ser suscripción al BehaviorSubject
  const id = setInterval(() => {
    res.write(`data: ${JSON.stringify({ users, timestamp: new Date() })}\n\n`);
  }, 3000);

  req.on("close", () => clearInterval(id));
});

export default router;
