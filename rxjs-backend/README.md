# RxJS Backend — Ejercicios y Soluciones

Backend práctico con Express + TypeScript para aprender RxJS con ejercicios reales.

## Instalación

```bash
cd rxjs-backend
npm install
```

## Uso

```bash
# Servidor de ejercicios (código con problemas) — puerto 4000
npm run dev

# Servidor de soluciones (código correcto) — puerto 4001
npm run dev:solutions

# Verificar tipos
npm run typecheck
```

- **Swagger Ejercicios:** http://localhost:4000/api-docs
- **Swagger Soluciones:** http://localhost:4001/api-docs

## Estructura

```
src/
├── exercises/                    ← Código con problemas (Promise, setInterval, sin RxJS)
│   ├── 01-observables/           Observable fundamentals
│   ├── 02-subjects/              Subject, BehaviorSubject, ReplaySubject
│   ├── 03-transformation/        map, mergeMap, switchMap, concatMap
│   ├── 04-filtering/             filter, take, distinctUntilChanged
│   ├── 05-combination/           forkJoin, merge, zip, concat
│   ├── 06-error-handling/        retry, catchError, finalize
│   ├── 07-sse-streams/           Server-Sent Events + share()
│   ├── 08-rate-limiting/         throttleTime, bufferTime, auditTime
│   ├── 09-reactive-store/        BehaviorSubject como store
│   └── 10-patterns/              Cache, polling, circuit breaker
│
├── solutions/                    ← Código corregido con RxJS (comentado paso a paso)
│   └── (misma estructura)
│
├── server.ts                     ← Servidor ejercicios (puerto 4000)
├── server-solutions.ts           ← Servidor soluciones (puerto 4001)
└── swagger.ts                    ← OpenAPI specs
```

## Tópicos y Endpoints

| # | Tópico | Prefix Ejercicio | Prefix Solución |
|---|--------|-----------------|-----------------|
| 01 | Observables | `/api/ex01` | `/api/sol01` |
| 02 | Subjects | `/api/ex02` | `/api/sol02` |
| 03 | Transformation | `/api/ex03` | `/api/sol03` |
| 04 | Filtering | `/api/ex04` | `/api/sol04` |
| 05 | Combination | `/api/ex05` | `/api/sol05` |
| 06 | Error Handling | `/api/ex06` | `/api/sol06` |
| 07 | SSE Streams | `/api/ex07` | `/api/sol07` |
| 08 | Rate Limiting | `/api/ex08` | `/api/sol08` |
| 09 | Reactive Store | `/api/ex09` | `/api/sol09` |
| 10 | Patterns | `/api/ex10` | `/api/sol10` |

---

## Tips para Entrevista — RxJS

### 01 · Observable Fundamentals

**Qué es:** Un Observable es un productor **lazy** de valores. No emite nada hasta que alguien se suscribe (`.subscribe()`).

**Diferencia con Promise:**
| | Promise | Observable |
|---|---------|-----------|
| Valores | 1 solo | 0, 1 o N |
| Ejecución | Eager (inmediata) | Lazy (al suscribirse) |
| Cancelación | No | Sí (`unsubscribe()`) |
| Composición | `.then().catch()` | `.pipe(op1, op2, ...)` |

**Funciones de creación clave:**
- `of(value)` → emite UN valor y completa
- `from(array | promise | iterable)` → emite cada elemento
- `interval(ms)` → emite 0, 1, 2, ... cada ms
- `new Observable(subscriber => { ... return cleanup })` → control total

**Frase para entrevista:**
> "Un Observable es como una función que puede retornar múltiples valores a lo largo del tiempo. Es lazy, cancelable y componible a través de operadores."

---

### 02 · Subjects

**Qué es:** Un Subject es Observable **Y** Observer al mismo tiempo. Puede emitir valores (`.next()`) y múltiples suscriptores los reciben (multicast).

**Los 4 tipos:**

| Subject | Valor inicial | Al suscribirse | Caso de uso |
|---------|:---:|---|---|
| `Subject` | No | Nada | Event bus, notificaciones |
| `BehaviorSubject` | Sí | Emite el último valor | Estado actual, config |
| `ReplaySubject(N)` | No | Repite últimos N | Historial, chat |
| `AsyncSubject` | No | Solo el último al completar | Resultado final |

