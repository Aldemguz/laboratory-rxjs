/**
 * ═══════════════════════════════════════════════════════════════════
 * SOLUCIÓN 03: Generic Repository Pattern
 * ═══════════════════════════════════════════════════════════════════
 *
 * CONCEPTOS CLAVE:
 *
 * 1. Clase genérica `Repository<T extends BaseEntity>`:
 *    - El constraint `T extends BaseEntity` garantiza que CUALQUIER entidad
 *      que use este repositorio tendrá id + campos de auditoría.
 *    - Un solo repositorio sirve para User, Product, Order, etc.
 *
 * 2. CreateDTO<T> / PatchDTO<T>: tipos derivados con Omit + Partial
 *    para que create() no acepte audit fields y update() sea parcial.
 *
 * 3. Result<T, E>: patrón funcional para retorno de operaciones.
 *    En vez de lanzar excepciones, retornamos { success, data/error }.
 *    Esto obliga al consumidor a verificar el resultado.
 *
 * 4. PaginatedResult<T>: tipo genérico para respuestas paginadas.
 *
 * POR QUÉ EL GENERIC REPOSITORY:
 * - Sin genéricos, duplicamos TODA la lógica CRUD para cada entidad.
 * - Con `T extends BaseEntity`, escribimos la lógica una vez y
 *   TypeScript valida que cada entidad cumpla el contrato.
 * - Si mañana agregamos un campo a BaseEntity (ej: `created_by`),
 *   TODAS las entidades lo heredan automáticamente.
 *
 * COMPARACIÓN CON EL EJERCICIO:
 * - Ejercicio: UserRepository + ProductRepository (código duplicado, todo `any`)
 * - Solución: Repository<User>, Repository<Product> (un solo genérico)
 * ═══════════════════════════════════════════════════════════════════
 */
import { v4 as uuidv4 } from "uuid";
import {
  BaseEntity,
  CreateDTO,
  PatchDTO,
  PaginationParams,
  PaginatedResult,
  Result,
  User,
  Product,
  Order,
} from "../../models";

// ═══════════════════════════════════════════════════════════════════
// CONCEPTO 1: Clase genérica con constraint
// ═══════════════════════════════════════════════════════════════════
//
// `T extends BaseEntity` es un CONSTRAINT (restricción).
// Significa: "T puede ser cualquier tipo, MIENTRAS tenga
// al menos las propiedades de BaseEntity (id, created_at, etc.)".
//
// Esto nos permite:
// - Acceder a `item.id` sin riesgo (sabemos que existe)
// - Asignar `created_at`, `updated_at`, etc. en create()
// - Usar `item.deleted_at` para soft deletes
// - Usar `item.version` para optimistic locking

class Repository<T extends BaseEntity> {
  private items: Map<string, T> = new Map();

  // ═══════════════════════════════════════════════════════════════
  // CONCEPTO 2: CreateDTO<T> excluye audit fields del input
  // ═══════════════════════════════════════════════════════════════
  //
  // CreateDTO<T> = Omit<T, keyof BaseEntity>
  // Para User: { nombre, email, password, rol, activo }
  // NO incluye: id, created_at, updated_at, deleted_at, version
  //
  // El repositorio GENERA estos campos automáticamente.
  // Si alguien intenta pasar `id` o `created_at` en create(),
  // TypeScript dará un error de compilación.

