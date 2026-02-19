/**
 * ═══════════════════════════════════════════════════════════════════
 * LECCIÓN 03: GENERICS (GENÉRICOS)
 * ═══════════════════════════════════════════════════════════════════
 *
 * Los generics permiten crear componentes REUTILIZABLES que trabajan
 * con CUALQUIER tipo, manteniendo la seguridad de tipos.
 *
 * Piensa en los generics como "variables de tipo": en lugar de
 * especificar un tipo concreto, usas un placeholder (T, U, K, V, etc.)
 *
 * Ejecutar: npm run learn:generics
 */
export {};

// ═══ CONCEPTO: Función genérica básica ═══
// Sin generics, necesitarías una función para cada tipo:

function identidadString(valor: string): string { return valor; }
function identidadNumber(valor: number): number { return valor; }

// Con generics, UNA función sirve para TODOS los tipos:
// 🔑 PUNTO CLAVE: <T> es el "parámetro de tipo". T puede ser cualquier tipo.
function identidad<T>(valor: T): T {
  return valor;
}

// TS infiere el tipo automáticamente
const str = identidad("hola");        // T se infiere como string
const num = identidad(42);            // T se infiere como number
const bool = identidad(true);         // T se infiere como boolean

// También puedes especificar el tipo explícitamente
const explicito = identidad<string>("explícito");

console.log("=== GENERICS BÁSICOS ===");
console.log(`identidad("hola") = "${str}" (tipo: string)`);
console.log(`identidad(42) = ${num} (tipo: number)`);
console.log(`identidad(true) = ${bool} (tipo: boolean)`);

// ═══ CONCEPTO: Múltiples parámetros de tipo ═══
function par<T, U>(primero: T, segundo: U): [T, U] {
  return [primero, segundo];
}

const resultado = par("nombre", 30); // [string, number]
console.log(`\npar("nombre", 30) = [${resultado}]`);

// ═══ CONCEPTO: Generic con restricciones (constraints) ═══
// 🔑 PUNTO CLAVE: Usas 'extends' para RESTRINGIR qué tipos acepta el generic

// Sin restricción: T puede ser CUALQUIER cosa
// Con restricción: T debe cumplir cierta condición

interface ConLongitud {
  length: number;
}

// T debe tener una propiedad 'length'
function logLongitud<T extends ConLongitud>(valor: T): T {
  console.log(`Longitud: ${valor.length}`);
  return valor;
}

console.log("\n=== GENERIC CONSTRAINTS ===");
logLongitud("hola mundo");      // ✅ string tiene .length
logLongitud([1, 2, 3]);         // ✅ array tiene .length
logLongitud({ length: 10 });    // ✅ tiene .length
// logLongitud(42);             // ❌ number no tiene .length

// ═══ CONCEPTO: keyof constraint ═══
// 🔑 PUNTO CLAVE: Garantizar que una clave existe en un objeto

function obtenerPropiedad<T, K extends keyof T>(obj: T, clave: K): T[K] {
  return obj[clave];
}

const persona = { nombre: "Ana", edad: 25, ciudad: "Lima" };
const nombre = obtenerPropiedad(persona, "nombre"); // tipo: string
const edad = obtenerPropiedad(persona, "edad");      // tipo: number
// obtenerPropiedad(persona, "salario"); // ❌ Error: "salario" no existe en persona

console.log("\n=== KEYOF CONSTRAINT ===");
console.log(`persona.nombre = "${nombre}"`);
console.log(`persona.edad = ${edad}`);

// ═══ CONCEPTO: Interfaces genéricas ═══
interface Respuesta<T> {
  data: T;
  status: number;
  mensaje: string;
  timestamp: Date;
}

// 🔑 PUNTO CLAVE: La interface se adapta al tipo que le pases
const respuestaUsuario: Respuesta<{ nombre: string; email: string }> = {
  data: { nombre: "Pedro", email: "pedro@test.com" },
  status: 200,
  mensaje: "OK",
  timestamp: new Date(),
};

const respuestaNumeros: Respuesta<number[]> = {
  data: [1, 2, 3, 4, 5],
  status: 200,
  mensaje: "OK",
  timestamp: new Date(),
};

