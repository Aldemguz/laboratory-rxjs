import swaggerJSDoc from "swagger-jsdoc";

const baseDefinition = {
  openapi: "3.0.3",
  info: {
    title: "TypeScript Backend Exercises — API",
    version: "1.0.0",
    description:
      "Laboratorio educativo de TypeScript con Express. " +
      "Los endpoints /api/ex* son los ejercicios (mal tipados) y " +
      "los /api/sol* son las soluciones (completamente tipadas).",
  },
  components: {
    schemas: {
      // ─── Audit Fields ───
      AuditFields: {
        type: "object",
        properties: {
          created_at: { type: "string", format: "date-time" },
          updated_at: { type: "string", format: "date-time" },
          deleted_at: { type: "string", format: "date-time", nullable: true },
          version: { type: "integer", example: 1 },
        },
      },

      // ─── User ───
      User: {
        type: "object",
        allOf: [
          { $ref: "#/components/schemas/AuditFields" },
          {
            type: "object",
            properties: {
              id: { type: "string", format: "uuid" },
              nombre: { type: "string", example: "Linda Montoya" },
              email: { type: "string", format: "email", example: "lmontoya@test.com" },
              password: { type: "string", example: "SecurePass123" },
              rol: { type: "string", enum: ["admin", "editor", "viewer"], example: "admin" },
              activo: { type: "boolean", example: true },
            },
          },
        ],
      },

      CreateUser: {
        type: "object",
        required: ["nombre", "email", "password"],
        properties: {
          nombre: { type: "string", minLength: 2, example: "Jorge López" },
          email: { type: "string", format: "email", example: "jlopez@test.com" },
          password: { type: "string", minLength: 8, example: "SecurePass456" },
          rol: { type: "string", enum: ["admin", "editor", "viewer"], default: "viewer" },
          activo: { type: "boolean", default: true },
        },
      },

      UpdateUser: {
        type: "object",
        properties: {
          nombre: { type: "string" },
          email: { type: "string", format: "email" },
          password: { type: "string" },
          rol: { type: "string", enum: ["admin", "editor", "viewer"] },
          activo: { type: "boolean" },
        },
      },

      // ─── Product ───
      Product: {
        type: "object",
        allOf: [
          { $ref: "#/components/schemas/AuditFields" },
          {
            type: "object",
            properties: {
              id: { type: "string", format: "uuid" },
              nombre: { type: "string", example: "Laptop Pro" },
              precio: { type: "number", example: 1299.99 },
              categoria: { type: "string", example: "electrónica" },
              stock: { type: "integer", example: 15 },
              sku: { type: "string", example: "LAP-001" },
            },
          },
        ],
      },

      CreateProduct: {
        type: "object",
        required: ["nombre", "precio", "categoria", "stock", "sku"],
        properties: {
          nombre: { type: "string", example: "Mouse Inalámbrico" },
          precio: { type: "number", example: 29.99 },
          categoria: { type: "string", example: "electrónica" },
          stock: { type: "integer", example: 120 },
          sku: { type: "string", example: "MOU-001" },
        },
      },

      // ─── Responses ───
      ApiResponse: {
        type: "object",
        properties: {
          ok: { type: "boolean" },
          data: { type: "object" },
          error: {
            type: "object",
            properties: {
              code: { type: "string" },
              message: { type: "string" },
              details: { type: "object" },
            },
          },
          meta: {
            type: "object",
            properties: {
              page: { type: "integer" },
              limit: { type: "integer" },
              total: { type: "integer" },
            },
          },
        },
      },

      PaginatedResult: {
        type: "object",
        properties: {
          data: { type: "array", items: {} },
          total: { type: "integer" },
          page: { type: "integer" },
          limit: { type: "integer" },
          totalPages: { type: "integer" },
        },
      },

      ValidationErrorResponse: {
        type: "object",
        properties: {
          ok: { type: "boolean", example: false },
          error: {
            type: "object",
            properties: {
              code: { type: "string", example: "VALIDATION_ERROR" },
              message: { type: "string", example: "Datos de entrada inválidos" },
              details: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    field: { type: "string", example: "email" },
                    message: { type: "string", example: "Email debe ser válido" },
                    code: { type: "string", example: "invalid_string" },
                  },
                },
              },
            },
          },
        },
      },
    },
  },
};

