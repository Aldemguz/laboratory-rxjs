/**
 * ═══════════════════════════════════════════════════════════════════
 * SOLUCIÓN 02: Middlewares de Validación con Zod
 * ═══════════════════════════════════════════════════════════════════
 *
 * CONCEPTOS CLAVE:
 *
 * 1. Zod infiere tipos TypeScript a partir de schemas en runtime.
 *    Con `z.infer<typeof schema>` obtenemos el tipo sin duplicar interfaces.
 *
 * 2. Un middleware genérico `validate<T>(schema)` transforma req.body
 *    de `unknown` a `T`, garantizando que el siguiente handler
 *    trabaje con datos ya validados y tipados.
 *
 * 3. Usamos RequestHandler genérico de Express para propagar el tipo
 *    a través de la cadena de middlewares.
 *
 * POR QUÉ ES IMPORTANTE:
 * - La validación en runtime + tipado estático = doble seguridad.
 * - Sin Zod (o Yup/Joi), validamos manualmente y perdemos inferencia.
 * - Con este patrón, si el schema cambia, los handlers se actualizan solos.
 *
 * PATRÓN: Single Source of Truth
 * - El schema de Zod es la fuente única de verdad.
 * - El tipo TS se infiere del schema.
 * - La validación runtime y la seguridad de tipos comparten la misma definición.
 * ═══════════════════════════════════════════════════════════════════
 */
import { Request, Response, NextFunction, Router, RequestHandler } from "express";
import { v4 as uuidv4 } from "uuid";
import { z, ZodSchema, ZodError } from "zod";
import { User, ApiResponse } from "../../models";

const router = Router();

// ─── Almacén en memoria tipado (simula persistencia) ───
const users: User[] = [];

// ═══════════════════════════════════════════════════════════════════
// CONCEPTO 1: Schemas de Zod como Single Source of Truth
// ═══════════════════════════════════════════════════════════════════
//
// Definimos el schema UNA VEZ. De él obtenemos:
// - Validación en runtime (schema.parse())
// - Tipo TypeScript (z.infer<typeof schema>)
//
// VENTAJA: Si agregas un campo al schema, el tipo se actualiza automáticamente.
// No necesitas mantener una interface separada sincronizada.

const createUserSchema = z.object({
  nombre: z
    .string()
    .min(2, "Nombre debe tener al menos 2 caracteres")
    .max(100, "Nombre no puede exceder 100 caracteres"),
  email: z
    .string()
    .email("Email debe ser válido"),
  password: z
    .string()
    .min(8, "Password debe tener al menos 8 caracteres")
    .regex(/[A-Z]/, "Debe contener al menos una mayúscula")
    .regex(/[0-9]/, "Debe contener al menos un número"),
  rol: z
    .enum(["admin", "editor", "viewer"])
    .default("viewer"),
  activo: z
    .boolean()
    .default(true),
});

// ✅ El tipo se INFIERE del schema — no hay duplicación
type CreateUserInput = z.infer<typeof createUserSchema>;
// Resultado inferido:
// {
//   nombre: string;
//   email: string;
//   password: string;
//   rol: "admin" | "editor" | "viewer";
//   activo: boolean;
// }

const updateUserSchema = z.object({
  nombre: z.string().min(2).optional(),
  email: z.string().email().optional(),
  password: z.string().min(8).optional(),
  rol: z.enum(["admin", "editor", "viewer"]).optional(),
  activo: z.boolean().optional(),
}).refine(
  // Al menos un campo debe estar presente en un update
  (data) => Object.keys(data).length > 0,
  { message: "Debes enviar al menos un campo para actualizar" }
);

type UpdateUserInput = z.infer<typeof updateUserSchema>;

// ═══════════════════════════════════════════════════════════════════
// CONCEPTO 2: Schema para Query Params con coerción
// ═══════════════════════════════════════════════════════════════════
//
// Los query params llegan como strings. Usamos z.coerce para
// convertirlos al tipo correcto en el momento de la validación.
//
// z.coerce.number() convierte "10" → 10 automáticamente.

const listUsersQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  rol: z.enum(["admin", "editor", "viewer"]).optional(),
  sortBy: z.enum(["nombre", "email", "created_at"]).default("created_at"),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});

type ListUsersQuery = z.infer<typeof listUsersQuerySchema>;

// ═══════════════════════════════════════════════════════════════════
// CONCEPTO 3: Schema para Params (validación de UUID)
// ═══════════════════════════════════════════════════════════════════

