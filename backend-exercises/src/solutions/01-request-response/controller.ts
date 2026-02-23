/**
 * ═══════════════════════════════════════════════════════════════════
 * SOLUCIÓN 01: Tipado de Request/Response en Express
 * ═══════════════════════════════════════════════════════════════════
 *
 * CONCEPTOS CLAVE:
 *
 * 1. Express.Request es genérico: Request<Params, ResBody, ReqBody, ReqQuery>
 *    - Params:   tipado de req.params  (ej: { id: string })
 *    - ResBody:  tipado de res.json()  (ej: ApiResponse<User>)
 *    - ReqBody:  tipado de req.body    (ej: CreateDTO<User>)
 *    - ReqQuery: tipado de req.query   (ej: { page?: string; limit?: string })
 *
 * 2. Podemos crear interfaces personalizadas para cada endpoint,
 *    garantizando que body, params y query tengan el tipo correcto.
 *
 * 3. res.locals se puede tipar extendiendo el namespace de Express
 *    vía Declaration Merging (ver archivo express.d.ts).
 *
 * POR QUÉ ES IMPORTANTE:
 * - Sin tipar Request, todo es `any` → no hay autocompletado, no hay errores en compilación.
 * - Con tipado, si agregas un campo que no existe en el DTO, TypeScript lo detecta.
 * - Cada handler documenta explícitamente qué datos espera y qué retorna.
 * ═══════════════════════════════════════════════════════════════════
 */
import { Router, Request, Response } from "express";
import { v4 as uuidv4 } from "uuid";
import { User, Product, CreateDTO, UpdateDTO, PaginationParams, ApiResponse } from "../../models";

const router = Router();

// ─── Almacén en memoria tipado (simula persistencia) ───
const users: User[] = [];
const products: Product[] = [];

// ═══════════════════════════════════════════════════════════════════
// CONCEPTO 1: Tipar req.body con el tercer genérico de Request
// ═══════════════════════════════════════════════════════════════════
//
// Request<Params, ResBody, ReqBody, ReqQuery>
//                          ^^^^^^^ ← tercer argumento = tipo de body
//
// Usamos CreateDTO<User> que es:
//   Omit<User, "id" | "created_at" | "updated_at" | "deleted_at" | "version">
// Es decir: { nombre, email, password, rol, activo }
//
// VENTAJA: Si alguien intenta acceder a `body.edad` (que no existe en User),
// TypeScript dará un error de compilación inmediatamente.

router.post(
  "/users",
  (
    req: Request<{}, ApiResponse<User>, CreateDTO<User>>,
    res: Response<ApiResponse<User>>
  ) => {
    // ✅ body está tipado como CreateDTO<User> — autocompletado completo
    const { nombre, email, password, rol, activo } = req.body;

    // ✅ Si descomentamos la línea siguiente, TypeScript dará error:
    // const edad = req.body.edad;
    // Error: Property 'edad' does not exist on type 'CreateDTO<User>'

    const newUser: User = {
      id: uuidv4(),
      nombre,
      email,
      password,
      rol,
      activo,
      created_at: new Date(),
      updated_at: new Date(),
      deleted_at: null,
      version: 1,
    };

    // ✅ Persistimos en el array tipado
    users.push(newUser);

    // ✅ res.json() está tipado como ApiResponse<User>
    res.status(201).json({ ok: true, data: newUser });
  }
);

// ═══════════════════════════════════════════════════════════════════
// CONCEPTO 2: Tipar req.query con el cuarto genérico de Request
// ═══════════════════════════════════════════════════════════════════
//
// Request<Params, ResBody, ReqBody, ReqQuery>
//                                   ^^^^^^^^ ← cuarto argumento
//
// IMPORTANTE: En Express, todos los query params llegan como `string | undefined`
// (o `string | ParsedQs | string[] | ParsedQs[] | undefined`).
// Definimos nuestro tipo con strings para reflejar la realidad del HTTP,
// y parseamos dentro del handler.

