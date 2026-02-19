# 🎓 Proyecto de Aprendizaje: TypeScript + RxJS

## Estructura del Proyecto

```
typescript-rxjs-learn/
├── backend/          → Node.js + Express + TypeScript (fundamentos TS)
│   └── src/lessons/  → 12 lecciones ejecutables de TypeScript
├── frontend/         → Vite + TypeScript + RxJS (laboratorio interactivo)
│   └── src/sections/ → 8 secciones interactivas de RxJS
└── README.md
```

---

## 📘 PARTE 1: TypeScript (Backend)

### ¿Qué es TypeScript?
TypeScript es un **superset de JavaScript** que agrega tipado estático opcional.
Esto significa que TODO código JS válido es código TS válido, pero TS agrega:
- **Tipos estáticos**: detectar errores en tiempo de compilación, no en runtime
- **Interfaces y tipos**: contratos para la forma de los datos
- **Generics**: código reutilizable con tipos flexibles
- **Enums**: conjuntos de constantes con nombre
- **Decoradores**: metaprogramación (usado mucho en Angular/NestJS)
- **Utility Types**: tipos derivados de otros tipos

### Temas cubiertos en el backend:
1. **Tipos básicos**: string, number, boolean, array, tuple, any, unknown, never, void
2. **Interfaces vs Types**: cuándo usar cada uno
3. **Generics**: funciones, clases e interfaces genéricas
4. **Enums**: numéricos, string, const enums
5. **Union & Intersection Types**: combinar tipos
6. **Type Guards**: narrowing de tipos en runtime
7. **Utility Types**: Partial, Required, Pick, Omit, Record, Readonly, etc.
8. **Mapped Types & Conditional Types**: tipos avanzados
9. **Decoradores**: class, method, property, parameter decorators
10. **Módulos y Namespaces**: organización del código
11. **Clases avanzadas**: abstract, implements, access modifiers
12. **Tipos literales y template literal types**
13. **Assertion functions y type predicates**
14. **Overloads de funciones**

---

## 📗 PARTE 2: RxJS (Frontend Angular)

### ¿Qué es RxJS?
RxJS (Reactive Extensions for JavaScript) es una librería para **programación reactiva**
usando **Observables**. Permite componer programas asíncronos y basados en eventos
usando secuencias de observables.

### Conceptos clave:
- **Observable**: representa una colección de valores futuros o eventos
- **Observer**: consumidor de valores entregados por un Observable
- **Subscription**: ejecución de un Observable (como un addEventListener)
- **Subject**: Observable especial que permite multicasting
- **Operators**: funciones puras para transformar, filtrar, combinar streams
- **Scheduler**: controla la concurrencia

### Temas cubiertos en el frontend:
1. **Observables básicos**: crear, suscribir, completar
2. **Subjects**: Subject, BehaviorSubject, ReplaySubject, AsyncSubject
3. **Operadores de creación**: of, from, interval, timer, fromEvent, ajax
4. **Operadores de transformación**: map, switchMap, mergeMap, concatMap, exhaustMap
5. **Operadores de filtrado**: filter, take, takeUntil, debounceTime, distinctUntilChanged, skip
6. **Operadores de combinación**: combineLatest, merge, forkJoin, zip, concat, race
7. **Operadores de error**: catchError, retry, retryWhen
8. **Operadores de utilidad**: tap, delay, finalize, timeout
9. **Higher-Order Observables**: Observables que emiten Observables
10. **Hot vs Cold Observables**: diferencias fundamentales
11. **Multicasting**: share, shareReplay
12. **Patrones comunes**: búsqueda con debounce, polling, cancelación, cache reactivo

---

## 🚀 Cómo levantar el proyecto

### Prerrequisitos
- Node.js >= 18
- npm >= 8

### Backend (TypeScript)
```bash
cd backend
npm install
npm run dev        # Levanta con ts-node-dev (hot reload)
npm run build      # Compila a JavaScript
npm start          # Ejecuta la versión compilada
```
El backend corre en: **http://localhost:3000**

### Frontend (Vite + TypeScript + RxJS)
```bash
cd frontend
npm install
npm run dev        # Levanta con Vite (hot reload)
```
El frontend corre en: **http://localhost:5173**

### Ejecutar lecciones de TypeScript individualmente
Cada lección del backend se puede ejecutar por separado:
```bash
cd backend
npm run learn:basics       # Lección 01: Tipos básicos
npm run learn:interfaces   # Lección 02: Interfaces vs Types
npm run learn:generics     # Lección 03: Generics
npm run learn:enums        # Lección 04: Enums
npm run learn:unions       # Lección 05: Union & Intersection
npm run learn:guards       # Lección 06: Type Guards
npm run learn:utility      # Lección 07: Utility Types
npm run learn:advanced     # Lección 08: Tipos Avanzados
npm run learn:classes      # Lección 09: Clases Avanzadas
npm run learn:decorators   # Lección 10: Decoradores
npm run learn:overloads    # Lección 11: Overloads & Assertions
npm run learn:patterns     # Lección 12: Patrones Prácticos
```

### Endpoints del API (para probar RxJS con HTTP)
- `GET  /api/users`         → Lista de usuarios
- `GET  /api/users/:id`     → Usuario por ID
- `GET  /api/users/search?q=term` → Búsqueda de usuarios
- `GET  /api/products`      → Lista de productos (con delay simulado)
- `GET  /api/stream`        → Server-Sent Events (stream de datos)
- `GET  /api/random`        → Número aleatorio (para polling)
- `GET  /api/error`         → Endpoint que falla (para retry/catchError)

---

## 📌 Convenciones de los comentarios
- `// ═══ CONCEPTO: ...` → Explicación de un concepto de TypeScript o RxJS
- `// 🔑 PUNTO CLAVE: ...` → Información crucial para entender
- `// 📝 NOTA: ...` → Nota adicional útil
- `// ⚠️ CUIDADO: ...` → Error común o trampa
- `// 💡 TIP: ...` → Consejo práctico
- `// 🔄 FLUJO: ...` → Explicación del flujo de datos en RxJS
