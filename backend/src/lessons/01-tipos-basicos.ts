/**
 * ═══════════════════════════════════════════════════════════════════
 * LECCIÓN 01: TIPOS BÁSICOS EN TYPESCRIPT
 * ═══════════════════════════════════════════════════════════════════
 *
 * TypeScript extiende JavaScript con un sistema de tipos estáticos.
 * Los tipos se verifican en TIEMPO DE COMPILACIÓN, no en runtime.
 * Esto permite detectar errores antes de ejecutar el código.
 *
 * Ejecutar: npm run learn:basics
 */
export {};

// ═══ CONCEPTO: Tipos primitivos ═══
// Son los mismos que en JS pero con anotación de tipo explícita

// 🔑 PUNTO CLAVE: La sintaxis es  variable: tipo = valor
let nombre: string = "Aldemaro";
let edad: number = 30;
let activo: boolean = true;

// 📝 NOTA: TypeScript puede INFERIR el tipo automáticamente
// No necesitas anotarlo siempre, pero es buena práctica en parámetros de funciones
let nombreInferido = "TypeScript"; // TS infiere que es string
// nombreInferido = 42; // ❌ Error: Type 'number' is not assignable to type 'string'

console.log("=== TIPOS PRIMITIVOS ===");
console.log(`nombre: ${nombre} (tipo: string)`);
console.log(`edad: ${edad} (tipo: number)`);
console.log(`activo: ${activo} (tipo: boolean)`);

// ═══ CONCEPTO: Arrays ═══
// Dos formas de declarar arrays tipados

// Forma 1: tipo[]
let numeros: number[] = [1, 2, 3, 4, 5];

// Forma 2: Array<tipo> (notación genérica)
let palabras: Array<string> = ["hola", "mundo"];

// ⚠️ CUIDADO: No puedes mezclar tipos en un array tipado
// numeros.push("texto"); // ❌ Error

console.log("\n=== ARRAYS ===");
console.log(`numeros: [${numeros}] (tipo: number[])`);
console.log(`palabras: [${palabras}] (tipo: Array<string>)`);

// ═══ CONCEPTO: Tuplas ═══
// Arrays con un número FIJO de elementos y tipos específicos por posición

// 🔑 PUNTO CLAVE: A diferencia de los arrays, cada posición tiene su propio tipo
let coordenada: [number, number] = [10.5, 20.3];
let persona: [string, number, boolean] = ["Ana", 25, true];

// 📝 NOTA: Las tuplas son útiles para retornar múltiples valores de una función
function dividir(a: number, b: number): [number, number] {
  return [Math.floor(a / b), a % b]; // [cociente, residuo]
}

const [cociente, residuo] = dividir(10, 3);
console.log("\n=== TUPLAS ===");
console.log(`coordenada: [${coordenada}] (tipo: [number, number])`);
console.log(`10 / 3 = cociente: ${cociente}, residuo: ${residuo}`);

// ═══ CONCEPTO: any ═══
// Desactiva el chequeo de tipos. Es como volver a JavaScript puro.

// ⚠️ CUIDADO: Evita 'any' siempre que puedas. Pierde todo beneficio de TS.
/*let cualquierCosa: any = "texto";
cualquierCosa = 42;        // ✅ No hay error
cualquierCosa = true;      // ✅ No hay error
cualquierCosa.metodoQueNoExiste(); // ✅ TS no se queja, pero FALLARÁ en runtime


console.log("\n=== ANY (evitar si es posible) ===");
console.log(`cualquierCosa: ${cualquierCosa} - sin chequeo de tipos`);
*/

// ═══ CONCEPTO: unknown ═══
// Es la alternativa SEGURA a 'any'. Acepta cualquier valor,
// pero OBLIGA a verificar el tipo antes de usarlo.

// 🔑 PUNTO CLAVE: 'unknown' es como decir "no sé qué tipo es, pero lo verificaré antes de usar"
let valorDesconocido: unknown = "podría ser cualquier cosa";

// valorDesconocido.toUpperCase(); // ❌ Error: Object is of type 'unknown'

// ✅ Debes verificar el tipo primero (type narrowing)
if (typeof valorDesconocido === "string") {
  console.log("\n=== UNKNOWN ===");
  console.log(`valorDesconocido: ${valorDesconocido.toUpperCase()}`);
}

// 💡 TIP: Usa 'unknown' en lugar de 'any' cuando recibes datos de fuentes externas (APIs, JSON, etc.)

// ═══ CONCEPTO: void ═══
// Indica que una función NO retorna nada

function saludar(nombre: string): void {
  console.log(`\n=== VOID ===`);
  console.log(`¡Hola, ${nombre}!`);
  // No tiene return (o return sin valor)
}

saludar("TypeScript");

// ═══ CONCEPTO: null y undefined ═══
// Con strictNullChecks (recomendado), null y undefined son tipos separados

