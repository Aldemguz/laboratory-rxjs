/**
 * ═══════════════════════════════════════════════════════════════════
 * LECCIÓN 11: FUNCTION OVERLOADS & TYPE ASSERTIONS
 * ═══════════════════════════════════════════════════════════════════
 *
 * Overloads permiten definir múltiples firmas para una función.
 * TypeScript elegirá la firma correcta según los argumentos.
 *
 * Ejecutar: npm run learn:overloads
 */
export {};

// ═══ CONCEPTO: Function Overloads ═══
// 🔑 PUNTO CLAVE: Defines múltiples "firmas" y UNA implementación

// Firmas (overloads) - lo que el usuario ve
function procesar(valor: string): string;
function procesar(valor: number): number;
function procesar(valor: boolean): string;

// Implementación (debe ser compatible con todas las firmas)
function procesar(valor: string | number | boolean): string | number {
  if (typeof valor === "string") return valor.toUpperCase();
  if (typeof valor === "number") return valor * 2;
  return valor ? "verdadero" : "falso";
}

console.log("=== FUNCTION OVERLOADS ===");
const r1 = procesar("hola");    // TS sabe que retorna string
const r2 = procesar(21);        // TS sabe que retorna number
const r3 = procesar(true);      // TS sabe que retorna string
console.log(`procesar("hola") = "${r1}" (string)`);
console.log(`procesar(21) = ${r2} (number)`);
console.log(`procesar(true) = "${r3}" (string)`);

// ═══ CONCEPTO: Overloads con diferentes cantidades de parámetros ═══
function crearFecha(timestamp: number): Date;
function crearFecha(año: number, mes: number, dia: number): Date;
function crearFecha(añoOTimestamp: number, mes?: number, dia?: number): Date {
  if (mes !== undefined && dia !== undefined) {
    return new Date(añoOTimestamp, mes - 1, dia);
  }
  return new Date(añoOTimestamp);
}

console.log("\n=== OVERLOADS CON DIFERENTES PARAMS ===");
console.log(`crearFecha(timestamp): ${crearFecha(1700000000000)}`);
console.log(`crearFecha(2024, 6, 15): ${crearFecha(2024, 6, 15)}`);

// ═══ CONCEPTO: Method Overloads en clases ═══
class Buscador {
  private datos = [
    { id: 1, nombre: "Ana", tipo: "usuario" },
    { id: 2, nombre: "Laptop", tipo: "producto" },
    { id: 3, nombre: "Carlos", tipo: "usuario" },
  ];

  buscar(id: number): typeof this.datos[0] | undefined;
  buscar(nombre: string): typeof this.datos;
  buscar(criterio: number | string) {
    if (typeof criterio === "number") {
      return this.datos.find((d) => d.id === criterio);
    }
    return this.datos.filter((d) =>
      d.nombre.toLowerCase().includes(criterio.toLowerCase())
    );
  }
}

const buscador = new Buscador();
console.log("\n=== METHOD OVERLOADS ===");
console.log(`buscar(1): ${JSON.stringify(buscador.buscar(1))}`);
console.log(`buscar("an"): ${JSON.stringify(buscador.buscar("an"))}`);

// ═══ CONCEPTO: const assertions (as const) ═══
// 🔑 PUNTO CLAVE: Convierte valores en tipos literales inmutables

// Sin 'as const': TS infiere tipos amplios
const colores = ["rojo", "verde", "azul"]; // tipo: string[]

// Con 'as const': TS infiere tipos literales exactos
const coloresExactos = ["rojo", "verde", "azul"] as const;
// tipo: readonly ["rojo", "verde", "azul"]

type Color = typeof coloresExactos[number]; // "rojo" | "verde" | "azul"

const config = {
  api: "https://api.example.com",
  timeout: 5000,
  retry: true,
} as const;
// Todas las propiedades son readonly y tipos literales

console.log("\n=== AS CONST ===");
console.log(`Colores exactos (readonly): [${coloresExactos}]`);
console.log(`Config inmutable: ${JSON.stringify(config)}`);
// config.timeout = 3000; // ❌ Error: Cannot assign to 'timeout'

// ═══ CONCEPTO: satisfies operator (TS 4.9+) ═══
// 🔑 PUNTO CLAVE: Verifica que un valor cumple un tipo SIN perder el tipo inferido

type Colores = Record<string, string | string[]>;

// Con 'satisfies', TS verifica el tipo PERO mantiene el tipo específico
const palette = {
  rojo: "#ff0000",
  verde: "#00ff00",
  primarios: ["rojo", "azul", "amarillo"],
} satisfies Colores;

// palette.rojo es string (no string | string[])
const hex = palette.rojo.toUpperCase(); // ✅ TS sabe que es string
const first = palette.primarios[0];     // ✅ TS sabe que es string[]

console.log("\n=== SATISFIES ===");
console.log(`palette.rojo: ${hex}`);
console.log(`palette.primarios[0]: ${first}`);

// ═══ RESUMEN ═══
console.log("\n" + "=".repeat(60));
console.log("RESUMEN:");
console.log("=".repeat(60));
console.log(`
  function f(x: string): string;  → Overload signature
  function f(x: number): number;  → Overload signature
  function f(x: any): any { }     → Implementation

  as const                         → Tipos literales inmutables
  satisfies Tipo                   → Verifica sin perder inferencia

  💡 Overloads son útiles cuando una función tiene comportamiento
  diferente según el tipo de los argumentos de entrada.
`);
