/**
 * ═══════════════════════════════════════════════════════════════════
 * SOLUCIÓN 04: Manejo de Errores Global
 * ═══════════════════════════════════════════════════════════════════
 *
 * CONCEPTOS CLAVE:
 *
 * 1. Jerarquía de errores con herencia de clases:
 *    AppError (base) → NotFoundError, ValidationError, AuthError, etc.
 *    Todas extienden de Error nativo, así mantienen stack trace.
 *
 * 2. Type Guards con `instanceof` para discriminar errores:
 *    El middleware global usa instanceof para saber qué tipo de error
 *    recibió y retornar la respuesta HTTP apropiada.
 *
 * 3. ErrorRequestHandler tipado de Express:
 *    Express identifica un middleware de error por tener 4 parámetros:
 *    (err, req, res, next). Usamos ErrorRequestHandler para tiparlo.
 *
 * 4. asyncHandler: wrapper para capturar errores de funciones async.
 *    Sin él, un `throw` dentro de un async handler no llega al
 *    error middleware — Express pierde la referencia al catch.
 *
 * POR QUÉ IMPORTA:
 * - Sin jerarquía tipada, cada handler implementa su propio try/catch
 *   con mensajes inconsistentes.
 * - Con el patrón centralizado, TODOS los errores pasan por UN middleware
 *   que formatea la respuesta de forma consistente.
 * - Los type guards permiten incluir detalles específicos
 *   (ej: ZodError → issues, AppError → code).
 * ═══════════════════════════════════════════════════════════════════
 */
import { Request, Response, NextFunction, ErrorRequestHandler, RequestHandler } from "express";
import { ZodError } from "zod";
import { ApiResponse } from "../../models";

// ═══════════════════════════════════════════════════════════════════
// CONCEPTO 1: Clase base AppError extendiendo Error nativo
// ═══════════════════════════════════════════════════════════════════
//
// POR QUÉ extends Error:
// - Mantiene el stack trace nativo → sabemos dónde ocurrió el error.
// - `instanceof Error` funciona correctamente en catch blocks.
// - Express reconoce objetos Error para su manejo interno.
//
// POR QUÉ readonly:
// - Los campos de un error no deberían cambiar después de crearse.
// - readonly en el constructor crea propiedades inmutables.
//
// POR QUÉ isOperational:
// - Distinguimos errores "esperados" (404, validación) de errores
//   "inesperados" (null pointer, timeout DB).
// - Los operacionales se muestran al usuario; los otros se loguean.

export class AppError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
    public readonly code: string,
    public readonly isOperational: boolean = true,
    public readonly details?: unknown,
  ) {
    super(message);
    // ✅ Necesario para que instanceof funcione con herencia de Error en TS
    Object.setPrototypeOf(this, new.target.prototype);
    this.name = this.constructor.name;
  }
}

// ═══════════════════════════════════════════════════════════════════
// CONCEPTO 2: Subclases para cada tipo de error HTTP
// ═══════════════════════════════════════════════════════════════════
//
// Cada subclase pre-configura statusCode y code.
// Ventaja: el código de negocio hace `throw new NotFoundError("Usuario")`
// sin preocuparse por el status code ni el código de error.

export class NotFoundError extends AppError {
  constructor(resource: string = "Recurso") {
    super(`${resource} no encontrado`, 404, "NOT_FOUND");
  }
}

export class ValidationError extends AppError {
  constructor(details: unknown) {
    super("Error de validación", 400, "VALIDATION_ERROR", true, details);
  }
}

export class AuthenticationError extends AppError {
  constructor(message: string = "Credenciales inválidas") {
    super(message, 401, "AUTHENTICATION_ERROR");
  }
}

export class ForbiddenError extends AppError {
  constructor(message: string = "No tienes permisos para esta acción") {
    super(message, 403, "FORBIDDEN");
  }
}

export class ConflictError extends AppError {
  constructor(message: string = "Conflicto con el estado actual del recurso") {
    super(message, 409, "CONFLICT");
  }
}

export class RateLimitError extends AppError {
  constructor(retryAfter: number = 60) {
    super(`Demasiadas solicitudes. Reintenta en ${retryAfter}s`, 429, "RATE_LIMIT", true, { retryAfter });
  }
}

