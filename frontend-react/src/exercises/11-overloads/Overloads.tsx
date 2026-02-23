/**
 * ═══════════════════════════════════════════════════════════════════
 * EJERCICIO 11: Function Overloads & as const / satisfies
 * ═══════════════════════════════════════════════════════════════════
 *
 * OBJETIVO: Practicar function overloads, as const y satisfies.
 *
 * INSTRUCCIONES:
 * - Agrega overload signatures a las funciones
 * - Usa `as const` para crear tipos literales inmutables
 * - Usa `satisfies` para validar sin perder inferencia
 */

// ❌ TODO: Agrega overload signatures para `procesar`:
// function procesar(valor: string): string;
// function procesar(valor: number): number;
// function procesar(valor: boolean): string;
const procesar = (valor: any): any => {
  if (typeof valor === "string") return valor.toUpperCase();
  if (typeof valor === "number") return valor * 2;
  return valor ? "verdadero" : "falso";
};

// ❌ TODO: Agrega overloads para `crearFecha`:
// function crearFecha(timestamp: number): Date;
// function crearFecha(año: number, mes: number, dia: number): Date;
const crearFecha = (...args: any[]): Date => {
  if (args.length === 3) return new Date(args[0], args[1] - 1, args[2]);
  return new Date(args[0]);
};

// ❌ TODO: Usa `as const` para hacer el array inmutable
// Los valores deberían inferirse como literal types, no como string
const colores = ["rojo", "verde", "azul"]; // ❌ tipo: string[] → debería ser readonly ["rojo", "verde", "azul"]

// ❌ TODO: Extrae el tipo union del array con `as const`:
// type Color = typeof colores[number]; // "rojo" | "verde" | "azul"

// ❌ TODO: Usa `as const` en este objeto de configuración
const appConfig = {
  api: "https://api.example.com",
  timeout: 5000,
  retry: true,
}; // ❌ Sin as const, los tipos son string, number, boolean (amplios)

// ❌ TODO: Usa `satisfies` para validar el tipo sin perder inferencia
// type PaletaColores = Record<string, string | string[]>;
// const palette = { ... } satisfies PaletaColores;
const palette: any = {
  rojo: "#ff0000",
  verde: "#00ff00",
  primarios: ["rojo", "azul", "amarillo"],
};

export default function OverloadsExercise() {
  return (
    <div>
      <div className="page-header">
        <h2>11 · Overloads, as const & satisfies</h2>
        <p>Ejercicio: Agrega overloads, usa <code>as const</code> y <code>satisfies</code>.</p>
        <span className="tag exercise">ejercicio</span>
        <span className="tag generics">overloads</span>
        <span className="tag generics">as const</span>
        <span className="tag generics">satisfies</span>
      </div>

      <div className="ts-error">
        ❌ Sin overloads, TS no sabe el tipo de retorno según los argumentos.
        Sin as const, los valores son tipos amplios (string en vez de "rojo").
      </div>

      <div className="code-hint">
{`// PISTAS:

// Overloads:
function procesar(valor: string): string;
function procesar(valor: number): number;
function procesar(valor: boolean): string;
function procesar(valor: string | number | boolean): string | number {
  // implementación
}

// as const:
const colores = ["rojo", "verde", "azul"] as const;
type Color = typeof colores[number]; // "rojo" | "verde" | "azul"

// satisfies (TS 4.9+):
type Paleta = Record<string, string | string[]>;
const palette = {
  rojo: "#ff0000",
  primarios: ["rojo", "azul"],
} satisfies Paleta;
// palette.rojo es string (no string | string[])!`}
      </div>

      <div className="card">
        <h3>Function Overloads</h3>
        <p>procesar("hola") = "{procesar("hola")}" (debería retornar string)</p>
        <p>procesar(21) = {procesar(21)} (debería retornar number)</p>
        <p>procesar(true) = "{procesar(true)}" (debería retornar string)</p>
      </div>

      <div className="card">
        <h3>as const</h3>
        <p>Colores: [{colores.join(", ")}]</p>
        <p style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
          Sin as const, el tipo es string[]. Con as const, es readonly ["rojo", "verde", "azul"].
        </p>
        <p>Config: {JSON.stringify(appConfig)}</p>
      </div>

      <div className="card">
        <h3>satisfies</h3>
        <p>palette.rojo = {palette.rojo}</p>
        <p>palette.primarios = [{palette.primarios?.join(", ")}]</p>
      </div>
    </div>
  );
}
