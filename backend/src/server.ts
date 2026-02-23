/**
 * ═══════════════════════════════════════════════════════════════════
 * SERVIDOR EXPRESS + TYPESCRIPT
 * ═══════════════════════════════════════════════════════════════════
 *
 * API REST completa (CRUD) que sirve como backend para practicar
 * RxJS en Angular. Incluye endpoints para:
 * - CRUD de usuarios y productos
 * - Búsqueda con delay (debounce en frontend)
 * - Polling (número aleatorio)
 * - Server-Sent Events (streaming)
 * - Endpoint con fallas (retry/catchError)
 * - Validación de formularios
 *
 * Ejecutar: npm run dev
 */
import express, { Request, Response, NextFunction } from "express";
import cors from "cors";

// ═══ Interfaces para los modelos de datos ═══
interface Usuario {
  id: number;
  nombre: string;
  email: string;
  ciudad: string;
}

interface Producto {
  id: number;
  nombre: string;
  precio: number;
  categoria: string;
  stock: number;
}

interface Tarea {
  id: number;
  titulo: string;
  completada: boolean;
  prioridad: "alta" | "media" | "baja";
}

// ═══ Datos simulados con tipado ═══
let usuarios: Usuario[] = [
  { id: 1, nombre: "Linda Montoya", email: "lmontoya@test.com", ciudad: "Santander" },
  { id: 2, nombre: "Jorge López", email: "jlopez@test.com", ciudad: "Santander" },
  { id: 3, nombre: "Aldemaro Guzmán", email: "aguzman@test.com", ciudad: "Guanare" },
  { id: 4, nombre: "Pedro Ramírez", email: "pramirez@test.com", ciudad: "Santiago" },
  { id: 5, nombre: "Laura Díaz", email: "ldiaz@test.com", ciudad: "Buenos Aires" },
  { id: 6, nombre: "Andrés Martínez", email: "amartinez@test.com", ciudad: "México DF" },
  { id: 7, nombre: "Sofía Hernández", email: "shernandez@test.com", ciudad: "Bogotá" },
  { id: 8, nombre: "Juan Pérez", email: "jperez@test.com", ciudad: "Madrid" },
];

let productos: Producto[] = [
  { id: 1, nombre: "Laptop Pro", precio: 1299.99, categoria: "electrónica", stock: 15 },
  { id: 2, nombre: "Mouse Inalámbrico", precio: 29.99, categoria: "electrónica", stock: 120 },
  { id: 3, nombre: "Teclado Mecánico", precio: 89.99, categoria: "electrónica", stock: 45 },
  { id: 4, nombre: "Monitor 4K", precio: 449.99, categoria: "electrónica", stock: 22 },
  { id: 5, nombre: "Silla Ergonómica", precio: 299.99, categoria: "muebles", stock: 8 },
  { id: 6, nombre: "Escritorio Standing", precio: 399.99, categoria: "muebles", stock: 5 },
];

let tareas: Tarea[] = [
  { id: 1, titulo: "Aprender Observables", completada: true, prioridad: "alta" },
  { id: 2, titulo: "Practicar operadores", completada: false, prioridad: "alta" },
  { id: 3, titulo: "Implementar búsqueda reactiva", completada: false, prioridad: "media" },
  { id: 4, titulo: "Configurar SSE", completada: false, prioridad: "baja" },
];

let nextUserId = 9;
let nextProductId = 7;
let nextTareaId = 5;

const app = express();
const PORT = 3000;

// ═══ Middleware ═══
app.use(cors());
app.use(express.json());

const loggerMiddleware = (req: Request, _res: Response, next: NextFunction): void => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
};
app.use(loggerMiddleware);

// ═══════════════════════════════════════════════════════════════════
// USUARIOS - CRUD completo
// ═══════════════════════════════════════════════════════════════════

// GET /api/users - Lista todos los usuarios
app.get("/api/users", (_req: Request, res: Response): void => {
  res.json(usuarios);
});

// GET /api/users/search?q=term - Búsqueda (para debounce en frontend)
app.get("/api/users/search", (req: Request, res: Response): void => {
  const query = (req.query.q as string || "").toLowerCase();
  const resultados = usuarios.filter(
    (u) =>
      u.nombre.toLowerCase().includes(query) ||
      u.email.toLowerCase().includes(query) ||
      u.ciudad.toLowerCase().includes(query)
  );
  setTimeout(() => res.json(resultados), 300);
});

// GET /api/users/:id - Usuario por ID
app.get("/api/users/:id", (req: Request, res: Response): void => {
  const id = parseInt(req.params.id, 10);
  const usuario = usuarios.find((u) => u.id === id);
  if (!usuario) {
    res.status(404).json({ error: "Usuario no encontrado" });
    return;
  }
  res.json(usuario);
});

