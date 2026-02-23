/**
 * ═══════════════════════════════════════════════════════════════════
 * MODELOS BASE — Entidades con campos de auditoría
 * ═══════════════════════════════════════════════════════════════════
 *
 * Todas las entidades de base de datos DEBEN extender BaseEntity,
 * garantizando campos de auditoría (created_at, updated_at, etc.)
 */

// ─── Campos de auditoría obligatorios ───
export interface AuditFields {
  created_at: Date;
  updated_at: Date;
  deleted_at: Date | null;
  version: number;
}

// ─── Entidad base: id + auditoría ───
export interface BaseEntity extends AuditFields {
  id: string;
}

// ─── Entidades del dominio ───
export interface User extends BaseEntity {
  nombre: string;
  email: string;
  password: string;
  rol: "admin" | "editor" | "viewer";
  activo: boolean;
}

export interface Product extends BaseEntity {
  nombre: string;
  precio: number;
  categoria: string;
  stock: number;
  sku: string;
}

export interface Order extends BaseEntity {
  usuario_id: string;
  productos: OrderItem[];
  estado: "pendiente" | "procesando" | "enviado" | "entregado" | "cancelado";
  total: number;
}

export interface OrderItem {
  producto_id: string;
  cantidad: number;
  precio_unitario: number;
}

// ─── DTOs — tipos derivados para operaciones ───
export type CreateDTO<T extends BaseEntity> = Omit<T, keyof BaseEntity>;
export type UpdateDTO<T extends BaseEntity> = Partial<Omit<T, keyof AuditFields | "id">> & { id: string };
export type PatchDTO<T extends BaseEntity> = Partial<Omit<T, keyof BaseEntity>>;

// ─── Paginación ───
export interface PaginationParams {
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// ─── Resultado de operaciones (Result Pattern) ───
export type Result<T, E = Error> =
  | { success: true; data: T }
  | { success: false; error: E };

// ─── API Response estándar ───
export interface ApiResponse<T> {
  ok: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
  };
}
