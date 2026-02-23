# 📘 Guía Completa: RxJS con Angular 17 — De Cero a Profesional

## Índice

1. [Introducción](#1-introducción)
2. [Requisitos previos](#2-requisitos-previos)
3. [Arquitectura del proyecto](#3-arquitectura-del-proyecto)
4. [Paso 1: Configurar el Backend](#4-paso-1-configurar-el-backend)
5. [Paso 2: Crear el proyecto Angular](#5-paso-2-crear-el-proyecto-angular)
6. [Paso 3: Modelos de datos](#6-paso-3-modelos-de-datos)
7. [Paso 4: Servicios HTTP](#7-paso-4-servicios-http)
8. [Paso 5: Layout con navegación](#8-paso-5-layout-con-navegación)
9. [Paso 6: Configurar rutas](#9-paso-6-configurar-rutas)
10. [Paso 7: Página de inicio](#10-paso-7-página-de-inicio)
11. [Tema 1: Observables — Fundamentos](#11-tema-1-observables--fundamentos)
12. [Tema 2: Operadores de Transformación](#12-tema-2-operadores-de-transformación)
13. [Tema 3: Operadores de Filtrado](#13-tema-3-operadores-de-filtrado)
14. [Tema 4: Operadores de Combinación](#14-tema-4-operadores-de-combinación)
15. [Tema 5: Subjects](#15-tema-5-subjects)
16. [Tema 6: HTTP & CRUD con HttpClient](#16-tema-6-http--crud-con-httpclient)
17. [Tema 7: Búsqueda Reactiva](#17-tema-7-búsqueda-reactiva)
18. [Tema 8: Manejo de Errores](#18-tema-8-manejo-de-errores)
19. [Tema 9: Formularios Reactivos](#19-tema-9-formularios-reactivos)
20. [Tema 10: Real-time (SSE & Polling)](#20-tema-10-real-time-sse--polling)
21. [Tema 11: State Management con BehaviorSubject](#21-tema-11-state-management-con-behaviorsubject)
22. [Tema 12: Patrones de Unsubscribe](#22-tema-12-patrones-de-unsubscribe)
23. [Resumen y mejores prácticas](#23-resumen-y-mejores-prácticas)

---

## 1. Introducción

### ¿Qué es RxJS?

**RxJS (Reactive Extensions for JavaScript)** es una librería para programación reactiva usando **Observables**. Permite componer operaciones asíncronas y basadas en eventos de forma declarativa.

### ¿Por qué RxJS en Angular?

Angular usa RxJS **internamente** en:
- `HttpClient` → cada petición HTTP retorna un Observable
- `Router` → eventos de navegación son Observables
- `Reactive Forms` → `valueChanges` y `statusChanges` son Observables
- `@Output()` / EventEmitter → basado en Subject

### ¿Qué aprenderás?

| Tema | Concepto | Caso de uso real |
|------|----------|-----------------|
| Observables | of, from, interval, timer, new Observable | Fundamentos |
| Transformación | map, tap, scan, switchMap, mergeMap, concatMap | Procesamiento de datos |
| Filtrado | filter, debounceTime, distinctUntilChanged, take | Control de flujo |
| Combinación | forkJoin, combineLatest, merge, concat | Múltiples fuentes |
| Subjects | Subject, BehaviorSubject, ReplaySubject, AsyncSubject | Comunicación entre componentes |
| HTTP | HttpClient + CRUD | APIs REST |
| Búsqueda reactiva | debounce + switchMap | Autocomplete/typeahead |
| Errores | catchError, retry | Resiliencia |
| Forms | valueChanges, AsyncValidator | Validación en tiempo real |
| Real-time | SSE, Polling | Datos en vivo |
| State | BehaviorSubject como Store | Gestión de estado |
| Limpieza | takeUntil, async pipe, DestroyRef | Evitar memory leaks |

---

## 2. Requisitos previos

```bash
# Verificar versiones instaladas
node -v    # >= 18.x
npm -v     # >= 9.x
ng version # Angular CLI >= 17.x (si no: npm install -g @angular/cli@17)
```

### Instalar Angular CLI (si no lo tienes)

```bash
npm install -g @angular/cli@17
```

---

## 3. Arquitectura del proyecto

```
typescript-rxjs-learn/
├── backend/                    # API REST (Express + TypeScript)
│   ├── src/
│   │   └── server.ts          # Servidor con todos los endpoints
│   ├── package.json
│   └── tsconfig.json
│
├── frontend-angular/           # App Angular 17
│   ├── src/
│   │   ├── app/
│   │   │   ├── models/        # Interfaces TypeScript
│   │   │   │   ├── usuario.model.ts
│   │   │   │   ├── producto.model.ts
│   │   │   │   └── tarea.model.ts
│   │   │   ├── services/      # Servicios HTTP + Store
│   │   │   │   ├── usuarios.service.ts
│   │   │   │   ├── productos.service.ts
│   │   │   │   ├── tareas.service.ts
│   │   │   │   ├── demo.service.ts
│   │   │   │   └── store.service.ts
│   │   │   ├── layout/        # Layout con sidebar
│   │   │   │   └── layout.component.ts
│   │   │   ├── pages/         # 12 páginas de temas RxJS
│   │   │   │   ├── home/
│   │   │   │   ├── observables/
│   │   │   │   ├── operators-transform/
│   │   │   │   ├── operators-filter/
│   │   │   │   ├── combination/
│   │   │   │   ├── subjects/
│   │   │   │   ├── http-crud/
│   │   │   │   ├── reactive-search/
│   │   │   │   ├── error-handling/
│   │   │   │   ├── reactive-forms/
│   │   │   │   ├── realtime/
│   │   │   │   ├── state-management/
│   │   │   │   └── unsubscribe/
│   │   │   ├── app.routes.ts
│   │   │   ├── app.config.ts
│   │   │   └── app.component.ts
│   │   ├── styles.css
│   │   └── main.ts
│   └── package.json
│
└── GUIA.md                     # Este archivo
```

**Puertos:**
- Backend: `http://localhost:3000`
- Frontend: `http://localhost:4200`

---

## 4. Paso 1: Configurar el Backend

### 4.1 Crear el backend (si no existe)

```bash
mkdir -p backend && cd backend
npm init -y
npm install express cors
npm install -D typescript ts-node-dev @types/express @types/cors @types/node
```

### 4.2 Configurar TypeScript

Crear `backend/tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true
  },
  "include": ["src/**/*"]
}
```

### 4.3 Scripts en package.json

```json
{
  "scripts": {
    "dev": "ts-node-dev --respawn --transpile-only src/server.ts",
    "build": "tsc",
    "start": "node dist/server.js"
  }
}
```

### 4.4 Crear el servidor

Crear `backend/src/server.ts` con el siguiente contenido:

```typescript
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

// GET /api/users/search?q=term - Búsqueda con delay simulado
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
  usuarios[index] = {
    ...usuarios[index],
    ...(nombre && { nombre }),
    ...(email && { email }),
    ...(ciudad && { ciudad })
  };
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

app.get("/api/products", (req: Request, res: Response): void => {
  const categoria = req.query.categoria as string;
  let resultado = productos;
  if (categoria) {
    resultado = productos.filter((p) => p.categoria === categoria);
  }
  setTimeout(() => res.json(resultado), 300);
});

app.get("/api/products/:id", (req: Request, res: Response): void => {
  const id = parseInt(req.params.id, 10);
  const producto = productos.find((p) => p.id === id);
  if (!producto) {
    res.status(404).json({ error: "Producto no encontrado" });
    return;
  }
  res.json(producto);
});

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

app.get("/api/categories", (_req: Request, res: Response): void => {
  const categorias = [...new Set(productos.map((p) => p.categoria))];
  res.json(categorias);
});

// ═══════════════════════════════════════════════════════════════════
// TAREAS - Para state management con BehaviorSubject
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

// Número aleatorio (para polling)
app.get("/api/random", (_req: Request, res: Response): void => {
  res.json({
    valor: Math.floor(Math.random() * 100),
    timestamp: new Date().toISOString(),
  });
});

// Server-Sent Events (para real-time)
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

// Falla 2/3 veces (para retry/catchError)
let errorCount = 0;
app.get("/api/error", (_req: Request, res: Response): void => {
  errorCount++;
  if (errorCount % 3 !== 0) {
    res.status(500).json({ error: `Error simulado (intento ${errorCount})` });
    return;
  }
  res.json({ mensaje: `¡Éxito en el intento ${errorCount}!`, data: "datos recuperados" });
});

// Validación async de email (para reactive forms)
app.post("/api/validate-email", (req: Request, res: Response): void => {
  const { email } = req.body;
  const existe = usuarios.some((u) => u.email.toLowerCase() === (email || "").toLowerCase());
  setTimeout(() => {
    res.json({ disponible: !existe, email });
  }, 500);
});

// Endpoint con delay configurable (para demos de cancelación)
app.get("/api/slow/:seconds", (req: Request, res: Response): void => {
  const seconds = Math.min(parseInt(req.params.seconds, 10) || 1, 10);
  setTimeout(() => {
    res.json({ mensaje: `Respuesta después de ${seconds}s`, timestamp: new Date().toISOString() });
  }, seconds * 1000);
});

// ═══ Error handler ═══
app.use((err: Error, _req: Request, res: Response, _next: NextFunction): void => {
  console.error("Error:", err.message);
  res.status(500).json({ error: err.message });
});

// ═══ Iniciar servidor ═══
app.listen(PORT, () => {
  console.log(`\n🚀 Servidor TypeScript corriendo en http://localhost:${PORT}\n`);
});
```

### 4.5 Ejecutar el backend

```bash
cd backend
npm run dev
```

Verás: `🚀 Servidor TypeScript corriendo en http://localhost:3000`

### 4.6 Probar endpoints

```bash
# En otra terminal:
curl http://localhost:3000/api/users
curl http://localhost:3000/api/products
curl http://localhost:3000/api/random
```

> **💡 Concepto clave:** Cada endpoint retorna JSON. En Angular, `HttpClient.get()` convierte automáticamente estas respuestas en Observables tipados.

---

## 5. Paso 2: Crear el proyecto Angular

```bash
# Desde la raíz del proyecto
ng new frontend-angular --standalone --routing --style=css --skip-tests
cd frontend-angular
```

### 5.1 Configurar HttpClient

Editar `src/app/app.config.ts`:

```typescript
import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient(),  // ← Habilita HttpClient en toda la app
  ]
};
```

> **💡 Angular 17:** Usamos `provideHttpClient()` en lugar de `HttpClientModule`. Es la forma moderna con standalone components.

### 5.2 Simplificar el AppComponent

Editar `src/app/app.component.ts`:

```typescript
import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  template: `<router-outlet></router-outlet>`,
})
export class AppComponent {}
```

### 5.3 Estilos globales

Editar `src/styles.css`:

```css
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background: #f5f5f5;
  color: #333;
  -webkit-font-smoothing: antialiased;
}

::-webkit-scrollbar { width: 6px; height: 6px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb { background: #bbb; border-radius: 3px; }
```

---

## 6. Paso 3: Modelos de datos

> **💡 Concepto:** Las interfaces TypeScript garantizan tipado fuerte cuando trabajamos con Observables. `Observable<Usuario[]>` es mucho más seguro que `Observable<any>`.

### 6.1 Modelo de Usuario

Crear `src/app/models/usuario.model.ts`:

```typescript
export interface Usuario {
  id: number;
  nombre: string;
  email: string;
  ciudad: string;
}
```

### 6.2 Modelo de Producto

Crear `src/app/models/producto.model.ts`:

```typescript
export interface Producto {
  id: number;
  nombre: string;
  precio: number;
  categoria: string;
  stock: number;
}
```

### 6.3 Modelo de Tarea

Crear `src/app/models/tarea.model.ts`:

```typescript
export interface Tarea {
  id: number;
  titulo: string;
  completada: boolean;
  prioridad: string;
}
```

---

## 7. Paso 4: Servicios HTTP

> **💡 Cada método del servicio retorna un `Observable`. La petición HTTP NO se ejecuta hasta que alguien se suscribe (cold observable).**

### 7.1 UsuariosService

Crear `src/app/services/usuarios.service.ts`:

```typescript
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Usuario } from '../models/usuario.model';

@Injectable({ providedIn: 'root' })
export class UsuariosService {
  private readonly apiUrl = 'http://localhost:3000/api/users';

  constructor(private http: HttpClient) {}

  // GET /api/users → Observable<Usuario[]>
  getAll(): Observable<Usuario[]> {
    return this.http.get<Usuario[]>(this.apiUrl);
  }

  // GET /api/users/:id → Observable<Usuario>
  getById(id: number): Observable<Usuario> {
    return this.http.get<Usuario>(`${this.apiUrl}/${id}`);
  }

  // GET /api/users/search?q= → Observable<Usuario[]>
  search(query: string): Observable<Usuario[]> {
    return this.http.get<Usuario[]>(`${this.apiUrl}/search`, { params: { q: query } });
  }

  // POST /api/users → Observable<Usuario>
  create(usuario: Omit<Usuario, 'id'>): Observable<Usuario> {
    return this.http.post<Usuario>(this.apiUrl, usuario);
  }

  // PUT /api/users/:id → Observable<Usuario>
  update(id: number, changes: Partial<Usuario>): Observable<Usuario> {
    return this.http.put<Usuario>(`${this.apiUrl}/${id}`, changes);
  }

  // DELETE /api/users/:id
  delete(id: number): Observable<{ mensaje: string; usuario: Usuario }> {
    return this.http.delete<{ mensaje: string; usuario: Usuario }>(`${this.apiUrl}/${id}`);
  }

  // POST /api/validate-email → validación async
  validateEmail(email: string): Observable<{ disponible: boolean; email: string }> {
    return this.http.post<{ disponible: boolean; email: string }>(
      'http://localhost:3000/api/validate-email',
      { email }
    );
  }
}
```

### 7.2 ProductosService

Crear `src/app/services/productos.service.ts`:

```typescript
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Producto } from '../models/producto.model';

@Injectable({ providedIn: 'root' })
export class ProductosService {
  private readonly apiUrl = 'http://localhost:3000/api/products';

  constructor(private http: HttpClient) {}

  getAll(categoria?: string): Observable<Producto[]> {
    if (categoria) {
      return this.http.get<Producto[]>(this.apiUrl, { params: { categoria } });
    }
    return this.http.get<Producto[]>(this.apiUrl);
  }

  getById(id: number): Observable<Producto> {
    return this.http.get<Producto>(`${this.apiUrl}/${id}`);
  }

  create(producto: Omit<Producto, 'id'>): Observable<Producto> {
    return this.http.post<Producto>(this.apiUrl, producto);
  }

  update(id: number, changes: Partial<Producto>): Observable<Producto> {
    return this.http.put<Producto>(`${this.apiUrl}/${id}`, changes);
  }

  delete(id: number): Observable<{ mensaje: string; producto: Producto }> {
    return this.http.delete<{ mensaje: string; producto: Producto }>(`${this.apiUrl}/${id}`);
  }

  getCategories(): Observable<string[]> {
    return this.http.get<string[]>('http://localhost:3000/api/categories');
  }
}
```

### 7.3 TareasService

Crear `src/app/services/tareas.service.ts`:

```typescript
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Tarea } from '../models/tarea.model';

@Injectable({ providedIn: 'root' })
export class TareasService {
  private readonly apiUrl = 'http://localhost:3000/api/tasks';

  constructor(private http: HttpClient) {}

  getAll(): Observable<Tarea[]> {
    return this.http.get<Tarea[]>(this.apiUrl);
  }

  create(tarea: { titulo: string; prioridad: string }): Observable<Tarea> {
    return this.http.post<Tarea>(this.apiUrl, tarea);
  }

  update(id: number, changes: Partial<Tarea>): Observable<Tarea> {
    return this.http.put<Tarea>(`${this.apiUrl}/${id}`, changes);
  }

  delete(id: number): Observable<{ mensaje: string }> {
    return this.http.delete<{ mensaje: string }>(`${this.apiUrl}/${id}`);
  }
}
```

### 7.4 DemoService

Crear `src/app/services/demo.service.ts`:

```typescript
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class DemoService {
  private readonly baseUrl = 'http://localhost:3000/api';

  constructor(private http: HttpClient) {}

  getRandom(): Observable<{ valor: number; timestamp: string }> {
    return this.http.get<{ valor: number; timestamp: string }>(`${this.baseUrl}/random`);
  }

  getError(): Observable<{ mensaje: string; data: string }> {
    return this.http.get<{ mensaje: string; data: string }>(`${this.baseUrl}/error`);
  }

  getSlow(seconds: number): Observable<{ mensaje: string; timestamp: string }> {
    return this.http.get<{ mensaje: string; timestamp: string }>(`${this.baseUrl}/slow/${seconds}`);
  }
}
```

### 7.5 StoreService (para State Management)

Crear `src/app/services/store.service.ts`:

```typescript
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, switchMap, tap } from 'rxjs';
import { Tarea } from '../models/tarea.model';
import { TareasService } from './tareas.service';

@Injectable({ providedIn: 'root' })
export class StoreService {
  // BehaviorSubject mantiene el último valor emitido
  private tareasSubject = new BehaviorSubject<Tarea[]>([]);
  private loadingSubject = new BehaviorSubject<boolean>(false);
  private filtroSubject = new BehaviorSubject<string>('todas');

  // Observables públicos (solo lectura) — los componentes se suscriben a estos
  readonly tareas$ = this.tareasSubject.asObservable();
  readonly loading$ = this.loadingSubject.asObservable();
  readonly filtro$ = this.filtroSubject.asObservable();

  // Selector derivado: combina filtro + tareas
  get tareasFiltradas$(): Observable<Tarea[]> {
    return new Observable<Tarea[]>((subscriber) => {
      const sub = this.filtro$.pipe(
        switchMap((filtro) =>
          this.tareas$.pipe(
            tap((tareas) => {
              let resultado: Tarea[];
              switch (filtro) {
                case 'completadas':
                  resultado = tareas.filter((t) => t.completada);
                  break;
                case 'pendientes':
                  resultado = tareas.filter((t) => !t.completada);
                  break;
                default:
                  resultado = tareas;
              }
              subscriber.next(resultado);
            })
          )
        )
      ).subscribe();
      return () => sub.unsubscribe();
    });
  }

  get stats$(): Observable<{ total: number; completadas: number; pendientes: number }> {
    return new Observable((subscriber) => {
      const sub = this.tareas$.subscribe((tareas) => {
        subscriber.next({
          total: tareas.length,
          completadas: tareas.filter((t) => t.completada).length,
          pendientes: tareas.filter((t) => !t.completada).length,
        });
      });
      return () => sub.unsubscribe();
    });
  }

  constructor(private tareasService: TareasService) {}

  // ═══ Acciones (modifican el estado) ═══

  cargarTareas(): void {
    this.loadingSubject.next(true);
    this.tareasService.getAll().subscribe({
      next: (tareas) => {
        this.tareasSubject.next(tareas);
        this.loadingSubject.next(false);
      },
      error: () => this.loadingSubject.next(false),
    });
  }

  agregarTarea(titulo: string, prioridad: string): void {
    this.tareasService.create({ titulo, prioridad }).subscribe((nueva) => {
      const actual = this.tareasSubject.getValue();
      this.tareasSubject.next([...actual, nueva]); // actualización inmutable
    });
  }

  toggleTarea(id: number): void {
    const actual = this.tareasSubject.getValue();
    const tarea = actual.find((t) => t.id === id);
    if (!tarea) return;
    this.tareasService.update(id, { completada: !tarea.completada }).subscribe((updated) => {
      this.tareasSubject.next(actual.map((t) => (t.id === id ? updated : t)));
    });
  }

  eliminarTarea(id: number): void {
    this.tareasService.delete(id).subscribe(() => {
      const actual = this.tareasSubject.getValue();
      this.tareasSubject.next(actual.filter((t) => t.id !== id));
    });
  }

  setFiltro(filtro: string): void {
    this.filtroSubject.next(filtro);
  }
}
```

> **💡 Patrón Store:** `BehaviorSubject` como fuente de verdad central. Los componentes se suscriben a los Observables públicos y reaccionan automáticamente a cambios. Las acciones (métodos) son la única forma de modificar el estado.

---

## 8. Paso 5: Layout con navegación

Crear `src/app/layout/layout.component.ts`:

```typescript
import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="app-container">
      <aside class="sidebar">
        <div class="sidebar-header">
          <h2>🔄 RxJS Angular</h2>
          <span class="subtitle">Guía Interactiva</span>
        </div>
        <nav class="sidebar-nav">
          <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}">
            <span class="icon">🏠</span> Inicio
          </a>

          <div class="nav-group">
            <span class="nav-group-title">Fundamentos</span>
            <a routerLink="/observables" routerLinkActive="active">
              <span class="icon">1️⃣</span> Observables
            </a>
            <a routerLink="/operators-transform" routerLinkActive="active">
              <span class="icon">2️⃣</span> Op. Transformación
            </a>
            <a routerLink="/operators-filter" routerLinkActive="active">
              <span class="icon">3️⃣</span> Op. Filtrado
            </a>
            <a routerLink="/combination" routerLinkActive="active">
              <span class="icon">4️⃣</span> Op. Combinación
            </a>
            <a routerLink="/subjects" routerLinkActive="active">
              <span class="icon">5️⃣</span> Subjects
            </a>
          </div>

          <div class="nav-group">
            <span class="nav-group-title">Casos Reales</span>
            <a routerLink="/http-crud" routerLinkActive="active">
              <span class="icon">6️⃣</span> HTTP & CRUD
            </a>
            <a routerLink="/reactive-search" routerLinkActive="active">
              <span class="icon">7️⃣</span> Búsqueda Reactiva
            </a>
            <a routerLink="/error-handling" routerLinkActive="active">
              <span class="icon">8️⃣</span> Manejo de Errores
            </a>
            <a routerLink="/reactive-forms" routerLinkActive="active">
              <span class="icon">9️⃣</span> Formularios Reactivos
            </a>
            <a routerLink="/realtime" routerLinkActive="active">
              <span class="icon">🔟</span> Real-time & SSE
            </a>
          </div>

          <div class="nav-group">
            <span class="nav-group-title">Avanzado</span>
            <a routerLink="/state-management" routerLinkActive="active">
              <span class="icon">📦</span> State Management
            </a>
            <a routerLink="/unsubscribe" routerLinkActive="active">
              <span class="icon">🧹</span> Unsubscribe Patterns
            </a>
          </div>
        </nav>
      </aside>
      <main class="main-content">
        <router-outlet></router-outlet>
      </main>
    </div>
  `,
  styles: [`
    .app-container { display: flex; min-height: 100vh; }
    .sidebar {
      width: 260px; background: #1a1a2e; color: #eee;
      display: flex; flex-direction: column;
      position: fixed; top: 0; left: 0; bottom: 0; overflow-y: auto;
    }
    .sidebar-header { padding: 20px; border-bottom: 1px solid #333; text-align: center; }
    .sidebar-header h2 { margin: 0; font-size: 1.3rem; }
    .subtitle { font-size: 0.75rem; color: #888; }
    .sidebar-nav { padding: 10px 0; display: flex; flex-direction: column; }
    .sidebar-nav a {
      padding: 10px 20px; color: #ccc; text-decoration: none;
      font-size: 0.85rem; transition: all 0.2s; display: flex; align-items: center; gap: 8px;
    }
    .sidebar-nav a:hover { background: #16213e; color: #fff; }
    .sidebar-nav a.active {
      background: #0f3460; color: #e94560; font-weight: 600; border-left: 3px solid #e94560;
    }
    .nav-group { margin-top: 8px; }
    .nav-group-title {
      display: block; padding: 8px 20px 4px;
      font-size: 0.7rem; text-transform: uppercase; color: #666; letter-spacing: 1px;
    }
    .main-content { flex: 1; margin-left: 260px; padding: 30px; background: #f5f5f5; min-height: 100vh; }
  `]
})
export class LayoutComponent {}
```

---

## 9. Paso 6: Configurar rutas

Editar `src/app/app.routes.ts`:

```typescript
import { Routes } from '@angular/router';
import { LayoutComponent } from './layout/layout.component';

export const routes: Routes = [
  {
    path: '',
    component: LayoutComponent,
    children: [
      { path: '', loadComponent: () => import('./pages/home/home.component').then(m => m.HomeComponent) },
      { path: 'observables', loadComponent: () => import('./pages/observables/observables.component').then(m => m.ObservablesComponent) },
      { path: 'operators-transform', loadComponent: () => import('./pages/operators-transform/operators-transform.component').then(m => m.OperatorsTransformComponent) },
      { path: 'operators-filter', loadComponent: () => import('./pages/operators-filter/operators-filter.component').then(m => m.OperatorsFilterComponent) },
      { path: 'combination', loadComponent: () => import('./pages/combination/combination.component').then(m => m.CombinationComponent) },
      { path: 'subjects', loadComponent: () => import('./pages/subjects/subjects.component').then(m => m.SubjectsComponent) },
      { path: 'http-crud', loadComponent: () => import('./pages/http-crud/http-crud.component').then(m => m.HttpCrudComponent) },
      { path: 'reactive-search', loadComponent: () => import('./pages/reactive-search/reactive-search.component').then(m => m.ReactiveSearchComponent) },
      { path: 'error-handling', loadComponent: () => import('./pages/error-handling/error-handling.component').then(m => m.ErrorHandlingComponent) },
      { path: 'reactive-forms', loadComponent: () => import('./pages/reactive-forms/reactive-forms.component').then(m => m.ReactiveFormsComponent) },
      { path: 'realtime', loadComponent: () => import('./pages/realtime/realtime.component').then(m => m.RealtimeComponent) },
      { path: 'state-management', loadComponent: () => import('./pages/state-management/state-management.component').then(m => m.StateManagementComponent) },
      { path: 'unsubscribe', loadComponent: () => import('./pages/unsubscribe/unsubscribe.component').then(m => m.UnsubscribeComponent) },
      { path: '**', redirectTo: '' },
    ]
  }
];
```

> **💡 Lazy loading:** Cada `loadComponent` carga el componente bajo demanda, mejorando el rendimiento inicial.

---

## 10. Paso 7: Página de inicio

Crear `src/app/pages/home/home.component.ts`:

```typescript
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="home">
      <h1>🔄 RxJS + Angular — Guía Interactiva</h1>
      <p class="intro">
        Aprende RxJS con ejemplos profesionales e interactivos.
        Cada sección incluye demos en vivo, logs y código explicado.
      </p>
      <div class="cards-grid">
        @for (card of cards; track card.route) {
          <a [routerLink]="card.route" class="topic-card">
            <span class="card-icon">{{ card.icon }}</span>
            <strong>{{ card.title }}</strong>
            <p>{{ card.desc }}</p>
          </a>
        }
      </div>
    </div>
  `,
  styles: [`
    .home { max-width: 900px; margin: 0 auto; }
    h1 { color: #1a1a2e; margin-bottom: 8px; }
    .intro { color: #666; margin-bottom: 24px; line-height: 1.6; }
    .cards-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 16px; }
    .topic-card {
      display: flex; flex-direction: column; gap: 6px;
      padding: 20px; background: #fff; border-radius: 10px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.06); text-decoration: none; color: #333;
      transition: transform 0.2s, box-shadow 0.2s; border-left: 4px solid #e94560;
    }
    .topic-card:hover { transform: translateY(-2px); box-shadow: 0 4px 16px rgba(0,0,0,0.1); }
    .card-icon { font-size: 1.5rem; }
    .topic-card strong { color: #0f3460; }
    .topic-card p { font-size: 0.82rem; color: #888; margin: 0; }
  `]
})
export class HomeComponent {
  cards = [
    { icon: '1️⃣', title: 'Observables', desc: 'of, from, interval, timer, new Observable', route: '/observables' },
    { icon: '2️⃣', title: 'Transformación', desc: 'map, tap, scan, switchMap, mergeMap, concatMap', route: '/operators-transform' },
    { icon: '3️⃣', title: 'Filtrado', desc: 'filter, debounceTime, distinctUntilChanged, take', route: '/operators-filter' },
    { icon: '4️⃣', title: 'Combinación', desc: 'forkJoin, combineLatest, merge, concat, zip', route: '/combination' },
    { icon: '5️⃣', title: 'Subjects', desc: 'Subject, BehaviorSubject, ReplaySubject, AsyncSubject', route: '/subjects' },
    { icon: '6️⃣', title: 'HTTP & CRUD', desc: 'GET, POST, PUT, DELETE con HttpClient', route: '/http-crud' },
    { icon: '7️⃣', title: 'Búsqueda Reactiva', desc: 'debounce + switchMap = typeahead', route: '/reactive-search' },
    { icon: '8️⃣', title: 'Manejo de Errores', desc: 'catchError, retry, patrones de resiliencia', route: '/error-handling' },
    { icon: '9️⃣', title: 'Formularios Reactivos', desc: 'valueChanges, AsyncValidator', route: '/reactive-forms' },
    { icon: '🔟', title: 'Real-time', desc: 'SSE, Polling, datos en vivo', route: '/realtime' },
    { icon: '📦', title: 'State Management', desc: 'BehaviorSubject como Store', route: '/state-management' },
    { icon: '🧹', title: 'Unsubscribe', desc: 'takeUntil, async pipe, DestroyRef', route: '/unsubscribe' },
  ];
}
```

---

## 11. Tema 1: Observables — Fundamentos

### ¿Qué es un Observable?

Un **Observable** es una colección lazy de valores que puede emitir:
- `next(valor)` → emite un valor
- `error(err)` → error, el stream muere
- `complete()` → terminó exitosamente

```
Observable:    --1--2--3--4--|-->
                            ^complete

Subscription:  subscriber.next(1), next(2), next(3), next(4), complete()
```

### Crear el componente

Crear `src/app/pages/observables/observables.component.ts` — este componente contiene demos interactivos para:

1. **`of()`** — Crea un Observable que emite valores en secuencia y completa
2. **`from()`** — Convierte arrays, promesas o iterables en Observables
3. **`interval()`** — Emite números secuenciales cada X ms (infinito)
4. **`timer()`** — Espera X ms, luego emite (o emite cada Y ms)
5. **`new Observable()`** — Creación manual con control total

Cada botón ejecuta la demo y muestra en un log los valores emitidos, errores y completions.

> **💡 Conceptos clave demostrados:**
> - Un Observable es **lazy**: no hace nada hasta que alguien se suscribe
> - `subscribe()` retorna una `Subscription` que permite cancelar con `.unsubscribe()`
> - `interval()` y `timer()` emiten infinitamente — **debes desuscribirte** o usar `take()`

---

## 12. Tema 2: Operadores de Transformación

### Diagrama conceptual

```
─── Entrada ─────── Operador ─────── Salida ───
    [1, 2, 3]   →   map(x => x*10)  →  [10, 20, 30]
```

### Operadores cubiertos

| Operador | Qué hace | Ejemplo real |
|----------|----------|-------------|
| `map()` | Transforma cada valor | `map(user => user.name)` |
| `tap()` | Efecto secundario sin modificar | Logging, analytics |
| `scan()` | Acumula valores (como reduce) | Contadores, totales |
| `switchMap()` | Mapea a Observable interno, **cancela anterior** | Búsqueda, navegación |
| `mergeMap()` | Mapea a Observable interno, **ejecuta en paralelo** | Guardar múltiples items |
| `concatMap()` | Mapea a Observable interno, **en secuencia** | Uploads ordenados |

> **💡 switchMap vs mergeMap vs concatMap** — Es la pregunta más importante de RxJS:
> - **switchMap**: Cancelar lo anterior (búsquedas, navegación)
> - **mergeMap**: Ejecutar todo en paralelo (guardar/borrar múltiples)
> - **concatMap**: Uno a la vez, en orden (uploads, transacciones)

---

## 13. Tema 3: Operadores de Filtrado

### Operadores cubiertos

| Operador | Qué hace | Ejemplo real |
|----------|----------|-------------|
| `filter()` | Solo pasa valores que cumplen condición | Filtrar por rol |
| `take(n)` | Toma N valores y completa | Primera carga |
| `first()` | Primer valor y completa | Leer config |
| `last()` | Último valor antes de complete | Resultado final |
| `skip(n)` | Ignora los primeros N valores | Saltar valor inicial |
| `debounceTime(ms)` | Espera que deje de emitir | Búsqueda, resize |
| `throttleTime(ms)` | Máximo 1 valor cada X ms | Scroll, clicks |
| `distinctUntilChanged()` | Ignora duplicados consecutivos | Evitar refetch |

> **💡 debounceTime vs throttleTime:**
> - **debounce**: "espera a que el usuario DEJE de escribir" (autocomplete)
> - **throttle**: "máximo 1 evento cada 200ms" (scroll, resize)

---

## 14. Tema 4: Operadores de Combinación

### Operadores cubiertos

| Operador | Cómo combina | Completa cuando... |
|----------|-------------|---------------------|
| `forkJoin()` | Espera a que TODOS completen, emite último valor | Todos completan |
| `combineLatest()` | Emite cuando CUALQUIERA emite (después de que todos emitan al menos 1) | Todos completan |
| `merge()` | Intercala emisiones de múltiples fuentes | Todos completan |
| `concat()` | Ejecuta en secuencia, uno después del otro | Todos completan |
| `zip()` | Empareja emisiones por posición (1°+1°, 2°+2°, ...) | Cualquiera completa |

> **💡 Caso real — forkJoin:** Cargar dashboard que necesita datos de 3 APIs independientes:
> ```typescript
> forkJoin({
>   users: this.userService.getAll(),
>   products: this.productService.getAll(),
>   stats: this.statsService.get()
> }).subscribe(({ users, products, stats }) => {
>   // Todos los datos disponibles al mismo tiempo
> });
> ```

---

## 15. Tema 5: Subjects

### Tipos de Subject

| Tipo | Valor inicial | Nuevos suscriptores reciben... | Caso de uso |
|------|--------------|-------------------------------|-------------|
| `Subject` | No | Solo valores futuros | Event bus |
| `BehaviorSubject` | Sí (requerido) | Último valor + futuros | Estado actual (auth, theme) |
| `ReplaySubject(n)` | No | Últimos N valores + futuros | Caché, historial |
| `AsyncSubject` | No | Solo el último valor (al completar) | Resultado final |

> **💡 BehaviorSubject es el más usado en Angular** porque:
> 1. Siempre tiene un valor actual (`getValue()`)
> 2. Nuevos suscriptores reciben el estado inmediatamente
> 3. Es la base del patrón Store

---

## 16. Tema 6: HTTP & CRUD con HttpClient

### El componente demuestra

- **GET** → Listar usuarios con `this.http.get<Usuario[]>(url)`
- **POST** → Crear con formulario inline
- **PUT** → Edición inline con `this.http.put<Usuario>(url, body)`
- **DELETE** → Eliminar con confirmación
- **Log** de todas las operaciones HTTP

> **💡 Puntos clave:**
> - HttpClient retorna **cold observables**: la petición NO se ejecuta hasta `.subscribe()`
> - Cada `.subscribe()` genera una **nueva** petición HTTP
> - Los observables de HttpClient **completan automáticamente**

---

## 17. Tema 7: Búsqueda Reactiva

### El patrón Typeahead/Autocomplete

Este es **el ejemplo más clásico** de RxJS en el mundo real:

```typescript
this.searchControl.valueChanges.pipe(
  debounceTime(300),           // espera 300ms sin nuevas teclas
  distinctUntilChanged(),      // ignora si el valor no cambió
  filter(term => term.length >= 1), // mínimo 1 carácter
  tap(() => this.searching = true),
  switchMap(term =>            // CANCELA petición anterior
    this.usuariosService.search(term)
  )
).subscribe(results => {
  this.results = results;
  this.searching = false;
});
```

> **💡 ¿Por qué switchMap?** Si el usuario escribe "ang" y luego "angular", la búsqueda de "ang" se **cancela** automáticamente. Con mergeMap, ambas respuestas llegarían y podrías mostrar resultados obsoletos.

---

## 18. Tema 8: Manejo de Errores

### Operadores de error

| Operador | Qué hace |
|----------|----------|
| `catchError(err => of(fallback))` | Captura error, retorna valor alternativo |
| `retry(n)` | Reintenta la suscripción N veces |
| `retry({ count, delay })` | Reintenta con delay entre intentos |

### Patrón profesional

```typescript
getData(): Observable<Data> {
  return this.http.get<Data>(url).pipe(
    retry(2),                    // reintenta 2 veces
    catchError(err => {          // si aún falla
      this.notificationService.showError('Error al cargar datos');
      return of([] as Data);     // valor por defecto
    })
  );
}
```

---

## 19. Tema 9: Formularios Reactivos

### Conceptos RxJS en Forms

| API | Observable | Uso |
|-----|-----------|-----|
| `formControl.valueChanges` | Emite cada cambio de valor | Validación, transformación |
| `formControl.statusChanges` | VALID/INVALID/PENDING | Indicadores UI |
| `AsyncValidator` | Retorna `Observable<ValidationErrors \| null>` | Validar contra servidor |

### El componente demuestra

- Formulario de registro con validaciones sync y async
- **AsyncValidator** que verifica email contra el servidor
- **Cross-field validation** (password match)
- Observación de `valueChanges` y `statusChanges` en tiempo real

---

## 20. Tema 10: Real-time (SSE & Polling)

### Polling

```typescript
// Cada 2 segundos, hace GET /api/random
interval(2000).pipe(
  switchMap(() => this.http.get('/api/random')),
  takeUntil(this.destroy$)
).subscribe(data => this.lastValue = data);
```

### Server-Sent Events

```typescript
// Envolver EventSource en un Observable
const sse$ = new Observable(subscriber => {
  const source = new EventSource('http://localhost:3000/api/stream');
  source.onmessage = (event) => subscriber.next(JSON.parse(event.data));
  source.onerror = () => subscriber.complete();
  return () => source.close(); // teardown: se ejecuta al desuscribirse
});
```

### Comparación

| Técnica | Dirección | Caso de uso |
|---------|-----------|-------------|
| Polling | Cliente → Servidor | Dashboards, estados |
| SSE | Servidor → Cliente | Notificaciones, feeds |
| WebSocket | Bidireccional | Chat, juegos |

---

## 21. Tema 11: State Management con BehaviorSubject

### Arquitectura

```
┌─────────────────────────────────────────────────┐
│                   StoreService                   │
│                                                  │
│  BehaviorSubject<Tarea[]> ──── tareas$           │
│  BehaviorSubject<string>  ──── filtro$           │
│  BehaviorSubject<boolean> ──── loading$          │
│                                                  │
│  Acciones:                                       │
│    cargarTareas()   agregarTarea()               │
│    toggleTarea()    eliminarTarea()               │
│    setFiltro()                                   │
│                                                  │
│  Selectores derivados:                           │
│    tareasFiltradas$  stats$                      │
└─────────────────────────────────────────────────┘
          │                │
          ▼                ▼
    ComponenteA       ComponenteB
    (se suscribe)     (se suscribe)
```

> **💡 Cuándo usar este patrón:**
> - Estado compartido entre múltiples componentes
> - Cuando necesitas derivar datos del estado (filtros, conteos)
> - Apps pequeñas/medianas donde NgRx es excesivo

---

## 22. Tema 12: Patrones de Unsubscribe

### ❌ El problema

```typescript
// Memory leak: suscripción que nunca se limpia
ngOnInit() {
  interval(1000).subscribe(val => this.counter = val);
}
```

### ✅ Soluciones

| # | Patrón | Código |
|---|--------|--------|
| 1 | **Manual** | `sub.unsubscribe()` en ngOnDestroy |
| 2 | **takeUntil** ⭐ | `obs$.pipe(takeUntil(destroy$))` |
| 3 | **async pipe** ⭐ | `{{ counter$ \| async }}` en template |
| 4 | **takeUntilDestroyed** ⭐ | Angular 16+, cero boilerplate |

### Recomendación

- **En templates:** usa `async` pipe siempre que puedas
- **En código:** usa `takeUntilDestroyed(this.destroyRef)` (Angular 16+)
- **Clásico:** `takeUntil(this.destroy$)` si necesitas compatibilidad

---

## 23. Resumen y mejores prácticas

### 🏆 Top 10 mejores prácticas RxJS en Angular

1. **Prefiere `async` pipe** sobre `.subscribe()` manual
2. **Siempre desuscríbete** de Observables infinitos (interval, WebSocket, etc.)
3. **Usa `switchMap` para búsquedas**, `concatMap` para operaciones ordenadas
4. **Implementa `retry` + `catchError`** en servicios HTTP
5. **Usa `BehaviorSubject`** para estado compartido (tiene valor actual)
6. **No te suscribas dentro de otra suscripción** → usa operators de higher-order
7. **Tipado fuerte**: `Observable<Usuario[]>` en lugar de `Observable<any>`
8. **`debounceTime` en inputs** de búsqueda para no saturar el servidor
9. **`distinctUntilChanged`** para evitar peticiones duplicadas
10. **`forkJoin` para cargas paralelas** que necesitas todas a la vez

### Ejecutar el proyecto

```bash
# Terminal 1: Backend
cd backend
npm run dev

# Terminal 2: Frontend
cd frontend-angular
ng serve
```

Abrir http://localhost:4200 y navegar por cada tema.

---

**📝 Autor:** Generado como guía de aprendizaje de RxJS con Angular 17  
**🔧 Stack:** Angular 17 + RxJS 7.8 + Express + TypeScript