// POST /api/users - Crear usuario
app.post("/api/users", (req: Request, res: Response): void => {
  const { nombre, email, ciudad } = req.body;
  if (!nombre || !email || !ciudad) {
    res.status(400).json({ error: "nombre, email y ciudad son requeridos" });
    return;
  }
  const nuevo: Usuario = { id: nextUserId++, nombre, email, ciudad };
  usuarios.push(nuevo);
  setTimeout(() => res.status(201).json(nuevo), 200);
});

// PUT /api/users/:id - Actualizar usuario
app.put("/api/users/:id", (req: Request, res: Response): void => {
  const id = parseInt(req.params.id, 10);
  const index = usuarios.findIndex((u) => u.id === id);
  if (index === -1) {
    res.status(404).json({ error: "Usuario no encontrado" });
    return;
  }
  const { nombre, email, ciudad } = req.body;
  usuarios[index] = { ...usuarios[index], ...(nombre && { nombre }), ...(email && { email }), ...(ciudad && { ciudad }) };
  setTimeout(() => res.json(usuarios[index]), 200);
});

// DELETE /api/users/:id - Eliminar usuario
app.delete("/api/users/:id", (req: Request, res: Response): void => {
  const id = parseInt(req.params.id, 10);
  const index = usuarios.findIndex((u) => u.id === id);
  if (index === -1) {
    res.status(404).json({ error: "Usuario no encontrado" });
    return;
  }
  const eliminado = usuarios.splice(index, 1)[0];
  res.json({ mensaje: "Usuario eliminado", usuario: eliminado });
});

// ═══════════════════════════════════════════════════════════════════
// PRODUCTOS - CRUD completo
// ═══════════════════════════════════════════════════════════════════

// GET /api/products - Lista productos
app.get("/api/products", (req: Request, res: Response): void => {
  const categoria = req.query.categoria as string;
  let resultado = productos;
  if (categoria) {
    resultado = productos.filter((p) => p.categoria === categoria);
  }
  setTimeout(() => res.json(resultado), 300);
});

// GET /api/products/:id - Producto por ID
app.get("/api/products/:id", (req: Request, res: Response): void => {
  const id = parseInt(req.params.id, 10);
  const producto = productos.find((p) => p.id === id);
  if (!producto) {
    res.status(404).json({ error: "Producto no encontrado" });
    return;
  }
  res.json(producto);
});

// POST /api/products - Crear producto
app.post("/api/products", (req: Request, res: Response): void => {
  const { nombre, precio, categoria, stock } = req.body;
  if (!nombre || precio === undefined || !categoria) {
    res.status(400).json({ error: "nombre, precio y categoria son requeridos" });
    return;
  }
  const nuevo: Producto = { id: nextProductId++, nombre, precio: Number(precio), categoria, stock: stock ?? 0 };
  productos.push(nuevo);
  setTimeout(() => res.status(201).json(nuevo), 200);
});

// PUT /api/products/:id - Actualizar producto
app.put("/api/products/:id", (req: Request, res: Response): void => {
  const id = parseInt(req.params.id, 10);
  const index = productos.findIndex((p) => p.id === id);
  if (index === -1) {
    res.status(404).json({ error: "Producto no encontrado" });
    return;
  }
  productos[index] = { ...productos[index], ...req.body, id };
  setTimeout(() => res.json(productos[index]), 200);
});

// DELETE /api/products/:id - Eliminar producto
app.delete("/api/products/:id", (req: Request, res: Response): void => {
  const id = parseInt(req.params.id, 10);
  const index = productos.findIndex((p) => p.id === id);
  if (index === -1) {
    res.status(404).json({ error: "Producto no encontrado" });
    return;
  }
  const eliminado = productos.splice(index, 1)[0];
  res.json({ mensaje: "Producto eliminado", producto: eliminado });
});

// GET /api/products/categories/list - Categorías únicas
app.get("/api/categories", (_req: Request, res: Response): void => {
  const categorias = [...new Set(productos.map((p) => p.categoria))];
  res.json(categorias);
});

// ═══════════════════════════════════════════════════════════════════
// TAREAS - Para demostrar state management con BehaviorSubject
// ═══════════════════════════════════════════════════════════════════

app.get("/api/tasks", (_req: Request, res: Response): void => {
  res.json(tareas);
});

app.post("/api/tasks", (req: Request, res: Response): void => {
  const { titulo, prioridad } = req.body;
  if (!titulo) {
    res.status(400).json({ error: "titulo es requerido" });
    return;
  }
  const nueva: Tarea = { id: nextTareaId++, titulo, completada: false, prioridad: prioridad || "media" };
  tareas.push(nueva);
  res.status(201).json(nueva);
});

app.put("/api/tasks/:id", (req: Request, res: Response): void => {
  const id = parseInt(req.params.id, 10);
  const index = tareas.findIndex((t) => t.id === id);
  if (index === -1) {
    res.status(404).json({ error: "Tarea no encontrada" });
    return;
  }
  tareas[index] = { ...tareas[index], ...req.body, id };
  res.json(tareas[index]);
});

