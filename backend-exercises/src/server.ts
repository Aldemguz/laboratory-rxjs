/**
 * ═══════════════════════════════════════════════════════════════════
 * SERVER — Versión Ejercicios (código con errores de tipado)
 * ═══════════════════════════════════════════════════════════════════
 *
 * Ejecutar: npm run dev
 *
 * Este servidor usa los ejercicios (sin tipar).
 * Los estudiantes deben corregir los archivos en src/exercises/.
 */
import express from "express";
import swaggerUi from "swagger-ui-express";
import exerciseController from "./exercises/01-request-response/controller";
import exerciseValidation from "./exercises/02-validation-middleware/middleware";
import {
  errorHandler as exerciseErrorHandler,
  notFoundHandler as exerciseNotFoundHandler,
} from "./exercises/04-error-handling/errorHandler";
import { createExerciseSwaggerSpec } from "./swagger";

const app = express();
const PORT = process.env.PORT || 4000;

app.use(express.json());

// ─── Swagger UI ───
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(createExerciseSwaggerSpec(), {
  customCss: ".swagger-ui .topbar { display: none }",
  customSiteTitle: "TS Exercises API",
}));

// ─── Rutas de ejercicios ───
app.use("/api/ex01", exerciseController);
app.use("/api/ex02", exerciseValidation);

// Ruta de prueba para el repositorio (ejercicio 03)
app.get("/api/ex03/demo", (_req, res) => {
  const { userRepo, productRepo } = require("./exercises/03-generic-repository/repository");

  userRepo.create({ nombre: "Test", email: "test@test.com" });
  productRepo.create({ nombre: "Laptop" });

  res.json({
    users: userRepo.findAll(),
    products: productRepo.findAll(),
  });
});

// ─── Error handlers ───
app.use(exerciseNotFoundHandler);
app.use(exerciseErrorHandler);

app.listen(PORT, () => {
  console.log(`\n🔧 TypeScript Backend Exercises`);
  console.log(`   Server running on http://localhost:${PORT}`);
  console.log(`\n📝 Endpoints de ejercicios:`);
  console.log(`   POST /api/ex01/users      → 01-request-response`);
  console.log(`   GET  /api/ex01/users       → 01-request-response`);
  console.log(`   POST /api/ex02/users      → 02-validation-middleware`);
  console.log(`   GET  /api/ex02/users       → 02-validation-middleware`);
  console.log(`   GET  /api/ex03/demo        → 03-generic-repository`);
  console.log(`\n📖 Swagger UI: http://localhost:${PORT}/api-docs`);
  console.log(`\n   Corrige los archivos en src/exercises/ para resolver los ejercicios.\n`);
});

export default app;