// ─── Paths para EJERCICIOS (puerto 4000) ───
const exercisePaths = {
  "/api/ex01/users": {
    post: {
      tags: ["01 — Request/Response (Ejercicio)"],
      summary: "Crear usuario (sin tipado)",
      description: "❌ El body es `any` — acepta cualquier campo, incluso los que no existen en User.",
      requestBody: {
        content: { "application/json": { schema: { $ref: "#/components/schemas/CreateUser" } } },
      },
      responses: {
        "201": { description: "Usuario creado (sin validación de tipos)" },
      },
    },
    get: {
      tags: ["01 — Request/Response (Ejercicio)"],
      summary: "Listar usuarios (query sin tipado)",
      description: "❌ req.query es `any` — page podría ser string[], undefined, etc.",
      parameters: [
        { name: "page", in: "query", schema: { type: "string" }, description: "Número de página" },
        { name: "limit", in: "query", schema: { type: "string" }, description: "Items por página" },
        { name: "rol", in: "query", schema: { type: "string" }, description: "Filtrar por rol" },
      ],
      responses: { "200": { description: "Lista de usuarios" } },
    },
  },
  "/api/ex01/users/{id}": {
    get: {
      tags: ["01 — Request/Response (Ejercicio)"],
      summary: "Obtener usuario por ID (params sin tipado)",
      parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
      responses: {
        "200": { description: "Usuario encontrado" },
        "404": { description: "No encontrado" },
      },
    },
    put: {
      tags: ["01 — Request/Response (Ejercicio)"],
      summary: "Actualizar usuario (body + params sin tipado)",
      parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
      requestBody: {
        content: { "application/json": { schema: { $ref: "#/components/schemas/UpdateUser" } } },
      },
      responses: { "200": { description: "Usuario actualizado" } },
    },
  },
  "/api/ex02/users": {
    post: {
      tags: ["02 — Validation Middleware (Ejercicio)"],
      summary: "Crear usuario con validación manual",
      description: "❌ Schema manual sin Zod — sin inferencia de tipos TS.",
      requestBody: {
        content: { "application/json": { schema: { $ref: "#/components/schemas/CreateUser" } } },
      },
      responses: {
        "201": { description: "Usuario creado" },
        "400": { description: "Error de validación" },
      },
    },
    get: {
      tags: ["02 — Validation Middleware (Ejercicio)"],
      summary: "Listar usuarios con query validado manualmente",
      parameters: [
        { name: "page", in: "query", schema: { type: "string" } },
        { name: "limit", in: "query", schema: { type: "string" } },
        { name: "rol", in: "query", schema: { type: "string" } },
      ],
      responses: { "200": { description: "Lista paginada" } },
    },
  },
  "/api/ex02/users/{id}": {
    get: {
      tags: ["02 — Validation Middleware (Ejercicio)"],
      summary: "Obtener usuario por ID (sin validación UUID)",
      parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
      responses: { "200": { description: "Usuario" } },
    },
  },
  "/api/ex03/demo": {
    get: {
      tags: ["03 — Generic Repository (Ejercicio)"],
      summary: "Demo del repositorio duplicado",
      description: "❌ UserRepository y ProductRepository son clases separadas e idénticas, todo `any`.",
      responses: { "200": { description: "Users y products del repositorio sin genéricos" } },
    },
  },
};