  create(data: CreateDTO<T>): Result<T> {
    try {
      // ✅ Construimos la entidad completa con audit fields
      const entity = {
        ...data,
        id: uuidv4(),
        created_at: new Date(),
        updated_at: new Date(),
        deleted_at: null,
        version: 1,
      } as T; // ← Type assertion necesaria: TS no puede verificar
      //   que `data + audit fields` == T en tiempo de compilación.

      this.items.set(entity.id, entity);

      // ✅ Result pattern: retornamos éxito con data tipada
      return { success: true, data: entity };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error : new Error("Error desconocido en create"),
      };
    }
  }

  // ═══════════════════════════════════════════════════════════════
  // CONCEPTO 3: Retorno T | null con narrowing
  // ═══════════════════════════════════════════════════════════════
  //
  // findById retorna T | null para forzar al consumidor
  // a verificar si el item existe antes de usarlo.
  // Esto es más seguro que retornar `any` o lanzar una excepción.

  findById(id: string): T | null {
    const item = this.items.get(id);
    if (!item || item.deleted_at !== null) return null;
    return item;
  }

  // ═══════════════════════════════════════════════════════════════
  // CONCEPTO 4: Paginación genérica
  // ═══════════════════════════════════════════════════════════════
  //
  // PaginatedResult<T> tiene: data: T[], total, page, limit, totalPages.
  // El método acepta un filtro opcional como predicado (función que
  // recibe T y retorna boolean).
  //
  // POR QUÉ (item: T) => boolean:
  // - Es un type predicate genérico.
  // - El consumidor puede filtrar por cualquier campo de T.
  // - TypeScript infiere T según la instancia del repositorio.

  findAll(params?: PaginationParams, filter?: (item: T) => boolean): PaginatedResult<T> {
    const { page = 1, limit = 10, sortBy, sortOrder = "asc" } = params || {};

    // Filtrar soft-deleted + filtro custom
    let filtered = Array.from(this.items.values())
      .filter((item) => item.deleted_at === null)
      .filter((item) => (filter ? filter(item) : true));

    // Ordenar si se especifica sortBy
    if (sortBy) {
      filtered.sort((a, b) => {
        const aVal = (a as Record<string, unknown>)[sortBy];
        const bVal = (b as Record<string, unknown>)[sortBy];
        if (aVal === bVal) return 0;
        const comparison = (aVal as string) < (bVal as string) ? -1 : 1;
        return sortOrder === "asc" ? comparison : -comparison;
      });
    }

    const total = filtered.length;
    const totalPages = Math.ceil(total / limit);
    const start = (page - 1) * limit;
    const data = filtered.slice(start, start + limit);

    return { data, total, page, limit, totalPages };
  }

  // ═══════════════════════════════════════════════════════════════
  // CONCEPTO 5: PatchDTO<T> para actualizaciones parciales
  // ═══════════════════════════════════════════════════════════════
  //
  // PatchDTO<T> = Partial<Omit<T, keyof BaseEntity>>
  // Solo permite campos de negocio, todos opcionales.
  // NO permite cambiar id, created_at, version, etc.
  //
  // Usamos Optimistic Locking: incrementamos `version` en cada update.
  // Si dos actualizaciones concurrentes envían la misma versión,
  // se detecta el conflicto (no implementado aquí, pero el campo existe).

  update(id: string, data: PatchDTO<T>): Result<T> {
    const existing = this.items.get(id);

    if (!existing || existing.deleted_at !== null) {
      return { success: false, error: new Error(`Entidad con id ${id} no encontrada`) };
    }

    const updated = {
      ...existing,
      ...data,
      updated_at: new Date(),
      version: existing.version + 1,
    } as T;

    this.items.set(id, updated);
    return { success: true, data: updated };
  }

  // ═══════════════════════════════════════════════════════════════
  // CONCEPTO 6: Soft Delete con `deleted_at`
  // ═══════════════════════════════════════════════════════════════
  //
  // En vez de eliminar el registro, marcamos `deleted_at` con la fecha.
  // Esto permite:
  // - Auditoría: saber cuándo se eliminó
  // - Recuperación: poder restaurar el registro
  // - Consistencia: las queries filtran `deleted_at === null`

  softDelete(id: string): Result<T> {
    const existing = this.items.get(id);

    if (!existing || existing.deleted_at !== null) {
      return { success: false, error: new Error(`Entidad con id ${id} no encontrada`) };
    }

    const deleted = {
      ...existing,
      deleted_at: new Date(),
      updated_at: new Date(),
      version: existing.version + 1,
    } as T;

    this.items.set(id, deleted);
    return { success: true, data: deleted };
  }

  // Restaurar un soft-deleted
  restore(id: string): Result<T> {
    const existing = this.items.get(id);

    if (!existing) {
      return { success: false, error: new Error(`Entidad con id ${id} no encontrada`) };
    }

    if (existing.deleted_at === null) {
      return { success: false, error: new Error(`Entidad con id ${id} no está eliminada`) };
    }

    const restored = {
      ...existing,
      deleted_at: null,
      updated_at: new Date(),
      version: existing.version + 1,
    } as T;

    this.items.set(id, restored);
    return { success: true, data: restored };
  }

  count(filter?: (item: T) => boolean): number {
    return Array.from(this.items.values())
      .filter((item) => item.deleted_at === null)
      .filter((item) => (filter ? filter(item) : true))
      .length;
  }

  // Hard delete — solo para testing o limpieza
  hardDelete(id: string): boolean {
    return this.items.delete(id);
  }
}

// ═══════════════════════════════════════════════════════════════════
// CONCEPTO 7: Instancias tipadas — un genérico, múltiples entidades
// ═══════════════════════════════════════════════════════════════════
//
// Al instanciar Repository<User>, TypeScript sabe que:
// - create() acepta CreateDTO<User> = { nombre, email, password, rol, activo }
// - findById() retorna User | null
// - findAll() retorna PaginatedResult<User>
// - update() acepta PatchDTO<User> = Partial<{ nombre, email, password, rol, activo }>
//
// Si usamos Repository<Product>, TODO cambia automáticamente.

const userRepo = new Repository<User>();
const productRepo = new Repository<Product>();
const orderRepo = new Repository<Order>();

// ✅ TypeScript valida los campos de CreateDTO<User>
const userResult = userRepo.create({
  nombre: "Linda Montoya",
  email: "lmontoya@test.com",
  password: "SecurePass123",
  rol: "admin",
  activo: true,
});

// ✅ Result pattern obliga a verificar el resultado
if (userResult.success) {
  console.log("Usuario creado:", userResult.data.nombre);
  // userResult.data es User — autocompletado completo
} else {
  console.error("Error:", userResult.error.message);
}

// ✅ TypeScript valida los campos de CreateDTO<Product>
productRepo.create({
  nombre: "Laptop Pro",
  precio: 1299.99,
  categoria: "electrónica",
  stock: 15,
  sku: "LAP-001",
});

// ✅ Filtro tipado: (item: User) => boolean
const admins = userRepo.findAll(
  { page: 1, limit: 5 },
  (user) => user.rol === "admin" // TS sabe que user.rol existe
);

export { Repository, userRepo, productRepo, orderRepo };
