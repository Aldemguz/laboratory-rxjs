/**
 * ═══════════════════════════════════════════════════════════════════
 * MODELOS DE DATOS - TypeScript Lab
 * ═══════════════════════════════════════════════════════════════════
 *
 * Todas las interfaces y tipos que reflejan los modelos del backend.
 * Estas interfaces son la base para todos los ejercicios del lab.
 */

// ─── Modelos principales ────────────────────────────────────────────

/**
 * Usuario del sistema.
 * Refleja la entidad "Usuario" del backend Express.
 */
export interface User {
  id: number;
  nombre: string;
  email: string;
  ciudad: string;
}

/**
 * Producto del catálogo.
 * Refleja la entidad "Producto" del backend Express.
 */
export interface Product {
  id: number;
  nombre: string;
  precio: number;
  categoria: string;
  stock: number;
}

/**
 * Orden de compra que relaciona un usuario con productos.
 * Modelo adicional para ejercicios avanzados de tipado.
 */
export interface Order {
  id: number;
  usuarioId: number;
  productos: OrderItem[];
  total: number;
  estado: OrderStatus;
  fecha: string;
}

export interface OrderItem {
  productoId: number;
  nombre: string;
  cantidad: number;
  precioUnitario: number;
}

/**
 * Union type para los posibles estados de una orden.
 * Ejemplo de cómo los literal types restringen valores.
 */
export type OrderStatus = "pendiente" | "procesando" | "enviado" | "entregado" | "cancelado";

/**
 * Tarea del sistema de gestión.
 * Refleja la entidad "Tarea" del backend Express.
 */
export interface Task {
  id: number;
  titulo: string;
  completada: boolean;
  prioridad: "alta" | "media" | "baja";
}

// ─── Utility Types derivados ────────────────────────────────────────

/**
 * Para crear un usuario nuevo no necesitamos el `id` (lo genera el backend).
 * Omit<T, K> elimina propiedades de un tipo existente.
 */
export type CreateUserDTO = Omit<User, "id">;

/**
 * Para editar un usuario, todos los campos son opcionales excepto el id.
 * Combinamos Pick (para forzar el id) con Partial (para hacer el resto opcional).
 */
export type UpdateUserDTO = Pick<User, "id"> & Partial<Omit<User, "id">>;

/**
 * Para crear un producto nuevo, omitimos el id.
 */
export type CreateProductDTO = Omit<Product, "id">;

/**
 * Para editar un producto, id obligatorio y el resto opcional.
 */
export type UpdateProductDTO = Pick<Product, "id"> & Partial<Omit<Product, "id">>;

// ─── Tipos para respuestas de API ──────────────────────────────────

/**
 * Respuesta genérica de la API.
 * El genérico T permite tipar el `data` según el endpoint.
 *
 * Ejemplo:
 *   ApiResponse<User[]>  → lista de usuarios
 *   ApiResponse<Product> → un solo producto
 */
export interface ApiResponse<T> {
  data: T;
  status: number;
  message: string;
}

/**
 * Respuesta de error de la API.
 */
export interface ApiError {
  error: string;
  status: number;
}

/**
 * Estado de carga para las llamadas a API.
 * Patrón común en React para manejar estados async.
 */
export interface AsyncState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

// ─── Tipo auxiliar para columnas de tabla genérica ──────────────────

/**
 * Define la configuración de una columna en la tabla genérica.
 * `key` debe ser una clave válida de T gracias a `keyof T`.
 *
 * Esto garantiza en tiempo de compilación que no puedes
 * referenciar una propiedad que no exista en el tipo de dato.
 */
export interface TableColumn<T> {
  key: keyof T;
  header: string;
  render?: (value: T[keyof T], item: T) => React.ReactNode;
}