// ─── Paths para SOLUCIONES (puerto 4001) ───
const solutionPaths = {
  "/api/sol01/users": {
    post: {
      tags: ["01 — Request/Response (Solución)"],
      summary: "✅ Crear usuario con Request<{}, ApiResponse, CreateDTO<User>>",
      description:
        "Body tipado como CreateDTO<User> = Omit<User, keyof BaseEntity>. " +
        "Si se envía un campo inválido como 'edad', TS lo detecta en compilación.",
      requestBody: {
        required: true,
        content: { "application/json": { schema: { $ref: "#/components/schemas/CreateUser" } } },
      },
      responses: {
        "201": {
          description: "Usuario creado (tipado como ApiResponse<User>)",
          content: { "application/json": { schema: { $ref: "#/components/schemas/ApiResponse" } } },
        },
      },
    },
    get: {
      tags: ["01 — Request/Response (Solución)"],
      summary: "✅ Listar usuarios con query tipado",
      description: "Query tipado como ListUsersQuery. Autocompletado de page, limit, rol, sortBy, sortOrder.",
      parameters: [
        { name: "page", in: "query", schema: { type: "string", default: "1" } },
        { name: "limit", in: "query", schema: { type: "string", default: "10" } },
        { name: "rol", in: "query", schema: { type: "string", enum: ["admin", "editor", "viewer"] } },
        { name: "sortBy", in: "query", schema: { type: "string" } },
        { name: "sortOrder", in: "query", schema: { type: "string", enum: ["asc", "desc"] } },
      ],
      responses: {
        "200": { description: "Lista paginada tipada como ApiResponse<User[]>" },
      },
    },
  },
  "/api/sol01/users/{id}": {
    get: {
      tags: ["01 — Request/Response (Solución)"],
      summary: "✅ Obtener usuario con params tipados como { id: string }",
      parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
      responses: {
        "200": { description: "Usuario encontrado" },
        "404": { description: "NotFound tipado" },
      },
    },
    put: {
      tags: ["01 — Request/Response (Solución)"],
      summary: "✅ Actualizar usuario con UpdateDTO<User> (Partial)",
      parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
      requestBody: {
        content: { "application/json": { schema: { $ref: "#/components/schemas/UpdateUser" } } },
      },
      responses: { "200": { description: "Usuario actualizado" } },
    },
  },
  "/api/sol01/profile": {
    get: {
      tags: ["01 — Request/Response (Solución)"],
      summary: "✅ Perfil con res.locals tipado (Declaration Merging)",
      description: "Demuestra cómo tipar res.locals para que el middleware de auth pase datos tipados.",
      responses: {
        "200": { description: "Perfil del usuario autenticado" },
        "401": { description: "No autenticado" },
      },
    },
  },
  "/api/sol01/products": {
    post: {
      tags: ["01 — Request/Response (Solución)"],
      summary: "✅ Crear producto con CreateDTO<Product>",
      requestBody: {
        required: true,
        content: { "application/json": { schema: { $ref: "#/components/schemas/CreateProduct" } } },
      },
      responses: { "201": { description: "Producto creado tipado" } },
    },
    get: {
      tags: ["01 — Request/Response (Solución)"],
      summary: "✅ Listar productos con ListProductsQuery",
      parameters: [
        { name: "categoria", in: "query", schema: { type: "string" } },
        { name: "minPrecio", in: "query", schema: { type: "string" } },
        { name: "maxPrecio", in: "query", schema: { type: "string" } },
      ],
      responses: { "200": { description: "Lista de productos" } },
    },
  },
  "/api/sol02/users": {
    post: {
      tags: ["02 — Validation Middleware (Solución)"],
      summary: "✅ Crear usuario validado con Zod + z.infer",
      description:
        "Usa createUserSchema de Zod. El tipo CreateUserInput se infiere del schema. " +
        "Si falla la validación, retorna errores detallados por campo.",
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/CreateUser" },
            examples: {
              valido: {
                summary: "Datos válidos",
                value: { nombre: "Jorge López", email: "jlopez@test.com", password: "SecurePass456" },
              },
              invalido: {
                summary: "Datos inválidos (probar errores)",
                value: { nombre: "A", email: "no-es-email", password: "corto" },
              },
            },
          },
        },
      },
      responses: {
        "201": { description: "Usuario creado con tipos inferidos de Zod" },
        "400": {
          description: "Error de validación con detalles por campo",
          content: { "application/json": { schema: { $ref: "#/components/schemas/ValidationErrorResponse" } } },
        },
      },
    },
    get: {
      tags: ["02 — Validation Middleware (Solución)"],
      summary: "✅ Listar usuarios con query coercionado por Zod",
      description: "z.coerce.number() convierte '10' → 10. Defaults aplicados automáticamente.",
      parameters: [
        { name: "page", in: "query", schema: { type: "string", default: "1" } },
        { name: "limit", in: "query", schema: { type: "string", default: "10" } },
        { name: "rol", in: "query", schema: { type: "string", enum: ["admin", "editor", "viewer"] } },
      ],
      responses: { "200": { description: "Lista paginada" } },
    },
  },
  "/api/sol02/users/{id}": {
    get: {
      tags: ["02 — Validation Middleware (Solución)"],
      summary: "✅ Obtener usuario con UUID validado por Zod",
      description: "El param :id se valida como UUID. Si no es válido, retorna 400.",
      parameters: [
        { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } },
      ],
      responses: {
        "200": { description: "Usuario encontrado" },
        "400": { description: "ID no es UUID válido" },
      },
    },
    put: {
      tags: ["02 — Validation Middleware (Solución)"],
      summary: "✅ Actualizar usuario con doble validación (params + body)",
      parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
      requestBody: {
        content: { "application/json": { schema: { $ref: "#/components/schemas/UpdateUser" } } },
      },
      responses: {
        "200": { description: "Usuario actualizado" },
        "400": { description: "Validación fallida" },
      },
    },
  },
  "/api/sol03/users": {
    get: {
      tags: ["03 — Generic Repository (Solución)"],
      summary: "✅ Listar usuarios desde Repository<User>",
      description:
        "Un solo Repository<T extends BaseEntity> sirve para cualquier entidad. " +
        "Incluye soft delete, paginación, y audit fields automáticos.",
      responses: {
        "200": {
          description: "PaginatedResult<User> con audit fields",
          content: { "application/json": { schema: { $ref: "#/components/schemas/PaginatedResult" } } },
        },
      },
    },
  },
  "/api/sol03/products": {
    get: {
      tags: ["03 — Generic Repository (Solución)"],
      summary: "✅ Listar productos desde Repository<Product>",
      description: "Misma clase Repository, diferente tipo genérico. 0 duplicación de código.",
      responses: {
        "200": { description: "PaginatedResult<Product>" },
      },
    },
  },
  "/api/sol04/error/not-found": {
    get: {
      tags: ["04 — Error Handling (Solución)"],
      summary: "✅ Probar NotFoundError (404)",
      description: "Lanza NotFoundError → el globalErrorHandler lo captura con instanceof y retorna 404.",
      responses: {
        "404": {
          description: "Error tipado con code, message",
          content: {
            "application/json": {
              example: { ok: false, error: { code: "NOT_FOUND", message: "Recurso de prueba no encontrado" } },
            },
          },
        },
      },
    },
  },
  "/api/sol04/error/custom": {
    get: {
      tags: ["04 — Error Handling (Solución)"],
      summary: "✅ Probar AppError custom (422)",
      description: "Lanza AppError con statusCode, code y details personalizados.",
      responses: {
        "422": {
          description: "Error custom con details",
          content: {
            "application/json": {
              example: {
                ok: false,
                error: { code: "CUSTOM_ERROR", message: "Error personalizado de prueba", details: { hint: "esto es un detalle" } },
              },
            },
          },
        },
      },
    },
  },
  "/api/sol04/error/unhandled": {
    get: {
      tags: ["04 — Error Handling (Solución)"],
      summary: "✅ Probar error no controlado (500)",
      description: "Lanza un Error genérico → el globalErrorHandler lo captura como 500 Internal Error.",
      responses: {
        "500": {
          description: "Error interno (sin exponer detalles en producción)",
        },
      },
    },
  },
};

// ─── Configuración para ejercicios (puerto 4000) ───
export function createExerciseSwaggerSpec(): object {
  return {
    ...baseDefinition,
    info: {
      ...baseDefinition.info,
      title: "TypeScript Exercises — API (sin tipado)",
      description: "❌ Endpoints con tipado incorrecto. Corrige los archivos en src/exercises/.",
    },
    paths: exercisePaths,
  };
}

// ─── Configuración para soluciones (puerto 4001) ───
export function createSolutionSwaggerSpec(): object {
  return {
    ...baseDefinition,
    info: {
      ...baseDefinition.info,
      title: "TypeScript Solutions — API (tipado completo)",
      description: "✅ Endpoints con tipado correcto. Consulta src/solutions/ para ver el código.",
    },
    paths: solutionPaths,
  };
}
