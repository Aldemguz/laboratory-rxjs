/**
 * ═══════════════════════════════════════════════════════════════════
 * EJERCICIO 03: Operadores de Transformación
 * ═══════════════════════════════════════════════════════════════════
 *
 * OBJETIVO:
 * Dominar map, switchMap, mergeMap, concatMap y exhaustMap.
 * Entender cuándo usar cada uno según el caso de uso.
 *
 * PROBLEMAS EN ESTE CÓDIGO:
 * - Usa await secuencial en vez de mergeMap/concatMap para operaciones paralelas
 * - No cancela peticiones anteriores (necesita switchMap)
 * - Transformaciones manuales en vez de pipe(map())
 */
import { Router, Request, Response } from "express";
import { from, lastValueFrom, map, mergeMap, toArray } from "rxjs";

const router = Router();

// ─── Datos simulados ───
const users = [
  { id: 1, nombre: "Linda", email: "linda@test.com" },
  { id: 2, nombre: "Jorge", email: "jorge@test.com" },
  { id: 3, nombre: "Aldemaro", email: "aldemaro@test.com" },
];

const posts: Record<number, Array<{ id: number; title: string; userId: number }>> = {
  1: [{ id: 101, title: "Post de Linda", userId: 1 }],
  2: [{ id: 201, title: "Post de Jorge", userId: 2 }, { id: 202, title: "Otro post", userId: 2 }],
  3: [{ id: 301, title: "Post de Aldemaro", userId: 3 }],
};

// Simula una API lenta
const fetchUserById = (id: number): Promise<typeof users[0] | undefined> =>
  new Promise((resolve) => setTimeout(() => resolve(users.find((u) => u.id === id)), 200));

const fetchPostsByUser = (userId: number): Promise<typeof posts[1]> =>
  new Promise((resolve) => setTimeout(() => resolve(posts[userId] || []), 300));

// ❌ PROBLEMA 1: Fetch secuencial — debería usar mergeMap para paralelizar
// TODO: Usar from(users).pipe(mergeMap(user => fetchPosts(user.id)))
router.get("/users-with-posts", async (_req: Request, res: Response) => {
  const results = [];

  // ❌ Secuencial: espera cada usuario antes de buscar el siguiente
  for (const user of users) {
    const userPosts = await fetchPostsByUser(user.id);
    results.push({ ...user, posts: userPosts });
  }

  res.json({ ok: true, data: results });
});

// ❌ PROBLEMA 2: No cancela búsquedas anteriores
// TODO: Usar switchMap para cancelar la búsqueda previa cuando llega una nueva
router.get("/search", (req: Request, res: Response) => {
  const query = (req.query.q as string) || "";

  // ❌ Búsqueda directa sin cancelar posibles búsquedas en curso
  // En un escenario real con switchMap, la búsqueda anterior se cancelaría
  const results = users.filter((u) =>
    u.nombre.toLowerCase().includes(query.toLowerCase())
  );

  res.json({ ok: true, data: results, query });
});

// ❌ PROBLEMA 3: Procesamiento sin pipe — transformación manual
// TODO: Usar of(data).pipe(map(), filter(), map()) para pipeline reactivo
router.get("/transform-pipeline", (_req: Request, res: Response) => {
  const rawData = [
    { name: "Laptop", price: 999, category: "tech" },
    { name: "Mouse", price: 25, category: "tech" },
    { name: "Silla", price: 300, category: "muebles" },
    { name: "Monitor", price: 450, category: "tech" },
  ];

  // ❌ Transformación imperativa — no usa pipe()
  const filtered = rawData.filter((item) => item.category === "tech");
  const transformed = filtered.map((item) => ({
    ...item,
    price: item.price * 1.16, // IVA
    priceFormatted: `$${(item.price * 1.16).toFixed(2)}`,
  }));
  const sorted = transformed.sort((a, b) => b.price - a.price);

  res.json({ ok: true, data: sorted });
});

// ❌ PROBLEMA 4: Tareas en cola sin concatMap — no garantiza orden
// TODO: Usar concatMap para procesar tareas una a una en orden
router.post("/process-queue", async (req: Request, res: Response) => {
  const tasks: string[] = req.body.tasks || ["task1", "task2", "task3"];
  const results: string[] = [];

  // ❌ Promise.all no garantiza orden de procesamiento
  await Promise.all(
    tasks.map(async (task) => {
      await new Promise((resolve) => setTimeout(resolve, Math.random() * 500));
      results.push(`${task}: completada`);
    })
  );

  res.json({ ok: true, data: results, note: "El orden puede variar" });
});

export default router;