**Frase para entrevista:**
> "BehaviorSubject siempre tiene un valor actual — perfecto para representar estado. Subject es para eventos donde no importa el pasado. ReplaySubject cuando necesitas que nuevos suscriptores reciban historial."

---

### 03 · Operadores de Transformación (los más preguntados)

**Los 4 flattening operators:**

| Operador | Comportamiento | Caso de uso |
|----------|---------------|-------------|
| `mergeMap` | Ejecuta TODAS en paralelo | Fetch múltiples recursos |
| `switchMap` | **Cancela la anterior** al llegar nueva | Búsqueda/autocomplete |
| `concatMap` | Ejecuta una a la vez, **en orden** | Cola de tareas |
| `exhaustMap` | **Ignora nuevas** mientras procesa | Botón submit (anti doble-click) |

**Regla mnemotécnica:**
- **merge** = "haz todo a la vez"
- **switch** = "cambia al nuevo, olvida el viejo"
- **concat** = "uno después del otro"
- **exhaust** = "estoy ocupado, ignórame"

**Frase para entrevista:**
> "En un autocomplete uso switchMap porque cancela la búsqueda anterior. En un submit uso exhaustMap para prevenir doble-click. En fetch paralelo uso mergeMap. En una cola de procesamiento uso concatMap."

---

### 04 · Operadores de Filtrado

**Operadores clave:**
- `filter(predicate)` — solo deja pasar los que cumplan
- `take(N)` — toma N valores y completa
- `skip(N)` — ignora los primeros N
- `first()` — toma el primero y completa (= `take(1)`)
- `distinctUntilChanged()` — ignora si es igual al anterior
- `debounceTime(ms)` — espera ms de silencio, emite el último
- `takeUntil(notifier$)` — emite hasta que otro Observable emita

**Frase para entrevista:**
> "distinctUntilChanged evita procesar valores repetidos consecutivos. debounceTime espera a que el usuario deje de escribir. takeUntil es el patrón estándar para cancelar suscripciones en Angular (con un destroy$ Subject)."

---

### 05 · Operadores de Combinación

| Operador | Comportamiento | Caso de uso |
|----------|---------------|-------------|
| `forkJoin` | Espera que **TODOS** completen, emite array/objeto | Dashboard (cargar todo) |
| `combineLatest` | Emite cada vez que **cualquiera** emite (con últimos) | Formulario reactivo |
| `merge` | Mezcla N streams en uno | Combinar logs/eventos |
| `zip` | Empareja **1:1** de cada fuente | Sincronizar dos fuentes |
| `concat` | Ejecuta en **serie** (espera complete) | Pipeline secuencial |

**Frase para entrevista:**
> "forkJoin es como Promise.all pero cancelable. combineLatest emite cuando cualquier fuente cambia — ideal para formularios dependientes. merge mezcla streams sin importar el orden."

---

### 06 · Error Handling

**Operadores clave:**
- `catchError(err => of(fallback))` — captura error, retorna Observable alternativo
- `retry({ count: 3, delay: 1000 })` — reintenta N veces
- `finalize(() => cleanup())` — se ejecuta SIEMPRE (éxito, error, o unsubscribe)

**Regla de oro:** Un error en un Observable lo **MATA**. `catchError` lo "resucita" retornando un nuevo Observable.

**Patrón retry + fallback:**
```typescript
from(apiCall()).pipe(
  retry({ count: 3, delay: 1000 }),
  catchError(() => of(fallbackData))
)
```

**Frase para entrevista:**
> "catchError captura el error y retorna un Observable alternativo — el suscriptor ni se entera del fallo. retry re-suscribe al Observable fuente automáticamente. finalize garantiza limpieza de recursos como un bloque finally."

---

### 07 · SSE Streams y share()

**Concepto:** `share()` convierte un **cold** Observable en **hot**. Un solo source alimenta a múltiples suscriptores.

**Cold vs Hot:**
- **Cold:** Cada `.subscribe()` crea una nueva ejecución (como una función)
- **Hot:** Todos los suscriptores comparten la misma ejecución (como un EventEmitter)

