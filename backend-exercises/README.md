# TypeScript Backend Exercises

Laboratorio educativo de **TypeScript con Express** estructurado para completar ejercicios "en vivo" mientras consultas las soluciones.

## Estructura

```
src/
├── models/index.ts              ← Entidades base con campos de auditoría
├── server.ts                    ← Servidor con ejercicios (puerto 4000)
├── server-solutions.ts          ← Servidor con soluciones (puerto 4001)
├── exercises/                   ← Código "roto" o mal tipado (corregir aquí)
│   ├── 01-request-response/     → Tipado de Request/Response en Express
│   ├── 02-validation-middleware/ → Middleware de validación con schemas
│   ├── 03-generic-repository/   → Repository Pattern genérico (CRUD)
│   └── 04-error-handling/       → Manejo de errores global tipado
└── solutions/                   ← Versión corregida con comentarios extensos
    ├── 01-request-response/     → Request<Params, ResBody, ReqBody, ReqQuery>
    ├── 02-validation-middleware/ → Zod + z.infer + validate<T>()
    ├── 03-generic-repository/   → Repository<T extends BaseEntity>
    └── 04-error-handling/       → AppError hierarchy + instanceof guards
```

## Instalación

```bash
npm install
```

## Uso

```bash
# Servidor de ejercicios (puerto 4000)
npm run dev

# Servidor de soluciones (puerto 4001)
npm run dev:solutions

# Verificar tipos
npm run typecheck
```

## Tópicos de TypeScript Cubiertos

| # | Ejercicio | Conceptos TS |
|---|-----------|-------------|
| 01 | Request/Response | `Request<P, ResBody, ReqBody, Query>`, genéricos de Express, `res.locals`, Declaration Merging |
| 02 | Validation Middleware | Zod schemas, `z.infer<typeof schema>`, middleware genérico `validate<T>()`, coerción de tipos |
| 03 | Generic Repository | Clase genérica con constraint (`T extends BaseEntity`), `CreateDTO<T>`, `PatchDTO<T>`, Result Pattern, soft delete |
| 04 | Error Handling | Jerarquía de clases (`extends Error`), `instanceof` type guards, `ErrorRequestHandler`, `asyncHandler` |

## Modelos de Datos

Todas las entidades incluyen campos de auditoría:

```typescript
interface BaseEntity extends AuditFields {
  id: string;
}

interface AuditFields {
  created_at: Date;
  updated_at: Date;
  deleted_at: Date | null;  // soft delete
  version: number;           // optimistic locking
}
```

## Cómo practicar

1. Abre los archivos en `src/exercises/`
2. Reemplaza los `any` con tipos correctos
3. Consulta `src/solutions/` para ver la solución con explicaciones
4. Ejecuta `npm run typecheck` para verificar que no hay errores de TS

## Para distribuir sin soluciones

```bash
# Excluir soluciones del paquete para estudiantes
rm -rf src/solutions/
# O agregar al .gitignore:
echo "src/solutions/" >> .gitignore
```
