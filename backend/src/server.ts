/**
 * ═══════════════════════════════════════════════════════════════════
 * SERVIDOR EXPRESS + TYPESCRIPT
 * ═══════════════════════════════════════════════════════════════════
 *
 * API REST que sirve como backend para practicar RxJS en el frontend.
 * Demuestra tipado TypeScript en Express: Request, Response, middleware, etc.
 *
 * Ejecutar: npm run dev
 */
import express, { Request, Response, NextFunction } from "express";
import cors from "cors";

// ═══ CONCEPTO: Interfaces para los modelos de datos ═══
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
}

// ═══ CONCEPTO: Datos simulados con tipado ═══
const usuarios: Usuario[] = [
  { id: 1, nombre: "Linda Montoya", email: "lmontoya@test.com", ciudad: "Santander" },
  { id: 2, nombre: "Jorge López", email: "jlopez@test.com", ciudad: "Santander" },
  { id: 3, nombre: "Aldemaro Guzmán", email: "aguzman@test.com", ciudad: "Guanare" },
  { id: 4, nombre: "Pedro Ramírez", email: "pramirez@test.com", ciudad: "Santiago" },
  { id: 5, nombre: "Laura Díaz", email: "ldiaz@test.com", ciudad: "Buenos Aires" },
  { id: 6, nombre: "Andrés Martínez", email: "amartinez@test.com", ciudad: "México DF" },
  { id: 7, nombre: "Sofía Hernández", email: "shernandez@test.com", ciudad: "Bogotá" },
  { id: 8, nombre: "Juan Pérez", email: "jperez@test.com", ciudad: "Madrid" },
];

const productos: Producto[] = [
  { id: 1, nombre: "Laptop Pro", precio: 1299.99, categoria: "electrónica" },
  { id: 2, nombre: "Mouse Inalámbrico", precio: 29.99, categoria: "electrónica" },
  { id: 3, nombre: "Teclado Mecánico", precio: 89.99, categoria: "electrónica" },
  { id: 4, nombre: "Monitor 4K", precio: 449.99, categoria: "electrónica" },
  { id: 5, nombre: "Silla Ergonómica", precio: 299.99, categoria: "muebles" },
  { id: 6, nombre: "Escritorio Standing", precio: 399.99, categoria: "muebles" },
];

const app = express();
const PORT = 3000;

// ═══ Middleware ═══
app.use(cors());
app.use(express.json());

// ═══ CONCEPTO: Middleware tipado con TypeScript ═══
const loggerMiddleware = (req: Request, _res: Response, next: NextFunction): void => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
};
app.use(loggerMiddleware);

// ═══ ENDPOINTS ═══

// GET /api/users - Lista todos los usuarios
app.get("/api/users", (_req: Request, res: Response<Usuario[]>): void => {
  res.json(usuarios);
});

// GET /api/users/search?q=term - Búsqueda de usuarios (para debounce en frontend)
app.get("/api/users/search", (req: Request, res: Response): void => {
  const query = (req.query.q as string || "").toLowerCase();
  const resultados = usuarios.filter(
    (u) =>
      u.nombre.toLowerCase().includes(query) ||
      u.email.toLowerCase().includes(query) ||
      u.ciudad.toLowerCase().includes(query)
  );
  // Simula un pequeño delay como en una API real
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

// GET /api/products - Lista productos (con delay simulado)
app.get("/api/products", (_req: Request, res: Response<Producto[]>): void => {
  setTimeout(() => res.json(productos), 500);
});

// GET /api/random - Número aleatorio (para polling con RxJS)
app.get("/api/random", (_req: Request, res: Response): void => {
  res.json({
    valor: Math.floor(Math.random() * 100),
    timestamp: new Date().toISOString(),
  });
});

// GET /api/stream - Server-Sent Events (para observar streams en RxJS)
app.get("/api/stream", (_req: Request, res: Response): void => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  let count = 0;
  const interval = setInterval(() => {
    count++;
    const data = { count, mensaje: `Evento #${count}`, timestamp: new Date().toISOString() };
    res.write(`data: ${JSON.stringify(data)}\n\n`);
    if (count >= 20) {
      clearInterval(interval);
      res.end();
    }
  }, 1000);

  _req.on("close", () => clearInterval(interval));
});

// GET /api/error - Endpoint que falla (para practicar retry/catchError)
let errorCount = 0;
app.get("/api/error", (_req: Request, res: Response): void => {
  errorCount++;
  // Falla las primeras 2 veces, luego funciona
  if (errorCount % 3 !== 0) {
    res.status(500).json({ error: `Error simulado (intento ${errorCount})` });
    return;
  }
  res.json({ mensaje: `¡Éxito en el intento ${errorCount}!`, data: "datos recuperados" });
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
  console.log(`  GET /api/users          → Lista de usuarios`);
  console.log(`  GET /api/users/:id      → Usuario por ID`);
  console.log(`  GET /api/users/search?q=→ Búsqueda`);
  console.log(`  GET /api/products       → Productos (con delay)`);
  console.log(`  GET /api/random         → Número aleatorio`);
  console.log(`  GET /api/stream         → Server-Sent Events`);
  console.log(`  GET /api/error          → Falla 2/3 veces (retry)\n`);
});
