/**
 * ═══════════════════════════════════════════════════════════════════
 * LECCIÓN 07: UTILITY TYPES (TIPOS UTILITARIOS)
 * ═══════════════════════════════════════════════════════════════════
 *
 * TypeScript incluye tipos utilitarios que transforman tipos existentes.
 * Son "funciones de tipos" que generan nuevos tipos a partir de otros.
 *
 * Ejecutar: npm run learn:utility
 */
export {};

// Tipo base que usaremos en los ejemplos
interface Usuario {
  id: number;
  nombre: string;
  email: string;
  edad: number;
  rol: "admin" | "user" | "moderador";
  activo: boolean;
}

// ═══ CONCEPTO: Partial<T> ═══
// Hace TODAS las propiedades opcionales
// 🔑 PUNTO CLAVE: Perfecto para funciones de actualización parcial

type UsuarioParcial = Partial<Usuario>;
// Equivale a: { id?: number; nombre?: string; email?: string; ... }

function actualizarUsuario(id: number, cambios: Partial<Usuario>): void {
  console.log(`Actualizando usuario ${id} con:`, cambios);
  // Solo actualiza los campos que se pasen
}

console.log("=== PARTIAL<T> ===");
actualizarUsuario(1, { nombre: "Nuevo nombre" }); // Solo nombre
actualizarUsuario(2, { email: "nuevo@test.com", activo: false }); // email y activo

// ═══ CONCEPTO: Required<T> ═══
// Hace TODAS las propiedades obligatorias (opuesto de Partial)

interface Config {
  host?: string;
  port?: number;
  debug?: boolean;
}

type ConfigCompleta = Required<Config>;
// Ahora host, port y debug son OBLIGATORIOS

const configCompleta: ConfigCompleta = {
  host: "localhost",
  port: 3000,
  debug: true,
};

console.log(`\n=== REQUIRED<T> ===`);
console.log(`Config completa: ${JSON.stringify(configCompleta)}`);

// ═══ CONCEPTO: Readonly<T> ═══
// Hace TODAS las propiedades de solo lectura

type UsuarioInmutable = Readonly<Usuario>;

const usuarioCongelado: UsuarioInmutable = {
  id: 1, nombre: "Ana", email: "ana@test.com",
  edad: 25, rol: "admin", activo: true,
};
// usuarioCongelado.nombre = "Otro"; // ❌ Error: Cannot assign to 'nombre'

console.log(`\n=== READONLY<T> ===`);
console.log(`Usuario inmutable: ${JSON.stringify(usuarioCongelado)}`);

// ═══ CONCEPTO: Pick<T, Keys> ═══
// Selecciona SOLO ciertas propiedades de un tipo

type UsuarioResumen = Pick<Usuario, "id" | "nombre" | "email">;
// Equivale a: { id: number; nombre: string; email: string }

const resumen: UsuarioResumen = {
  id: 1,
  nombre: "Carlos",
  email: "carlos@test.com",
};

console.log(`\n=== PICK<T, Keys> ===`);
console.log(`Resumen (solo id, nombre, email): ${JSON.stringify(resumen)}`);

// ═══ CONCEPTO: Omit<T, Keys> ═══
// EXCLUYE ciertas propiedades (opuesto de Pick)

type UsuarioSinSensible = Omit<Usuario, "email" | "edad">;
// Tiene: id, nombre, rol, activo (sin email ni edad)

const sinSensible: UsuarioSinSensible = {
  id: 1, nombre: "Laura", rol: "user", activo: true,
};

console.log(`\n=== OMIT<T, Keys> ===`);
console.log(`Sin datos sensibles: ${JSON.stringify(sinSensible)}`);

// ═══ CONCEPTO: Record<Keys, Type> ═══
// Crea un tipo de objeto con claves específicas y un tipo de valor

// 🔑 PUNTO CLAVE: Perfecto para diccionarios y mapeos
type Rol = "admin" | "user" | "moderador";
type Permisos = Record<Rol, string[]>;

const permisos: Permisos = {
  admin: ["leer", "escribir", "borrar", "admin"],
  user: ["leer"],
  moderador: ["leer", "escribir", "moderar"],
};

console.log(`\n=== RECORD<Keys, Type> ===`);
console.log(`Permisos admin: [${permisos.admin}]`);
console.log(`Permisos user: [${permisos.user}]`);