app.delete("/api/tasks/:id", (req: Request, res: Response): void => {
  const id = parseInt(req.params.id, 10);
  const index = tareas.findIndex((t) => t.id === id);
  if (index === -1) {
    res.status(404).json({ error: "Tarea no encontrada" });
    return;
  }
  tareas.splice(index, 1);
  res.json({ mensaje: "Tarea eliminada" });
});

// ═══════════════════════════════════════════════════════════════════
// ENDPOINTS ESPECIALES PARA DEMOS RxJS
// ═══════════════════════════════════════════════════════════════════

// GET /api/random - Número aleatorio (para polling)
app.get("/api/random", (_req: Request, res: Response): void => {
  res.json({
    valor: Math.floor(Math.random() * 100),
    timestamp: new Date().toISOString(),
  });
});

// GET /api/stream - Server-Sent Events
app.get("/api/stream", (_req: Request, res: Response): void => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  let count = 0;
  const interval = setInterval(() => {
    count++;
    const tipos = ["info", "warning", "success", "error"];
    const data = {
      id: count,
      tipo: tipos[Math.floor(Math.random() * tipos.length)],
      mensaje: `Notificación #${count}`,
      timestamp: new Date().toISOString(),
    };
    res.write(`data: ${JSON.stringify(data)}\n\n`);
    if (count >= 50) {
      clearInterval(interval);
      res.end();
    }
  }, 2000);

  _req.on("close", () => clearInterval(interval));
});

// GET /api/error - Falla 2/3 veces (para retry/catchError)
let errorCount = 0;
app.get("/api/error", (_req: Request, res: Response): void => {
  errorCount++;
  if (errorCount % 3 !== 0) {
    res.status(500).json({ error: `Error simulado (intento ${errorCount})` });
    return;
  }
  res.json({ mensaje: `¡Éxito en el intento ${errorCount}!`, data: "datos recuperados" });
});

// POST /api/validate-email - Validación async de email (para reactive forms)
app.post("/api/validate-email", (req: Request, res: Response): void => {
  const { email } = req.body;
  const existe = usuarios.some((u) => u.email.toLowerCase() === (email || "").toLowerCase());
  setTimeout(() => {
    res.json({ disponible: !existe, email });
  }, 500);
});

// GET /api/slow/:seconds - Endpoint con delay configurable (para demos de cancelación)
app.get("/api/slow/:seconds", (req: Request, res: Response): void => {
  const seconds = Math.min(parseInt(req.params.seconds, 10) || 1, 10);
  setTimeout(() => {
    res.json({ mensaje: `Respuesta después de ${seconds}s`, timestamp: new Date().toISOString() });
  }, seconds * 1000);
});

// ═══ Error handler tipado ═══
app.use((err: Error, _req: Request, res: Response, _next: NextFunction): void => {
  console.error("Error:", err.message);
  res.status(500).json({ error: err.message });
});

// ═══ Iniciar servidor ═══
app.listen(PORT, () => {
  console.log(`\n🚀 Servidor TypeScript corriendo en http://localhost:${PORT}`);
  console.log(`\nEndpoints disponibles:`);
  console.log(`  USUARIOS:`);
  console.log(`    GET    /api/users             → Lista de usuarios`);
  console.log(`    GET    /api/users/:id          → Usuario por ID`);
  console.log(`    GET    /api/users/search?q=    → Búsqueda`);
  console.log(`    POST   /api/users              → Crear usuario`);
  console.log(`    PUT    /api/users/:id          → Actualizar usuario`);
  console.log(`    DELETE /api/users/:id          → Eliminar usuario`);
  console.log(`  PRODUCTOS:`);
  console.log(`    GET    /api/products           → Productos (filtro: ?categoria=)`);
  console.log(`    GET    /api/products/:id       → Producto por ID`);
  console.log(`    POST   /api/products           → Crear producto`);
  console.log(`    PUT    /api/products/:id       → Actualizar producto`);
  console.log(`    DELETE /api/products/:id       → Eliminar producto`);
  console.log(`    GET    /api/categories         → Categorías`);
  console.log(`  TAREAS:`);
  console.log(`    GET    /api/tasks              → Lista de tareas`);
  console.log(`    POST   /api/tasks              → Crear tarea`);
  console.log(`    PUT    /api/tasks/:id          → Actualizar tarea`);
  console.log(`    DELETE /api/tasks/:id          → Eliminar tarea`);
  console.log(`  DEMOS RxJS:`);
  console.log(`    GET    /api/random             → Número aleatorio (polling)`);
  console.log(`    GET    /api/stream             → Server-Sent Events`);
  console.log(`    GET    /api/error              → Falla 2/3 veces (retry)`);
  console.log(`    POST   /api/validate-email     → Validación async de email`);
  console.log(`    GET    /api/slow/:seconds      → Respuesta con delay\n`);
});
