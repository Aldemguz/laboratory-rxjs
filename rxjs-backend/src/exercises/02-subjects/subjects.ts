/**
 * ═══════════════════════════════════════════════════════════════════
 * EJERCICIO 02: Subjects — Event Bus y Notificaciones
 * ═══════════════════════════════════════════════════════════════════
 *
 * OBJETIVO:
 * Entender los 4 tipos de Subject y cuándo usar cada uno:
 * - Subject: multicast básico
 * - BehaviorSubject: siempre tiene un valor actual
 * - ReplaySubject: repite los últimos N valores
 * - AsyncSubject: solo emite el último valor al completarse
 *
 * PROBLEMAS EN ESTE CÓDIGO:
 * - Usa arrays simples en vez de Subjects para notificaciones
 * - No hay forma de que múltiples clientes reciban eventos en tiempo real
 * - No hay "último valor conocido" (necesita BehaviorSubject)
 * - No hay historial de eventos (necesita ReplaySubject)
 */
import { Router, Request, Response } from "express";

const router = Router();

// ❌ PROBLEMA: Usa un array simple — no es reactivo
// TODO: Reemplazar con Subject para multicast
const notifications: Array<{ id: number; message: string; timestamp: Date }> = [];
let nextId = 1;

// ❌ PROBLEMA: No hay forma de notificar a clientes conectados en tiempo real
// TODO: Usar Subject.next() para emitir a todos los suscriptores
router.post("/notifications", (req: Request, res: Response) => {
  const { message } = req.body;
  const notification = { id: nextId++, message, timestamp: new Date() };

  // ❌ Solo guarda en array — los clientes SSE no se enteran
  notifications.push(notification);

  res.status(201).json({ ok: true, data: notification });
});

// ❌ PROBLEMA: Devuelve snapshot estático, no un stream en tiempo real
// TODO: Suscribirse al Subject y enviar eventos SSE
router.get("/notifications/stream", (req: Request, res: Response) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  // ❌ Solo envía las notificaciones actuales y cierra
  // Debería mantener la conexión abierta y enviar nuevas en tiempo real
  notifications.forEach((n) => {
    res.write(`data: ${JSON.stringify(n)}\n\n`);
  });
  res.end(); // ❌ Cierra la conexión — no es un verdadero stream
});

// ❌ PROBLEMA: No tiene "último estado conocido"
// TODO: Usar BehaviorSubject para mantener el estado actual del sistema
router.get("/status", (_req: Request, res: Response) => {
  // ❌ Estado hardcodeado — debería ser reactivo
  const status = {
    server: "online",
    connections: 0,
    lastEvent: null as string | null,
  };

  res.json({ ok: true, data: status });
});

// ❌ PROBLEMA: No hay historial — solo devuelve todo el array
// TODO: Usar ReplaySubject(N) para mantener los últimos N eventos
router.get("/notifications/history", (req: Request, res: Response) => {
  const limit = parseInt(req.query.limit as string) || 5;

  // ❌ Corta el array manualmente — un ReplaySubject haría esto automáticamente
  const recent = notifications.slice(-limit);

  res.json({ ok: true, data: recent, total: notifications.length });
});

// ❌ PROBLEMA: Lista estática de notificaciones
router.get("/notifications", (_req: Request, res: Response) => {
  res.json({ ok: true, data: notifications });
});

export default router;