// Record con keys dinámicas
type Cache = Record<string, { dato: unknown; expira: Date }>;
const cache: Cache = {
  "user-1": { dato: { nombre: "Ana" }, expira: new Date() },
  "prod-5": { dato: { precio: 99 }, expira: new Date() },
};

// ═══ CONCEPTO: Extract<T, U> ═══
// Extrae de T los tipos que son asignables a U

type Todos = string | number | boolean | null | undefined;
type SoloStrYNum = Extract<Todos, string | number>;
// Resultado: string | number

console.log(`\n=== EXTRACT<T, U> ===`);
const valor: SoloStrYNum = "solo string o number";
console.log(`Extract<..., string | number>: "${valor}"`);

// ═══ CONCEPTO: Exclude<T, U> ═══
// Excluye de T los tipos que son asignables a U (opuesto de Extract)

type SinNull = Exclude<Todos, null | undefined>;
// Resultado: string | number | boolean

type Evento = "click" | "hover" | "focus" | "blur";
type EventoSinFocus = Exclude<Evento, "focus" | "blur">;
// Resultado: "click" | "hover"

console.log(`\n=== EXCLUDE<T, U> ===`);
const evento: EventoSinFocus = "click";
console.log(`Exclude<Evento, "focus" | "blur">: "${evento}"`);

// ═══ CONCEPTO: NonNullable<T> ═══
// Elimina null y undefined de un tipo

type PosibleNull = string | number | null | undefined;
type SeguroNoNull = NonNullable<PosibleNull>;
// Resultado: string | number

console.log(`\n=== NONNULLABLE<T> ===`);
const seguro: SeguroNoNull = "sin null posible";
console.log(`NonNullable: "${seguro}"`);

// ═══ CONCEPTO: ReturnType<T> ═══
// Obtiene el tipo de retorno de una función

function crearUsuario() {
  return { id: 1, nombre: "Test", activo: true };
}

type UsuarioCreado = ReturnType<typeof crearUsuario>;
// { id: number; nombre: string; activo: boolean }

console.log(`\n=== RETURNTYPE<T> ===`);
const nuevoUsuario: UsuarioCreado = crearUsuario();
console.log(`ReturnType: ${JSON.stringify(nuevoUsuario)}`);

// ═══ CONCEPTO: Parameters<T> ═══
// Obtiene los tipos de los parámetros de una función como tupla

function buscar(query: string, pagina: number, limite: number): void {}

type ParamsBuscar = Parameters<typeof buscar>;
// [string, number, number]

const params: ParamsBuscar = ["typescript", 1, 10];
console.log(`\n=== PARAMETERS<T> ===`);
console.log(`Parameters: [${params}]`);

// ═══ CONCEPTO: Awaited<T> ═══
// Obtiene el tipo "desenvuelto" de una Promise

type PromesaString = Promise<string>;
type ResultadoPromesa = Awaited<PromesaString>; // string

type PromesaAnidada = Promise<Promise<number>>;
type ResultadoAnidado = Awaited<PromesaAnidada>; // number (desenvuelve recursivamente)

// ═══ CONCEPTO: Combinando utility types ═══
// 💡 TIP: El verdadero poder está en COMBINARLOS

// Tipo para crear un usuario (sin id, que se genera automáticamente)
type CrearUsuario = Omit<Usuario, "id">;

// Tipo para actualizar (todo opcional excepto id)
type ActualizarUsuario = Pick<Usuario, "id"> & Partial<Omit<Usuario, "id">>;

// Tipo para la respuesta de API
type RespuestaAPI<T> = {
  data: T;
  meta: {
    total: number;
    pagina: number;
  };
};

type ListaUsuarios = RespuestaAPI<Pick<Usuario, "id" | "nombre" | "email">[]>;

console.log("\n" + "=".repeat(60));
console.log("RESUMEN - UTILITY TYPES:");
console.log("=".repeat(60));
console.log(`
  Partial<T>           → Todas opcionales
  Required<T>          → Todas obligatorias
  Readonly<T>          → Todas solo lectura
  Pick<T, K>           → Solo las propiedades K
  Omit<T, K>           → Todo excepto K
  Record<K, V>         → Objeto con claves K y valores V
  Extract<T, U>        → Tipos de T asignables a U
  Exclude<T, U>        → Tipos de T NO asignables a U
  NonNullable<T>       → Sin null/undefined
  ReturnType<F>        → Tipo de retorno de función
  Parameters<F>        → Tipos de parámetros de función
  Awaited<P>           → Tipo desenvuelto de Promise

  💡 Combínalos para crear tipos complejos y precisos.
`);
