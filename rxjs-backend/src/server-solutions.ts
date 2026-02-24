/**
 * ═══════════════════════════════════════════════════════════════════
 * SERVIDOR DE SOLUCIONES — RxJS Backend
 * ═══════════════════════════════════════════════════════════════════
 *
 * Ejecuta las soluciones (código correcto con RxJS).
 *
 * npm run dev:solutions → http://localhost:4001
 * Swagger UI → http://localhost:4001/api-docs
 * ═══════════════════════════════════════════════════════════════════
 */
import express from "express";
import swaggerUi from "swagger-ui-express";
import { solutionSwaggerSpec } from "./swagger";

import sol01 from "./solutions/01-observables/basics";
import sol02 from "./solutions/02-subjects/subjects";
import sol03 from "./solutions/03-transformation/operators";
import sol04 from "./solutions/04-filtering/operators";
import sol05 from "./solutions/05-combination/operators";
import sol06 from "./solutions/06-error-handling/errors";
import sol07 from "./solutions/07-sse-streams/streams";
import sol08 from "./solutions/08-rate-limiting/limiter";
import sol09 from "./solutions/09-reactive-store/store";
import sol10 from "./solutions/10-patterns/patterns";

const app = express();
app.use(express.json());

// ─── Swagger ───
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(solutionSwaggerSpec));

// ─── Rutas de soluciones ───
app.use("/api/sol01", sol01);   // Observables
app.use("/api/sol02", sol02);   // Subjects
app.use("/api/sol03", sol03);   // Transformation
app.use("/api/sol04", sol04);   // Filtering
app.use("/api/sol05", sol05);   // Combination
app.use("/api/sol06", sol06);   // Error Handling
app.use("/api/sol07", sol07);   // SSE Streams
app.use("/api/sol08", sol08);   // Rate Limiting
app.use("/api/sol09", sol09);   // Reactive Store
app.use("/api/sol10", sol10);   // Patterns

const PORT = 4001;
app.listen(PORT, () => {
  console.log(`
╔══════════════════════════════════════════════════════════════╗
║  ✅ RxJS Backend — SOLUCIONES (código correcto con RxJS)     ║
║  📡  http://localhost:${PORT}                                  ║
║  📖  Swagger UI: http://localhost:${PORT}/api-docs              ║
╚══════════════════════════════════════════════════════════════╝

Rutas disponibles:
   /api/sol01/*  → 01-Observables (of, from, interval, pipe)
   /api/sol02/*  → 02-Subjects (Subject, BehaviorSubject, ReplaySubject)
   /api/sol03/*  → 03-Transformation (mergeMap, switchMap, concatMap)
   /api/sol04/*  → 04-Filtering (filter, take, distinctUntilChanged)
   /api/sol05/*  → 05-Combination (forkJoin, merge, zip, concat)
   /api/sol06/*  → 06-Error Handling (retry, catchError, finalize)
   /api/sol07/*  → 07-SSE Streams (share, Subject, interval)
   /api/sol08/*  → 08-Rate Limiting (throttle, buffer, auditTime)
   /api/sol09/*  → 09-Reactive Store (BehaviorSubject, scan)
   /api/sol10/*  → 10-Patterns (shareReplay, exhaustMap, circuit breaker)

   Compara con src/exercises/ para ver las diferencias.
  `);
});