**Sin share:** 10 clientes SSE = 10 intervals independientes (desperdicio)
**Con share:** 10 clientes SSE = 1 interval compartido (eficiente)

**shareReplay(1):** Además reproduce el último valor a nuevos suscriptores.

**Frase para entrevista:**
> "Un Observable es cold por defecto — cada suscripción ejecuta el productor de nuevo. share() lo convierte en hot: una sola ejecución compartida. shareReplay además cachea el último valor para suscriptores tardíos."

---

### 08 · Rate Limiting / Backpressure

| Operador | Emite | Cuándo | Caso de uso |
|----------|-------|--------|-------------|
| `throttleTime(ms)` | El **primero** | Ignora por ms | Rate limit, scroll |
| `debounceTime(ms)` | El **último** | Después de ms de silencio | Búsqueda, auto-save |
| `auditTime(ms)` | El **último** | Desde la primera emisión | Tracking, métricas |
| `sampleTime(ms)` | El **último** | A intervalos fijos | Muestreo periódico |
| `bufferTime(ms)` | **Array** de todos | Cada ms | Batch processing |

**Diferencia clave throttle vs debounce:**
- **throttle:** "Hazlo ya, pero no más de 1 por segundo" (leading edge)
- **debounce:** "Espera a que pare de escribir" (trailing edge)

**Frase para entrevista:**
> "throttleTime para rate limiting — deja pasar el primero e ignora el resto por N ms. debounceTime para búsqueda — espera que el usuario deje de escribir. bufferTime para batch processing — agrupa eventos en lotes."

---

### 09 · Reactive Store (BehaviorSubject)

**Patrón:**
1. Estado inicial → `new BehaviorSubject<State>(initial)`
2. Mutación → `store$.next(newState)` (siempre **inmutable**)
3. Lectura → `store$.getValue()` (sincrónico) o `store$.subscribe()` (reactivo)

**Regla de inmutabilidad:** Siempre crear un NUEVO objeto/array con `...spread` o `.map()`. Si mutas el existente, `distinctUntilChanged` no detecta cambios.

**scan() = reduce reactivo:** Acumula valores como `Array.reduce`, pero emite en cada paso. Perfecto para historial de acciones (patrón Redux).

**Frase para entrevista:**
> "BehaviorSubject como store es el fundamento de NgRx y servicios reactivos en Angular. Siempre emito un nuevo estado inmutable con next(). Los suscriptores reciben el estado actual al conectarse y cada cambio posterior."

---

### 10 · Patrones del Mundo Real

**Cache con TTL:**
```typescript
const data$ = from(fetch()).pipe(
  shareReplay({ bufferSize: 1, refCount: true })
);
// Todos los suscriptores comparten UN fetch. refCount limpia al desuscribirse.
```

**Polling reactivo:**
```typescript
interval(5000).pipe(
  switchMap(() => from(fetchStatus())),  // cancela fetch anterior si tarda >5s
  takeUntil(stop$)                       // para de pollear cuando stop$ emita
)
```

**Anti doble-click (exhaustMap):**
```typescript
submitClick$.pipe(
  exhaustMap(() => from(saveToApi())),  // ignora clicks mientras guarda
)
```

**Circuit Breaker:**
Estados: CLOSED → OPEN → HALF_OPEN
- **CLOSED:** pasan peticiones. N fallos seguidos → OPEN
- **OPEN:** rechaza todo. Después de cooldown → HALF_OPEN
- **HALF_OPEN:** permite UNA prueba. Éxito → CLOSED. Fallo → OPEN

**Frase para entrevista:**
> "shareReplay con refCount es mi patrón favorito para cache — comparte la petición entre suscriptores y limpia cuando nadie escucha. Para polling uso interval + switchMap + takeUntil. exhaustMap previene doble-submit de forma elegante."

---

### Frase comodín para la entrevista

> *"RxJS trata todo como un stream de datos a lo largo del tiempo. La clave es elegir el operador correcto: switchMap para cancelar lo anterior, mergeMap para paralelizar, concatMap para orden, exhaustMap para ignorar. Los Observables son lazy y cancelables — a diferencia de Promises. Y con pipe() componemos operadores de forma declarativa, lo que hace el código más predecible y testeable."*