console.log("\n=== INTERFACES GENÉRICAS ===");
console.log(`Respuesta<Usuario>: ${JSON.stringify(respuestaUsuario.data)}`);
console.log(`Respuesta<number[]>: [${respuestaNumeros.data}]`);

// ═══ CONCEPTO: Clases genéricas ═══
class Coleccion<T> {
  private items: T[] = [];

  agregar(item: T): void {
    this.items.push(item);
  }

  obtener(indice: number): T {
    return this.items[indice];
  }

  todos(): T[] {
    return [...this.items]; // Retorna copia, no referencia
  }

  buscar(predicado: (item: T) => boolean): T | undefined {
    return this.items.find(predicado);
  }

  // 💡 TIP: Puedes usar generics adicionales en métodos de una clase genérica
  transformar<U>(fn: (item: T) => U): U[] {
    return this.items.map(fn);
  }
}

const numeros = new Coleccion<number>();
numeros.agregar(10);
numeros.agregar(20);
numeros.agregar(30);

const strings = numeros.transformar((n) => `Valor: ${n}`);

console.log("\n=== CLASES GENÉRICAS ===");
console.log(`Coleccion<number>.todos(): [${numeros.todos()}]`);
console.log(`transformar a strings: [${strings}]`);
console.log(`buscar(>15): ${numeros.buscar((n) => n > 15)}`);

// ═══ CONCEPTO: Valores por defecto en generics ═══
// 🔑 PUNTO CLAVE: Puedes dar un tipo por defecto al generic

interface EventoAPI<T = unknown> {
  tipo: string;
  payload: T;
}

// Si no especificas T, usa 'unknown'
const eventoGenerico: EventoAPI = {
  tipo: "click",
  payload: { x: 10, y: 20 },
};

// Si especificas T, usa ese tipo
const eventoString: EventoAPI<string> = {
  tipo: "input",
  payload: "texto del usuario",
};

console.log("\n=== DEFAULT TYPE PARAMETERS ===");
console.log(`Evento genérico: ${JSON.stringify(eventoGenerico)}`);
console.log(`Evento string: ${JSON.stringify(eventoString)}`);

// ═══ CONCEPTO: Generic utility functions (patrones comunes) ═══

// Función que convierte cualquier valor a un array
function toArray<T>(valor: T | T[]): T[] {
  return Array.isArray(valor) ? valor : [valor];
}

// Función que filtra nulls de un array
function filtrarNulls<T>(items: (T | null | undefined)[]): T[] {
  return items.filter((item): item is T => item != null);
}

// Función que agrupa por una clave
function agruparPor<T>(items: T[], clave: keyof T): Record<string, T[]> {
  return items.reduce((grupos, item) => {
    const key = String(item[clave]);
    if (!grupos[key]) grupos[key] = [];
    grupos[key].push(item);
    return grupos;
  }, {} as Record<string, T[]>);
}

console.log("\n=== UTILITY FUNCTIONS GENÉRICAS ===");
console.log(`toArray("hola"): [${toArray("hola")}]`);
console.log(`toArray([1,2]): [${toArray([1, 2])}]`);
console.log(`filtrarNulls([1,null,3,undefined,5]): [${filtrarNulls([1, null, 3, undefined, 5])}]`);

const personas = [
  { nombre: "Ana", ciudad: "Lima" },
  { nombre: "Juan", ciudad: "Bogotá" },
  { nombre: "María", ciudad: "Lima" },
];
console.log(`agruparPor(ciudad): ${JSON.stringify(agruparPor(personas, "ciudad"))}`);

// ═══ RESUMEN ═══
console.log("\n" + "=".repeat(60));
console.log("RESUMEN - GENERICS:");
console.log("=".repeat(60));
console.log(`
  <T>                    → Parámetro de tipo (placeholder)
  <T, U>                 → Múltiples parámetros
  <T extends Tipo>       → Restricción (constraint)
  <K extends keyof T>    → Restricción de claves
  <T = DefaultType>      → Tipo por defecto
  Interface<T>           → Interface genérica
  Class<T>               → Clase genérica
  fn<T>(arg: T): T       → Función genérica

  💡 Los generics son LA herramienta más poderosa de TypeScript
  para crear código reutilizable y type-safe.
`);
