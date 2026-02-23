import { Request, Response, NextFunction, Router } from "express";
import { v4 as uuidv4 } from "uuid";

const router = Router();

// ─── Almacén en memoria (simula persistencia) ───
const users: any[] = [];

// ❌ TODO: Este middleware de validación no tipa el resultado.
// Después de validar, el siguiente handler sigue viendo req.body como `any`.

// ❌ Middleware de validación genérico — sin tipos
const validate = (schema: any) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = schema.parse(req.body);
      req.body = result;
      next();
    } catch (error: any) {
      res.status(400).json({
        ok: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Datos inválidos",
          details: error.errors, // ❌ .errors podría no existir
        },
      });
    }
  };
};

// ❌ Schema sin tipar — no hay inferencia de tipos
const createUserSchema: any = {
  parse: (data: any) => {
    if (!data.nombre || typeof data.nombre !== "string") throw { errors: ["nombre requerido"] };
    if (!data.email || typeof data.email !== "string") throw { errors: ["email requerido"] };
    if (!data.password || typeof data.password !== "string") throw { errors: ["password requerido"] };
    return data;
  },
};

const updateUserSchema: any = {
  parse: (data: any) => {
    return data;
  },
};

// ❌ Después de validate(), req.body sigue siendo `any`
router.post("/users", validate(createUserSchema), (req: Request, res: Response) => {
  // ❌ req.body es any — no hay autocompletado de nombre, email, password
  const { nombre, email, password } = req.body;

  const user: any = {
    id: uuidv4(),
    nombre,
    email,
    password,
    rol: "viewer",
    activo: true,
    created_at: new Date(),
    updated_at: new Date(),
    deleted_at: null,
    version: 1,
  };

  users.push(user);
  res.status(201).json({ ok: true, data: user });
});

// ❌ Validación de query params — sin tipado
const validateQuery = (schema: any) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      req.query = schema.parse(req.query);
      next();
    } catch (error: any) {
      res.status(400).json({
        ok: false,
        error: { code: "INVALID_QUERY", message: "Query params inválidos" },
      });
    }
  };
};

const listUsersQuerySchema: any = {
  parse: (data: any) => {
    return {
      page: parseInt(data.page) || 1,
      limit: parseInt(data.limit) || 10,
      rol: data.rol || undefined,
    };
  },
};

router.get("/users", validateQuery(listUsersQuerySchema), (req: Request, res: Response) => {
  // ❌ req.query sigue siendo ParsedQs — no es nuestro tipo validado
  const { page, limit, rol } = req.query as any;

  let filtered = users.filter((u: any) => u.deleted_at === null);
  if (rol) filtered = filtered.filter((u: any) => u.rol === rol);

  const start = ((page || 1) - 1) * (limit || 10);
  const paginated = filtered.slice(start, start + (limit || 10));

  res.json({
    ok: true,
    data: paginated,
    meta: { page, limit, total: filtered.length },
  });
});

// ❌ TODO: Middleware de validación de params (ej: :id debe ser UUID)
router.get("/users/:id", (req: Request, res: Response) => {
  const id: any = req.params.id;
  // ❌ Sin validar si `id` tiene formato UUID
  const user = users.find((u: any) => u.id === id);
  if (!user) {
    res.status(404).json({ ok: false, error: { code: "NOT_FOUND", message: "Usuario no encontrado" } });
    return;
  }
  res.json({ ok: true, data: user });
});

export default router;
