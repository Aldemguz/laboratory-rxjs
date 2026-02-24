/**
 * ═══════════════════════════════════════════════════════════════════
 * SERVIDOR DE EJERCICIOS — RxJS Backend
 * ═══════════════════════════════════════════════════════════════════
 *
 * Ejecuta los ejercicios (código con problemas).
 * Los estudiantes deben corregirlos usando RxJS.
 *
 * npm run dev → http://localhost:4000
 * Swagger UI → http://localhost:4000/api-docs
 * ═══════════════════════════════════════════════════════════════════
 */
import express from "express";
import swaggerUi from "swagger-ui-express";
import { exerciseSwaggerSpec } from "./swagger";

import ex01 from "./exercises/01-observables/basics";
import ex02 from "./exercises/02-subjects/subjects";
import ex03 from "./exercises/03-transformation/operators";
import ex04 from "./exercises/04-filtering/operators";
import ex05 from "./exercises/05-combination/operators";
import ex06 from "./exercises/06-error-handling/errors";
import ex07 from "./exercises/07-sse-streams/streams";
import ex08 from "./exercises/08-rate-limiting/limiter";
import ex09 from "./exercises/09-reactive-store/store";
import ex10 from "./exercises/10-patterns/patterns";

const app = express();
app.use(express.json());

// ─── Swagger ───
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(exerciseSwaggerSpec));

// ─── Rutas de ejercicios ───
app.use("/api/ex01", ex01);   // Observables
app.use("/api/ex02", ex02);   // Subjects
app.use("/api/ex03", ex03);   // Transformation
app.use("/api/ex04", ex04);   // Filtering
app.use("/api/ex05", ex05);   // Combination
app.use("/api/ex06", ex06);   // Error Handling
app.use("/api/ex07", ex07);   // SSE Streams
app.use("/api/ex08", ex08);   // Rate Limiting
app.use("/api/ex09", ex09);   // Reactive Store
app.use("/api/ex10", ex10);   // Patterns

const PORT = 4000;
app.listen(PORT, () => {
  console.log(`
╔══════════════════════════════════════════════════════════════╗
║  🏋️  RxJS Backend — EJERCICIOS (con problemas para resolver) ║
║  📡  http://localhost:${PORT}                                  ║
║  📖  Swagger UI: http://localhost:${PORT}/api-docs              ║
╚══════════════════════════════════════════════════════════════╝

Rutas disponibles:
   /api/ex01/*  → 01-Observables (fundamentals)
   /api/ex02/*  → 02-Subjects (event bus)
   /api/ex03/*  → 03-Transformation (map, mergeMap, etc.)
   /api/ex04/*  → 04-Filtering (filter, take, distinct)
   /api/ex05/*  → 05-Combination (forkJoin, merge, zip)
   /api/ex06/*  → 06-Error Handling (retry, catchError)
   /api/ex07/*  → 07-SSE Streams (real-time)
   /api/ex08/*  → 08-Rate Limiting (throttle, buffer)
   /api/ex09/*  → 09-Reactive Store (BehaviorSubject)
   /api/ex10/*  → 10-Patterns (cache, polling, circuit breaker)
  `);
});