// ═══════════════════════════════════════════════════════════════════
// CONCEPTO 3: Middleware global de errores
// ═══════════════════════════════════════════════════════════════════
//
// Express identifica un error middleware por tener EXACTAMENTE
// 4 parámetros: (err, req, res, next).
//
// Usamos ErrorRequestHandler de @types/express que tipa esto
// correctamente. El tipo genérico es:
//   ErrorRequestHandler<Params, ResBody, ReqBody, ReqQuery>
//
// TYPE GUARDS:
// - `err instanceof AppError` → error operacional nuestro
// - `err instanceof ZodError` → error de validación de Zod
// - Cualquier otro → error inesperado (500)
//
// PATRÓN DE DISCRIMINACIÓN:
// Usamos instanceof en cascada. El orden importa:
// 1. Primero AppError (nuestros errores custom)
// 2. Luego ZodError (validación de terceros)
// 3. Fallback: Error genérico de Node

export const globalErrorHandler: ErrorRequestHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  // ✅ Type Guard 1: ¿Es un AppError nuestro?
  if (err instanceof AppError) {
    const response: ApiResponse<never> = {
      ok: false,
      error: {
        code: err.code,
        message: err.message,
        details: err.details,
      },
    };

    // Log solo si NO es operacional (error inesperado que "envolvimos")
    if (!err.isOperational) {
      console.error("[CRITICAL] Non-operational AppError:", err.stack);
    }

    res.status(err.statusCode).json(response);
    return;
  }

  // ✅ Type Guard 2: ¿Es un ZodError?
  // ZodError tiene .issues: ZodIssue[] con detalles de cada campo
  if (err instanceof ZodError) {
    const response: ApiResponse<never> = {
      ok: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Datos de entrada inválidos",
        details: err.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
          code: issue.code,
        })),
      },
    };

    res.status(400).json(response);
    return;
  }

  // ✅ Fallback: Error no esperado → 500
  // NUNCA exponer detalles internos al cliente en producción.
  console.error("[UNHANDLED ERROR]", err.stack || err.message);

  const response: ApiResponse<never> = {
    ok: false,
    error: {
      code: "INTERNAL_ERROR",
      message: process.env.NODE_ENV === "production"
        ? "Error interno del servidor"
        : err.message || "Error desconocido",
    },
  };

  res.status(500).json(response);
};

// ═══════════════════════════════════════════════════════════════════
// CONCEPTO 4: Middleware 404 para rutas no encontradas
// ═══════════════════════════════════════════════════════════════════
//
// Se registra DESPUÉS de todas las rutas.
// Si ninguna ruta matchea, este middleware responde con 404.
// Usamos RequestHandler tipado de Express.

export const notFoundHandler: RequestHandler = (req: Request, res: Response): void => {
  const response: ApiResponse<never> = {
    ok: false,
    error: {
      code: "ROUTE_NOT_FOUND",
      message: `Ruta ${req.method} ${req.originalUrl} no existe`,
    },
  };

  res.status(404).json(response);
};

// ═══════════════════════════════════════════════════════════════════
// CONCEPTO 5: asyncHandler — wrapper para handlers async
// ═══════════════════════════════════════════════════════════════════
//
// PROBLEMA:
// Express 4 NO captura errores de funciones async automáticamente.
// Si un handler async lanza un error, Express no lo pasa al error middleware.
//
// SOLUCIÓN:
// Envolvemos el handler en un wrapper que hace .catch(next).
// Así, cualquier error (throw o reject) llega al error middleware.
//
// POR QUÉ EL TIPADO:
// - `fn` es un RequestHandler → recibe (req, res, next) tipados.
// - Retornamos un RequestHandler → Express lo acepta como middleware.
// - Promise.resolve() envuelve el resultado (sync o async) en una promesa.
//
// NOTA: Express 5 (cuando salga) manejará esto nativamente.

export const asyncHandler = (
  fn: (req: Request, res: Response, next: NextFunction) => Promise<void> | void
): RequestHandler => {
  return (req: Request, res: Response, next: NextFunction): void => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
