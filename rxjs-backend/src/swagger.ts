/**
 * Swagger / OpenAPI specs for RxJS Backend
 */

const commonPaths = {
  "/users": {
    get: {
      summary: "Listar usuarios",
      responses: { "200": { description: "Lista de usuarios" } },
    },
    post: {
      summary: "Crear usuario",
      requestBody: {
        content: {
          "application/json": {
            schema: {
              type: "object",
              properties: {
                nombre: { type: "string", example: "Linda Montoya" },
                email: { type: "string", example: "lmontoya@test.com" },
              },
            },
          },
        },
      },
      responses: { "201": { description: "Usuario creado" } },
    },
  },
};

export const exerciseSwaggerSpec = {
  openapi: "3.0.3",
  info: {
    title: "RxJS Backend — Ejercicios",
    version: "1.0.0",
    description: "Endpoints con problemas para resolver usando RxJS. Compara con las soluciones.",
  },
  servers: [{ url: "http://localhost:4000" }],
  tags: [
    { name: "01-Observables", description: "Fundamentos: of, from, new Observable, interval" },
    { name: "02-Subjects", description: "Subject, BehaviorSubject, ReplaySubject" },
    { name: "03-Transformation", description: "map, mergeMap, switchMap, concatMap" },
    { name: "04-Filtering", description: "filter, take, skip, distinctUntilChanged" },
    { name: "05-Combination", description: "forkJoin, merge, zip, concat" },
    { name: "06-Error Handling", description: "retry, catchError, finalize" },
    { name: "07-SSE Streams", description: "Server-Sent Events con share()" },
    { name: "08-Rate Limiting", description: "throttleTime, bufferTime, auditTime" },
    { name: "09-Reactive Store", description: "BehaviorSubject como store" },
    { name: "10-Patterns", description: "Cache, polling, exhaustMap, circuit breaker" },
  ],
  paths: {
    "/api/ex01/users": {
      get: { tags: ["01-Observables"], summary: "Listar usuarios (Promise, no Observable)", responses: { "200": { description: "Lista" } } },
    },
    "/api/ex01/users/{id}": {
      get: { tags: ["01-Observables"], summary: "Obtener usuario por ID (callback)", parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }], responses: { "200": { description: "Usuario" } } },
    },
    "/api/ex01/countdown": {
      get: { tags: ["01-Observables"], summary: "Countdown SSE (setInterval)", responses: { "200": { description: "SSE stream" } } },
    },
    "/api/ex01/transform": {
      get: { tags: ["01-Observables"], summary: "Transformar datos (sin pipe)", responses: { "200": { description: "Datos transformados" } } },
    },
    "/api/ex02/notifications": {
      post: {
        tags: ["02-Subjects"],
        summary: "Crear notificación",
        requestBody: { content: { "application/json": { schema: { type: "object", properties: { message: { type: "string", example: "Hola mundo" } } } } } },
        responses: { "201": { description: "Notificación creada" } },
      },
      get: { tags: ["02-Subjects"], summary: "Listar notificaciones", responses: { "200": { description: "Lista" } } },
    },
    "/api/ex02/notifications/stream": {
      get: { tags: ["02-Subjects"], summary: "Stream SSE de notificaciones", responses: { "200": { description: "SSE stream" } } },
    },
    "/api/ex02/status": {
      get: { tags: ["02-Subjects"], summary: "Estado del sistema", responses: { "200": { description: "Estado" } } },
    },
    "/api/ex02/notifications/history": {
      get: { tags: ["02-Subjects"], summary: "Historial reciente", parameters: [{ name: "limit", in: "query", schema: { type: "integer", default: 5 } }], responses: { "200": { description: "Historial" } } },
    },
    "/api/ex03/users-with-posts": {
      get: { tags: ["03-Transformation"], summary: "Usuarios con posts (secuencial)", responses: { "200": { description: "Datos" } } },
    },
    "/api/ex03/search": {
      get: { tags: ["03-Transformation"], summary: "Buscar usuarios", parameters: [{ name: "q", in: "query", schema: { type: "string" } }], responses: { "200": { description: "Resultados" } } },
    },
    "/api/ex03/transform-pipeline": {
      get: { tags: ["03-Transformation"], summary: "Pipeline de transformación", responses: { "200": { description: "Datos transformados" } } },
    },
    "/api/ex03/process-queue": {
      post: {
        tags: ["03-Transformation"],
        summary: "Procesar cola de tareas",
        requestBody: { content: { "application/json": { schema: { type: "object", properties: { tasks: { type: "array", items: { type: "string" }, example: ["task1", "task2", "task3"] } } } } } },
        responses: { "200": { description: "Resultados" } },
      },
    },
    "/api/ex04/events": {
      post: {
        tags: ["04-Filtering"],
        summary: "Crear evento",
        requestBody: { content: { "application/json": { schema: { type: "object", properties: { type: { type: "string", example: "click" }, value: { type: "string", example: "btn-submit" } } } } } },
        responses: { "201": { description: "Evento creado" } },
      },
      get: {
        tags: ["04-Filtering"],
        summary: "Listar eventos",
        parameters: [{ name: "type", in: "query", schema: { type: "string" } }, { name: "limit", in: "query", schema: { type: "integer", default: 100 } }],
        responses: { "200": { description: "Eventos" } },
      },
    },
    "/api/ex04/events/stream": {
      get: { tags: ["04-Filtering"], summary: "Stream SSE de eventos", parameters: [{ name: "limit", in: "query", schema: { type: "integer", default: 10 } }], responses: { "200": { description: "SSE stream" } } },
    },
    "/api/ex04/events/paginated": {
      get: { tags: ["04-Filtering"], summary: "Eventos paginados", parameters: [{ name: "page", in: "query", schema: { type: "integer", default: 1 } }, { name: "limit", in: "query", schema: { type: "integer", default: 5 } }], responses: { "200": { description: "Eventos paginados" } } },
    },
    "/api/ex05/dashboard": {
      get: { tags: ["05-Combination"], summary: "Dashboard (Promise.all)", responses: { "200": { description: "Dashboard data" } } },
    },
    "/api/ex05/all-events": {
      get: { tags: ["05-Combination"], summary: "Todos los eventos (un stream)", responses: { "200": { description: "SSE stream" } } },
    },
    "/api/ex05/paired-data": {
      get: { tags: ["05-Combination"], summary: "Datos emparejados", responses: { "200": { description: "Datos" } } },
    },
    "/api/ex05/sequential-process": {
      get: { tags: ["05-Combination"], summary: "Proceso secuencial (orden no garantizado)", responses: { "200": { description: "Resultados" } } },
    },
    "/api/ex06/unreliable": {
      get: { tags: ["06-Error Handling"], summary: "API no confiable (sin retry)", responses: { "200": { description: "Datos" }, "500": { description: "Error" } } },
    },
    "/api/ex06/with-fallback": {
      get: { tags: ["06-Error Handling"], summary: "Sin fallback", responses: { "200": { description: "Datos" }, "500": { description: "Error" } } },
    },
    "/api/ex06/with-cleanup": {
      get: { tags: ["06-Error Handling"], summary: "Sin cleanup garantizado", responses: { "200": { description: "Datos" } } },
    },
    "/api/ex06/multiple": {
      get: { tags: ["06-Error Handling"], summary: "Múltiples llamadas (todo o nada)", responses: { "200": { description: "Datos" }, "500": { description: "Todo falló" } } },
    },
    "/api/ex07/prices": {
      get: { tags: ["07-SSE Streams"], summary: "Ticker de precios (setInterval)", responses: { "200": { description: "SSE stream" } } },
    },
    "/api/ex07/logs": {
      post: {
        tags: ["07-SSE Streams"],
        summary: "Crear log",
        requestBody: { content: { "application/json": { schema: { type: "object", properties: { level: { type: "string", example: "INFO" }, message: { type: "string", example: "Server started" } } } } } },
        responses: { "201": { description: "Log creado" } },
      },
    },
    "/api/ex07/logs/stream": {
      get: { tags: ["07-SSE Streams"], summary: "Stream de logs (polling)", responses: { "200": { description: "SSE stream" } } },
    },
    "/api/ex07/metrics": {
      get: { tags: ["07-SSE Streams"], summary: "Stream de métricas (no compartido)", responses: { "200": { description: "SSE stream" } } },
    },
    "/api/ex08/action": {
      post: {
        tags: ["08-Rate Limiting"],
        summary: "Acción sin throttle",
        requestBody: { content: { "application/json": { schema: { type: "object", properties: { action: { type: "string", example: "click" } } } } } },
        responses: { "200": { description: "Resultado" } },
      },
    },
    "/api/ex08/events/batch": {
      post: {
        tags: ["08-Rate Limiting"],
        summary: "Evento sin batching",
        requestBody: { content: { "application/json": { schema: { type: "object", properties: { type: { type: "string" }, data: { type: "string" } } } } } },
        responses: { "201": { description: "Evento" } },
      },
      get: { tags: ["08-Rate Limiting"], summary: "Ver buffer de eventos", responses: { "200": { description: "Buffer" } } },
    },
    "/api/ex08/firehose": {
      get: { tags: ["08-Rate Limiting"], summary: "Firehose sin backpressure", responses: { "200": { description: "SSE stream" } } },
    },
    "/api/ex08/limited": {
      get: { tags: ["08-Rate Limiting"], summary: "Endpoint sin rate limit", responses: { "200": { description: "Respuesta" } } },
    },
    "/api/ex09/users": {
      ...commonPaths["/users"],
      get: { ...commonPaths["/users"].get, tags: ["09-Reactive Store"] },
      post: { ...commonPaths["/users"].post, tags: ["09-Reactive Store"] },
    },
    "/api/ex09/users/{id}": {
      put: { tags: ["09-Reactive Store"], summary: "Actualizar usuario", parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }], responses: { "200": { description: "Usuario actualizado" } } },
      delete: { tags: ["09-Reactive Store"], summary: "Eliminar usuario", parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }], responses: { "200": { description: "Usuario eliminado" } } },
    },
    "/api/ex09/users/stream": {
      get: { tags: ["09-Reactive Store"], summary: "Stream de cambios (polling)", responses: { "200": { description: "SSE stream" } } },
    },
    "/api/ex10/cached-data": {
      get: { tags: ["10-Patterns"], summary: "Datos sin cache", responses: { "200": { description: "Datos" } } },
    },
    "/api/ex10/poll/status": {
      get: { tags: ["10-Patterns"], summary: "Polling con setInterval", responses: { "200": { description: "SSE stream" } } },
    },
    "/api/ex10/orders": {
      post: {
        tags: ["10-Patterns"],
        summary: "Crear pedido (sin dedup)",
        requestBody: { content: { "application/json": { schema: { type: "object", properties: { product: { type: "string", example: "Laptop" }, quantity: { type: "integer", example: 1 } } } } } },
        responses: { "200": { description: "Pedido" } },
      },
    },
    "/api/ex10/external-service": {
      get: { tags: ["10-Patterns"], summary: "Servicio externo (circuit breaker manual)", responses: { "200": { description: "Datos" }, "503": { description: "Circuito abierto" } } },
    },
    "/api/ex10/external-service/reset": {
      post: { tags: ["10-Patterns"], summary: "Resetear circuit breaker", responses: { "200": { description: "Reseteado" } } },
    },
  },
};

// Solution swagger — same structure, different prefix and descriptions
export const solutionSwaggerSpec = {
  ...exerciseSwaggerSpec,
  info: {
    title: "RxJS Backend — Soluciones",
    version: "1.0.0",
    description: "Endpoints resueltos con RxJS. Cada solución documenta qué se corrigió y por qué.",
  },
  servers: [{ url: "http://localhost:4001" }],
  paths: Object.fromEntries(
    Object.entries(exerciseSwaggerSpec.paths).map(([path, methods]) => [
      path.replace("/api/ex", "/api/sol"),
      methods,
    ])
  ),
};
