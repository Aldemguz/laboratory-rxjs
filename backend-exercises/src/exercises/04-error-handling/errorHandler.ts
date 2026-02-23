import { Request, Response, NextFunction } from "express";

// ❌ TODO: Las clases de error no extienden correctamente de Error.
// El middleware global no está tipado y usa `any` para el error.

// ❌ Clase de error sin tipado adecuado
class AppError {
  statusCode: any;
  message: any;
  code: any;
  details: any;

  constructor(message: any, statusCode: any, code: any, details?: any) {
    this.statusCode = statusCode;
    this.message = message;
    this.code = code;
    this.details = details;
  }
}

// ❌ Error de validación — sin herencia tipada
class ValidationError {
  statusCode: any = 400;
  message: any;
  code: any = "VALIDATION_ERROR";
  errors: any;

  constructor(errors: any) {
    this.message = "Error de validación";
    this.errors = errors;
  }
}

// ❌ Error de autenticación — duplicado sin herencia
class AuthenticationError {
  statusCode: any = 401;
  message: any;
  code: any = "AUTH_ERROR";

  constructor(message?: any) {
    this.message = message || "No autenticado";
  }
}

// ❌ Error de autorización — duplicado sin herencia
class ForbiddenError {
  statusCode: any = 403;
  message: any;
  code: any = "FORBIDDEN";

  constructor(message?: any) {
    this.message = message || "Sin permisos";
  }
}

// ❌ Error 404 — duplicado sin herencia
class NotFoundError {
  statusCode: any = 404;
  message: any;
  code: any = "NOT_FOUND";

  constructor(resource?: any) {
    this.message = resource ? `${resource} no encontrado` : "No encontrado";
  }
}

// ❌ TODO: Middleware global de errores — todo `any`
// El primer parámetro debe ser `Error` para que Express lo reconozca como error handler
const errorHandler = (err: any, req: any, res: any, next: any) => {
  // ❌ Sin type guards — no sabemos qué tipo de error es
  const statusCode = err.statusCode || 500;
  const message = err.message || "Error interno del servidor";
  const code = err.code || "INTERNAL_ERROR";

  // ❌ Sin discriminación de errores — no podemos incluir detalles específicos
  res.status(statusCode).json({
    ok: false,
    error: {
      code,
      message,
      details: err.details || err.errors || undefined,
    },
  });
};

// ❌ TODO: Middleware para rutas no encontradas — sin tipar
const notFoundHandler = (req: any, res: any) => {
  res.status(404).json({
    ok: false,
    error: {
      code: "ROUTE_NOT_FOUND",
      message: `Ruta ${req.method} ${req.originalUrl} no existe`,
    },
  });
};

// ❌ TODO: Wrapper async para capturar errores de promesas
// Sin este wrapper, los errores async no llegan al error handler
const asyncHandler = (fn: any) => {
  return (req: any, res: any, next: any) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

export {
  AppError,
  ValidationError,
  AuthenticationError,
  ForbiddenError,
  NotFoundError,
  errorHandler,
  notFoundHandler,
  asyncHandler,
};