interface ListUsersQuery {
  page?: string;
  limit?: string;
  rol?: "admin" | "editor" | "viewer";
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

router.get(
  "/users",
  (
    req: Request<{}, ApiResponse<User[]>, {}, ListUsersQuery>,
    res: Response<ApiResponse<User[]>>
  ) => {
    // ✅ req.query está tipado — autocompletado de page, limit, rol, etc.
    const page = parseInt(req.query.page || "1", 10);
    const limit = parseInt(req.query.limit || "10", 10);
    const rol = req.query.rol; // tipo: "admin" | "editor" | "viewer" | undefined

    // ✅ Si intentamos acceder a req.query.nombre (no definido), TS da error
    let filtered = users.filter((u) => u.deleted_at === null);
    if (rol) filtered = filtered.filter((u) => u.rol === rol);

    const total = filtered.length;
    const start = (page - 1) * limit;
    const paginated = filtered.slice(start, start + limit);

    res.json({
      ok: true,
      data: paginated,
      meta: { page, limit, total },
    });
  }
);

// ═══════════════════════════════════════════════════════════════════
// CONCEPTO 3: Tipar req.params con el primer genérico de Request
// ═══════════════════════════════════════════════════════════════════
//
// Request<Params>
//         ^^^^^^ ← primer argumento = tipo de params
//
// NOTA: Los params de la URL siempre son strings en Express.
// Definimos `{ id: string }` para documentar que esperamos un `:id`.

interface UserParams {
  id: string;
}

router.get(
  "/users/:id",
  (
    req: Request<UserParams, ApiResponse<User>>,
    res: Response<ApiResponse<User>>
  ): void => {
    // ✅ req.params.id es string (no any)
    const { id } = req.params;

    // Búsqueda en el array en memoria
    const user: User | undefined = users.find((u) => u.id === id && u.deleted_at === null);

    if (!user) {
      res.status(404).json({
        ok: false,
        error: { code: "NOT_FOUND", message: `Usuario ${id} no encontrado` },
      });
      return;
    }

    res.json({ ok: true, data: user });
  }
);

// ═══════════════════════════════════════════════════════════════════
// CONCEPTO 4: Combinar Params + Body en un PUT/PATCH
// ═══════════════════════════════════════════════════════════════════
//
// Para un endpoint PUT /users/:id, necesitamos:
// - req.params.id → string
// - req.body → campos a actualizar (parciales gracias a UpdateDTO)

router.put(
  "/users/:id",
  (
    req: Request<UserParams, ApiResponse<User>, UpdateDTO<User>>,
    res: Response<ApiResponse<User>>
  ) => {
    const { id } = req.params;
    // ✅ body es UpdateDTO<User>: Partial<Omit<User, audit>> & { id: string }
    const updateData = req.body;

    // ✅ Solo los campos de User (sin audit fields) están disponibles
    // updateData.nombre → string | undefined
    // updateData.created_at → ERROR: no existe en UpdateDTO

    const index = users.findIndex((u) => u.id === id);
    if (index === -1) {
      res.status(404).json({
        ok: false,
        error: { code: "NOT_FOUND", message: `Usuario ${id} no encontrado` },
      });
      return;
    }

    const existing = users[index];
    const updated: User = {
      ...existing,
      ...(updateData.nombre !== undefined && { nombre: updateData.nombre }),
      ...(updateData.email !== undefined && { email: updateData.email }),
      ...(updateData.password !== undefined && { password: updateData.password }),
      ...(updateData.rol !== undefined && { rol: updateData.rol }),
      ...(updateData.activo !== undefined && { activo: updateData.activo }),
      updated_at: new Date(),
      version: existing.version + 1,
    };

    users[index] = updated;
    res.json({ ok: true, data: updated });
  }
);

// ═══════════════════════════════════════════════════════════════════
// CONCEPTO 5: Tipar res.locals con Declaration Merging
// ═══════════════════════════════════════════════════════════════════
//
// Express permite extender su namespace para tipar res.locals.
// Esto se hace en un archivo de declaración (express.d.ts):
//
//   declare namespace Express {
//     interface Locals {
//       user?: User;
//       requestId: string;
//     }
//   }
//
// VENTAJA: Cuando un middleware de autenticación coloca res.locals.user,
// el siguiente handler sabe exactamente qué tipo tiene.

router.get(
  "/profile",
  (req: Request, res: Response<ApiResponse<User>>): void => {
    // Con Declaration Merging, res.locals.user sería tipado.
    // Sin él, usamos un type assertion local como alternativa:
    const currentUser = res.locals.user as User | undefined;

    if (!currentUser) {
      res.status(401).json({
        ok: false,
        error: { code: "UNAUTHORIZED", message: "No autenticado" },
      });
      return;
    }

    res.json({ ok: true, data: currentUser });
  }
);

// ═══════════════════════════════════════════════════════════════════
// CONCEPTO 6: Products — mismo patrón, diferentes tipos
// ═══════════════════════════════════════════════════════════════════
//
// El patrón se repite: definimos interfaces de query específicas
// y usamos CreateDTO<Product> para el body.

interface ListProductsQuery {
  categoria?: string;
  minPrecio?: string;
  maxPrecio?: string;
  page?: string;
  limit?: string;
}

router.post(
  "/products",
  (
    req: Request<{}, ApiResponse<Product>, CreateDTO<Product>>,
    res: Response<ApiResponse<Product>>
  ) => {
    const { nombre, precio, categoria, stock, sku } = req.body;

    const product: Product = {
      id: uuidv4(),
      nombre,
      precio,
      categoria,
      stock,
      sku,
      created_at: new Date(),
      updated_at: new Date(),
      deleted_at: null,
      version: 1,
    };

    products.push(product);
    res.status(201).json({ ok: true, data: product });
  }
);

router.get(
  "/products",
  (
    req: Request<{}, ApiResponse<Product[]>, {}, ListProductsQuery>,
    res: Response<ApiResponse<Product[]>>
  ) => {
    const categoria = req.query.categoria;
    const minPrecio = req.query.minPrecio ? parseFloat(req.query.minPrecio) : undefined;
    const maxPrecio = req.query.maxPrecio ? parseFloat(req.query.maxPrecio) : undefined;

    let filtered = products.filter((p) => p.deleted_at === null);
    if (categoria) filtered = filtered.filter((p) => p.categoria === categoria);
    if (minPrecio !== undefined) filtered = filtered.filter((p) => p.precio >= minPrecio);
    if (maxPrecio !== undefined) filtered = filtered.filter((p) => p.precio <= maxPrecio);

    res.json({ ok: true, data: filtered });
  }
);

export default router;