let valorNulo: null = null;
let valorIndefinido: undefined = undefined;

// 📝 NOTA: Con strictNullChecks, no puedes asignar null a un string
// let texto: string = null; // ❌ Error

// ✅ Usa union types para permitir null
let textoOpcional: string | null = null;
textoOpcional = "ahora tiene valor";

console.log("\n=== NULL / UNDEFINED ===");
console.log(`textoOpcional: ${textoOpcional}`);

// ═══ CONCEPTO: never ═══
// Representa valores que NUNCA ocurren.
// Funciones que siempre lanzan error o tienen bucles infinitos.

// 🔑 PUNTO CLAVE: 'never' es útil para exhaustive checks
function lanzarError(mensaje: string): never {
  throw new Error(mensaje);
}

// 💡 TIP: 'never' es el "bottom type" - es subtipo de todos los tipos
// Se usa mucho en conditional types avanzados

// ═══ CONCEPTO: Literal Types ═══
// Tipos que son VALORES ESPECÍFICOS, no solo categorías

let direccion: "norte" | "sur" | "este" | "oeste" = "norte";
// direccion = "arriba"; // ❌ Error: no es una de las opciones

let httpStatus: 200 | 404 | 500 = 200;
let esVerdadero: true = true; // Solo puede ser true

console.log("\n=== LITERAL TYPES ===");
console.log(`direccion: ${direccion} (solo puede ser norte|sur|este|oeste)`);
console.log(`httpStatus: ${httpStatus} (solo puede ser 200|404|500)`);

// ═══ CONCEPTO: Type Assertions (as) ═══
// Le dices a TS "confía en mí, yo sé qué tipo es esto"

// 📝 NOTA: No transforma el valor, solo le dice al compilador el tipo
const datoCrudo: unknown = '{"nombre": "Ana"}';
const datoParseado = JSON.parse(datoCrudo as string) as { nombre: string };
console.log("\n=== TYPE ASSERTIONS ===");
console.log(`datoParseado.nombre: ${datoParseado.nombre}`);

// En el DOM (frontend) se usa mucho:
//   const input = document.getElementById("miInput") as HTMLInputElement;
//   Ahora TS sabe que input tiene .value, .checked, etc.

// ⚠️ CUIDADO: Las assertions pueden ser peligrosas si mientes al compilador
// const num = "texto" as number; // ❌ TS no lo permite directamente
// const num = "texto" as unknown as number; // ✅ Compila, pero FALLARÁ en runtime

// ═══ CONCEPTO: Tipos de objetos ═══
// Puedes definir la forma de un objeto directamente

let usuario: { nombre: string; edad: number; email?: string } = {
  nombre: "Carlos",
  edad: 28,
  // email es opcional por el '?'
};

console.log("\n=== OBJECT TYPES ===");
console.log(`usuario: ${JSON.stringify(usuario)}`);
console.log(`email: ${usuario.email ?? "no proporcionado"} (propiedad opcional)`);

// ═══ CONCEPTO: Readonly ═══
// Propiedades que no se pueden modificar después de la asignación

const config: { readonly host: string; readonly port: number } = {
  host: "localhost",
  port: 3000,
};

// config.host = "otro"; // ❌ Error: Cannot assign to 'host' because it is a read-only property

// Para arrays inmutables
const numerosReadonly: readonly number[] = [1, 2, 3];
// numerosReadonly.push(4); // ❌ Error

console.log("\n=== READONLY ===");
console.log(`config: ${JSON.stringify(config)} (no se puede modificar)`);

// ═══ RESUMEN ═══
console.log("\n" + "=".repeat(60));
console.log("RESUMEN - TIPOS BÁSICOS DE TYPESCRIPT:");
console.log("=".repeat(60));
console.log(`
  string, number, boolean  → Primitivos
  tipo[] / Array<tipo>     → Arrays tipados
  [tipo1, tipo2]           → Tuplas
  any                      → Sin chequeo (EVITAR)
  unknown                  → Seguro, requiere verificación
  void                     → Sin retorno
  null / undefined         → Valores nulos
  never                    → Nunca ocurre
  "valor1" | "valor2"      → Literal types
  as Tipo                  → Type assertions
  { prop: tipo }           → Object types
  readonly                 → Inmutabilidad
`);


// ═══ CONCEPTO: any ═══
// Desactiva el chequeo de tipos. Es como volver a JavaScript puro.

// ⚠️ CUIDADO: Evita 'any' siempre que puedas. Pierde todo beneficio de TS.
let cualquierCosa: any = "texto";
cualquierCosa = 42;        // ✅ No hay error
cualquierCosa = true;      // ✅ No hay error
cualquierCosa.metodoQueNoExiste(); // ✅ TS no se queja, pero FALLARÁ en runtime