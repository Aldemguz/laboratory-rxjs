/**
 * ═══════════════════════════════════════════════════════════════════
 * SERVER — Versión Soluciones (código completamente tipado)
 * ═══════════════════════════════════════════════════════════════════
 *
 * Ejecutar: npm run dev:solutions
 *
 * Este servidor usa las soluciones para demostrar el tipado correcto.
 */
import express from "express";
import swaggerUi from "swagger-ui-express";
import solutionController from "./solutions/01-request-response/controller";
import solutionValidation from "./solutions/02-validation-middleware/middleware";
import { Repository } from "./solutions/03-generic-repository/repository";
import {
  globalErrorHandler,
  notFoundHandler,
  asyncHandler,
  NotFoundError,
  AppError,
} from "./solutions/04-error-handling/errorHandler";
import { User, Product, ApiResponse } from "./models";
import { createSolutionSwaggerSpec } from "./swagger";

const app = express();
const PORT = process.env.PORT || 4001;

app.use(express.json());

// ─── Swagger UI ───
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(createSolutionSwaggerSpec(), {
  customCss: ".swagger-ui .topbar { display: none }",
  customSiteTitle: "TS Solutions API",
}));

// ─── Rutas de soluciones ───
app.use("/api/sol01", solutionController);
app.use("/api/sol02", solutionValidation);

// ─── Demo del repositorio genérico (solución 03) ───
const userRepo = new Repository<User>();
const productRepo = new Repository<Product>();

// Seed data
userRepo.create({ nombre: "Linda Montoya", email: "lmontoya@test.com", password: "Pass123!", rol: "admin", activo: true });
userRepo.create({ nombre: "Jorge López", email: "jlopez@test.com", password: "Pass456!", rol: "editor", activo: true });
userRepo.create({ nombre: "Aldemaro Guzmán", email: "aguzman@test.com", password: "Pass789!", rol: "viewer", activo: true });

productRepo.create({ nombre: "Laptop Pro", precio: 1299.99, categoria: "electrónica", stock: 15, sku: "LAP-001" });
productRepo.create({ nombre: "Mouse Inalámbrico", precio: 29.99, categoria: "electrónica", stock: 120, sku: "MOU-001" });

app.get("/api/sol03/users", (_req, res) => {
  const result = userRepo.findAll({ page: 1, limit: 10 });
  const response: ApiResponse<typeof result> = { ok: true, data: result };
  res.json(response);
});

app.get("/api/sol03/products", (_req, res) => {
  const result = productRepo.findAll({ page: 1, limit: 10 });
  const response: ApiResponse<typeof result> = { ok: true, data: result };
  res.json(response);
});

// ─── Demo del error handling (solución 04) ───
app.get(
  "/api/sol04/error/not-found",
  asyncHandler(async (_req, _res) => {
    throw new NotFoundError("Recurso de prueba");
  })
);

app.get(
  "/api/sol04/error/custom",
  asyncHandler(async (_req, _res) => {
    throw new AppError("Error personalizado de prueba", 422, "CUSTOM_ERROR", true, { hint: "esto es un detalle" });
  })
);

app.get(
  "/api/sol04/error/unhandled",
  asyncHandler(async () => {
    throw new Error("Error no controlado de prueba");
  })
);

// ─── Error handlers (solución 04) ───
app.use(notFoundHandler);
app.use(globalErrorHandler);

app.listen(PORT, () => {
  console.log(`\n✅ TypeScript Backend Solutions`);
  console.log(`   Server running on http://localhost:${PORT}`);
  console.log(`\n📗 Endpoints de soluciones:`);
  console.log(`   POST /api/sol01/users       → 01-request-response (tipado)`);
  console.log(`   GET  /api/sol01/users        → 01-request-response (tipado)`);
  console.log(`   POST /api/sol02/users       → 02-validation (Zod + tipado)`);
  console.log(`   GET  /api/sol02/users        → 02-validation (Zod + tipado)`);
  console.log(`   GET  /api/sol03/users        → 03-generic-repository`);
  console.log(`   GET  /api/sol03/products     → 03-generic-repository`);
  console.log(`   GET  /api/sol04/error/*      → 04-error-handling`);
  console.log(`\n📖 Swagger UI: http://localhost:${PORT}/api-docs`);
  console.log(`\n   Compara con src/exercises/ para ver las diferencias.\n`);
});

export default app;