const idParamSchema = z.object({
  id: z.string().uuid("ID debe ser un UUID válido"),
});

type IdParam = z.infer<typeof idParamSchema>;

// ═══════════════════════════════════════════════════════════════════
// CONCEPTO 4: Middleware genérico de validación
// ═══════════════════════════════════════════════════════════════════
//
// Este middleware acepta UN schema de Zod y UNA fuente de datos
// (body, query o params). Valida los datos y, si pasan,
// sobrescribe la fuente con los datos parseados y tipados.
//
// POR QUÉ GENÉRICO:
// - `T` es el tipo inferido del schema.
// - Al usar `schema: ZodSchema<T>`, TypeScript sabe que después
//   de validate(), los datos son de tipo T.
//
// LIMITACIÓN:
// Express no propaga tipos entre middlewares. Para que el handler
// "sepa" el tipo validado, debemos tipar manualmente el Request
// en el handler siguiente. Alternativa: usar un wrapper de router.

type ValidationSource = "body" | "query" | "params";

function validate<T>(schema: ZodSchema<T>, source: ValidationSource = "body"): RequestHandler {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      // ✅ schema.parse() valida en runtime Y retorna el tipo T
      const parsed = schema.parse(req[source]);

      // Sobrescribimos la fuente con los datos parseados
      // (esto incluye defaults y coerciones de Zod)
      switch (source) {
        case "body":
          req.body = parsed;
          break;
        case "query":
          (req as any).query = parsed;
          break;
        case "params":
          (req as any).params = parsed;
          break;
      }

      next();
    } catch (error) {
      // ✅ Type guard: verificamos que es un ZodError
      if (error instanceof ZodError) {
        res.status(400).json({
          ok: false,
          error: {
            code: "VALIDATION_ERROR",
            message: "Datos de entrada inválidos",
            // ✅ ZodError tiene .issues tipado: ZodIssue[]
            details: error.issues.map((issue) => ({
              field: issue.path.join("."),
              message: issue.message,
              code: issue.code,
            })),
          },
        } satisfies ApiResponse<never>);
        return;
      }
      next(error);
    }
  };
}

// ═══════════════════════════════════════════════════════════════════
// CONCEPTO 5: Uso en rutas — el handler recibe datos tipados
// ═══════════════════════════════════════════════════════════════════

router.post(
  "/users",
  validate(createUserSchema, "body"),
  (
    // ✅ Tipamos manualmente req.body como CreateUserInput
    // porque Express no propaga el tipo del middleware
    req: Request<{}, ApiResponse<User>, CreateUserInput>,
    res: Response<ApiResponse<User>>
  ) => {
    // ✅ body ya está validado Y tipado
    const { nombre, email, password, rol, activo } = req.body;
    // nombre: string (no any), email: string, rol: "admin" | "editor" | "viewer"

    const user: User = {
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

    users.push(user);
    res.status(201).json({ ok: true, data: user });
  }
);

// NOTA: Después de validate(), req.query ya contiene los valores coercionados.
// Pero Express tipa req.query como ParsedQs (strings). Usamos un cast explícito
// porque SABEMOS que el middleware de validación ya transformó los valores.
router.get(
  "/users",
  validate(listUsersQuerySchema, "query"),
  (req: Request, res: Response<ApiResponse<User[]>>): void => {
    // ✅ Cast seguro: el middleware ya validó y coercionó los valores
    const { page, limit, rol, sortBy, sortOrder } = req.query as unknown as ListUsersQuery;
    // page: number (no string), limit: number, sortBy: "nombre" | "email" | "created_at"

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

router.get(
  "/users/:id",
  validate(idParamSchema, "params"),
  (
    req: Request<IdParam, ApiResponse<User>>,
    res: Response<ApiResponse<User>>
  ) => {
    // ✅ req.params.id es string y ya fue validado como UUID
    const { id } = req.params;

    const user = users.find((u) => u.id === id && u.deleted_at === null);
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

router.put(
  "/users/:id",
  validate(idParamSchema, "params"),
  validate(updateUserSchema, "body"),
  (
    req: Request<IdParam, ApiResponse<User>, UpdateUserInput>,
    res: Response<ApiResponse<User>>
  ) => {
    const { id } = req.params;
    const updateData = req.body;

    // ✅ updateData tiene campos opcionales — Partial por el schema
    // updateData.nombre → string | undefined
    // updateData.email → string | undefined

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

export { validate, createUserSchema, updateUserSchema, listUsersQuerySchema, idParamSchema };
export default router;
