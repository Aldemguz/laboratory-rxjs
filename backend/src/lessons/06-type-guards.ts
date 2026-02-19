/**
 * ═══════════════════════════════════════════════════════════════════
 * LECCIÓN 06: TYPE GUARDS (GUARDIAS DE TIPO)
 * ═══════════════════════════════════════════════════════════════════
 *
 * Los Type Guards permiten "estrechar" (narrow) el tipo de una variable
 * dentro de un bloque condicional. TypeScript entiende el tipo exacto
 * después de la verificación.
 *
 * Ejecutar: npm run learn:guards
 */
export {};

// ═══ CONCEPTO: typeof guard ═══
// El más básico. Funciona para primitivos: string, number, boolean, symbol, bigint

function procesarValor(valor: string | number | boolean): string {
  if (typeof valor === "string") {
    // TS sabe que 'valor' es string aquí
    return `String: "${valor.toUpperCase()}"`;
  }
  if (typeof valor === "number") {
    // TS sabe que 'valor' es number aquí
    return `Number: ${valor.toFixed(2)}`;
  }
  // TS sabe que 'valor' es boolean aquí (por eliminación)
  return `Boolean: ${valor ? "verdadero" : "falso"}`;
}

console.log("=== TYPEOF GUARD ===");
console.log(procesarValor("hola"));
console.log(procesarValor(3.14159));
console.log(procesarValor(true));

// ═══ CONCEPTO: instanceof guard ═══
// Para verificar si un objeto es instancia de una clase

class Perro {
  ladrar(): string { return "¡Guau!"; }
}

class Gato {
  maullar(): string { return "¡Miau!"; }
}

function hacerSonido(animal: Perro | Gato): string {
  if (animal instanceof Perro) {
    return animal.ladrar(); // TS sabe que es Perro
  }
  return animal.maullar(); // TS sabe que es Gato
}

console.log("\n=== INSTANCEOF GUARD ===");
console.log(`Perro: ${hacerSonido(new Perro())}`);
console.log(`Gato: ${hacerSonido(new Gato())}`);

// ═══ CONCEPTO: in guard ═══
// Verifica si una propiedad existe en un objeto

interface Coche {
  conducir(): string;
  ruedas: number;
}

interface Barco {
  navegar(): string;
  ancla: boolean;
}

function usarVehiculo(vehiculo: Coche | Barco): string {
  // 🔑 PUNTO CLAVE: 'in' verifica la existencia de una propiedad
  if ("conducir" in vehiculo) {
    return vehiculo.conducir(); // TS sabe que es Coche
  }
  return vehiculo.navegar(); // TS sabe que es Barco
}

console.log("\n=== IN GUARD ===");
const coche: Coche = { conducir: () => "Conduciendo 🚗", ruedas: 4 };
const barco: Barco = { navegar: () => "Navegando ⛵", ancla: true };
console.log(usarVehiculo(coche));
console.log(usarVehiculo(barco));

// ═══ CONCEPTO: Type Predicate (is) - Custom Type Guard ═══
// 🔑 PUNTO CLAVE: Creas tu PROPIA función de verificación de tipo
// La sintaxis del retorno es: parametro is Tipo

interface Pez {
  nadar: () => string;
  tipo: "pez";
}

interface Pajaro {
  volar: () => string;
  tipo: "pajaro";
}

// Custom type guard con type predicate
function esPez(animal: Pez | Pajaro): animal is Pez {
  return (animal as Pez).nadar !== undefined;
  // o: return animal.tipo === "pez";
}

function moverAnimal(animal: Pez | Pajaro): string {
  if (esPez(animal)) {
    return animal.nadar(); // TS sabe que es Pez gracias al type predicate
  }
  return animal.volar(); // TS sabe que es Pajaro
}

console.log("\n=== TYPE PREDICATE (is) ===");
const pez: Pez = { nadar: () => "Nadando 🐟", tipo: "pez" };
const pajaro: Pajaro = { volar: () => "Volando 🐦", tipo: "pajaro" };
console.log(moverAnimal(pez));
console.log(moverAnimal(pajaro));

// 💡 TIP: Los type predicates son MUY útiles para filtrar arrays
const animales: (Pez | Pajaro)[] = [pez, pajaro, pez];
const soloPeces: Pez[] = animales.filter(esPez); // TS infiere Pez[] correctamente
console.log(`Solo peces: ${soloPeces.length} encontrados`);

// ═══ CONCEPTO: Assertion functions ═══
// 🔑 PUNTO CLAVE: Funciones que LANZAN ERROR si la condición no se cumple
// Después de llamarla, TS sabe que la condición es verdadera

function assertEsString(valor: unknown): asserts valor is string {
  if (typeof valor !== "string") {
    throw new Error(`Se esperaba string, se recibió ${typeof valor}`);
  }
}

function assertNoNulo<T>(valor: T | null | undefined): asserts valor is T {
  if (valor == null) {
    throw new Error("El valor no puede ser null o undefined");
  }
}

console.log("\n=== ASSERTION FUNCTIONS ===");
const valorMisterioso: unknown = "soy un string";
assertEsString(valorMisterioso);
// Después del assert, TS sabe que es string
console.log(`Después del assert: ${valorMisterioso.toUpperCase()}`);

// ═══ CONCEPTO: Narrowing con truthiness ═══
function saludar(nombre: string | null | undefined): string {
  if (nombre) {
    // TS sabe que nombre es string (no null ni undefined ni "")
    return `Hola, ${nombre}`;
  }
  return "Hola, anónimo";
}

// ═══ CONCEPTO: Narrowing con igualdad ═══
function comparar(a: string | number, b: string | boolean): string {
  if (a === b) {
    // Si son iguales, ambos deben ser string (único tipo en común)
    return a.toUpperCase(); // TS sabe que es string
  }
  return "No son iguales o no son del mismo tipo";
}

console.log("\n=== NARROWING AVANZADO ===");
console.log(saludar("TypeScript"));
console.log(saludar(null));
console.log(comparar("test", "test"));

// ═══ RESUMEN ═══
console.log("\n" + "=".repeat(60));
console.log("RESUMEN - TYPE GUARDS:");
console.log("=".repeat(60));
console.log(`
  typeof x === "string"   → Primitivos
  x instanceof Clase      → Instancias de clase
  "prop" in objeto        → Existencia de propiedad
  function(x): x is Tipo  → Type predicate (custom guard)
  asserts x is Tipo        → Assertion function (lanza error)
  if (x)                   → Truthiness narrowing
  if (a === b)             → Equality narrowing

  💡 Los type guards son ESENCIALES para trabajar con union types.
  TS los usa para hacer "narrowing" automático del tipo.
`);
