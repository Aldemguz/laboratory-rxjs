/**
 * ═══════════════════════════════════════════════════════════════════
 * LECCIÓN 08: TIPOS AVANZADOS
 * ═══════════════════════════════════════════════════════════════════
 *
 * Mapped Types, Conditional Types, Infer, Template Literal Types
 * avanzados y otros patrones de tipo sofisticados.
 *
 * Ejecutar: npm run learn:advanced
 */
export {};

// ═══ CONCEPTO: Mapped Types ═══
// Crean nuevos tipos transformando cada propiedad de un tipo existente
// 🔑 PUNTO CLAVE: Son como un "map" pero para tipos, no para arrays

type Usuario = {
  id: number;
  nombre: string;
  email: string;
  activo: boolean;
};

// Hacer todas las propiedades opcionales (como Partial, pero manual)
type Opcional<T> = {
  [K in keyof T]?: T[K];
};

// Hacer todas las propiedades readonly (como Readonly, pero manual)
type SoloLectura<T> = {
  readonly [K in keyof T]: T[K];
};

// Hacer todas las propiedades nullable
type Nullable<T> = {
  [K in keyof T]: T[K] | null;
};

// Convertir todas las propiedades a string
type Stringificado<T> = {
  [K in keyof T]: string;
};

const usuarioStr: Stringificado<Usuario> = {
  id: "1",
  nombre: "Ana",
  email: "ana@test.com",
  activo: "true",
};

console.log("=== MAPPED TYPES ===");
console.log(`Stringificado<Usuario>: ${JSON.stringify(usuarioStr)}`);

// ═══ CONCEPTO: Key Remapping (as) en Mapped Types ═══
// Puedes transformar los NOMBRES de las propiedades

type Getters<T> = {
  [K in keyof T as `get${Capitalize<string & K>}`]: () => T[K];
};

type UsuarioGetters = Getters<Usuario>;
// { getId: () => number; getNombre: () => string; getEmail: () => string; ... }

// Filtrar propiedades por tipo
type SoloStrings<T> = {
  [K in keyof T as T[K] extends string ? K : never]: T[K];
};

type UsuarioSoloStrings = SoloStrings<Usuario>;
// { nombre: string; email: string }

console.log("\n=== KEY REMAPPING ===");
console.log("Getters<Usuario> genera: getId, getNombre, getEmail, getActivo");
console.log("SoloStrings<Usuario> filtra: nombre, email");

// ═══ CONCEPTO: Conditional Types ═══
// 🔑 PUNTO CLAVE: Son como un ternario (? :) pero para tipos
// Sintaxis: T extends U ? X : Y

type EsString<T> = T extends string ? "sí" : "no";

type Test1 = EsString<string>;  // "sí"
type Test2 = EsString<number>;  // "no"

// Conditional types MÁS útiles:
type SinArrays<T> = T extends any[] ? never : T;
type Ejemplo = SinArrays<string | number[] | boolean | string[]>;
// Resultado: string | boolean (elimina los arrays)

// ═══ CONCEPTO: Distributive Conditional Types ═══
// 🔑 PUNTO CLAVE: Cuando T es un union, el conditional se aplica a CADA miembro

type ToArray<T> = T extends any ? T[] : never;
type Resultado = ToArray<string | number>;
// string[] | number[] (NO (string | number)[])

// Para EVITAR la distribución, envuelve en tupla:
type ToArrayNoDistrib<T> = [T] extends [any] ? T[] : never;
type Resultado2 = ToArrayNoDistrib<string | number>;
// (string | number)[] (array mixto)

console.log("\n=== CONDITIONAL TYPES ===");
console.log("EsString<string> = 'sí'");
console.log("EsString<number> = 'no'");
console.log("ToArray<string | number> = string[] | number[]");

// ═══ CONCEPTO: infer (inferir tipos dentro de conditionals) ═══
// 🔑 PUNTO CLAVE: 'infer' captura un tipo dentro de un conditional

// Obtener el tipo de retorno de una función (como ReturnType)
type MiReturnType<T> = T extends (...args: any[]) => infer R ? R : never;

type FnRetorno = MiReturnType<(x: number) => string>; // string

// Obtener el tipo de los elementos de un array
type ElementoDeArray<T> = T extends (infer E)[] ? E : T;

type Elem1 = ElementoDeArray<string[]>;  // string
type Elem2 = ElementoDeArray<number>;    // number (no es array, retorna T)

// Obtener el tipo resuelto de una Promise
type Desenvolver<T> = T extends Promise<infer U> ? U : T;

type P1 = Desenvolver<Promise<string>>;  // string
type P2 = Desenvolver<number>;           // number

// Obtener el primer argumento de una función
type PrimerArg<T> = T extends (arg: infer A, ...rest: any[]) => any ? A : never;

type Arg = PrimerArg<(x: number, y: string) => void>; // number

console.log("\n=== INFER ===");
console.log("MiReturnType<(x: number) => string> = string");
console.log("ElementoDeArray<string[]> = string");
console.log("Desenvolver<Promise<string>> = string");

// ═══ CONCEPTO: Recursive Types ═══
// Los tipos pueden referenciarse a sí mismos

type JSON_Tipo = string | number | boolean | null | JSON_Tipo[] | { [key: string]: JSON_Tipo };

const jsonValido: JSON_Tipo = {
  nombre: "test",
  datos: [1, "dos", { anidado: true, lista: [1, 2, 3] }],
  meta: null,
};

// Tipo para estructura de árbol
type Arbol<T> = {
  valor: T;
  hijos: Arbol<T>[];
};

const arbol: Arbol<string> = {
  valor: "raíz",
  hijos: [
    { valor: "hijo1", hijos: [] },
    { valor: "hijo2", hijos: [{ valor: "nieto", hijos: [] }] },
  ],
};

console.log("\n=== RECURSIVE TYPES ===");
console.log(`JSON válido: ${JSON.stringify(jsonValido)}`);
console.log(`Árbol: ${JSON.stringify(arbol)}`);

// ═══ CONCEPTO: Template Literal Types avanzados ═══
type EventName = `${"mouse" | "key"}${"up" | "down"}`;
// "mouseup" | "mousedown" | "keyup" | "keydown"

type CSSProperty = `${"margin" | "padding"}-${"top" | "right" | "bottom" | "left"}`;
// "margin-top" | "margin-right" | ... | "padding-left" (8 combinaciones)

type HTTPMethod = "GET" | "POST" | "PUT" | "DELETE";
type APIRoute = "/users" | "/products" | "/orders";
type APIEndpoint = `${HTTPMethod} ${APIRoute}`;
// 12 combinaciones posibles

console.log("\n=== TEMPLATE LITERAL TYPES AVANZADOS ===");
console.log('EventName: "mouseup" | "mousedown" | "keyup" | "keydown"');
const endpoint: APIEndpoint = "GET /users";
console.log(`Endpoint: ${endpoint}`);

// ═══ RESUMEN ═══
console.log("\n" + "=".repeat(60));
console.log("RESUMEN - TIPOS AVANZADOS:");
console.log("=".repeat(60));
console.log(`
  { [K in keyof T]: ... }           → Mapped Types
  { [K in keyof T as \`get\${...}\`] } → Key Remapping
  T extends U ? X : Y               → Conditional Types
  T extends (...) => infer R        → Infer (capturar tipos)
  type T = { hijos: T[] }           → Recursive Types
  \`\${A}\${B}\`                        → Template Literal Types

  💡 Estos tipos avanzados permiten crear sistemas de tipos
  extremadamente precisos y expresivos.
`);
