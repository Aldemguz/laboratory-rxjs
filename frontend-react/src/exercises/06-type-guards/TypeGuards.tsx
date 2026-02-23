/**
 * ═══════════════════════════════════════════════════════════════════
 * EJERCICIO 06: Type Guards
 * ═══════════════════════════════════════════════════════════════════
 *
 * OBJETIVO: Implementar type guards con typeof, instanceof, in,
 * y custom type predicates (parametro is Tipo).
 *
 * INSTRUCCIONES:
 * - Implementa type guards en las funciones indicadas
 * - Crea un custom type predicate con la sintaxis `is`
 * - Usa narrowing para acceder a propiedades específicas
 */

// ❌ TODO: Define estas interfaces
// interface Coche { tipo: "coche"; marca: string; ruedas: number; conducir(): string; }
// interface Barco { tipo: "barco"; nombre: string; ancla: boolean; navegar(): string; }
// interface Avion { tipo: "avion"; aerolinea: string; volar(): string; }
// type Vehiculo = Coche | Barco | Avion;

// ❌ TODO: Implementa esta función usando `in` guard o discriminated union
// Debería retornar el resultado de conducir(), navegar() o volar()
const usarVehiculo = (vehiculo: any): string => {
  // TODO: Usa "conducir" in vehiculo o vehiculo.tipo === "coche"
  return "???";
};

// ❌ TODO: Crea un custom type predicate:
// function esCoche(v: Vehiculo): v is Coche { return v.tipo === "coche"; }
const esCoche = (v: any): boolean => {
  return v?.tipo === "coche";
};

// ❌ TODO: Implementa typeof guard
// Debería manejar string, number y boolean de forma diferente
const procesarValor = (valor: any): string => {
  // TODO: if (typeof valor === "string") return `String: "${valor.toUpperCase()}"`;
  // TODO: if (typeof valor === "number") return `Number: ${valor.toFixed(2)}`;
  // TODO: return `Boolean: ${valor ? "verdadero" : "falso"}`;
  return String(valor);
};

// ❌ TODO: Implementa instanceof guard
class ApiError {
  constructor(public message: string, public status: number) {}
}
class NetworkError {
  constructor(public message: string, public retryable: boolean) {}
}

const manejarError = (error: any): string => {
  // TODO: if (error instanceof ApiError) return `API Error ${error.status}: ${error.message}`;
  // TODO: if (error instanceof NetworkError) return `Network: ${error.message} (retry: ${error.retryable})`;
  return String(error);
};

// Datos de prueba
const vehiculos: any[] = [
  { tipo: "coche", marca: "Toyota", ruedas: 4, conducir: () => "Conduciendo Toyota" },
  { tipo: "barco", nombre: "Titanic", ancla: true, navegar: () => "Navegando Titanic" },
  { tipo: "avion", aerolinea: "Avianca", volar: () => "Volando Avianca" },
];

export default function TypeGuardsExercise() {
  return (
    <div>
      <div className="page-header">
        <h2>06 · Type Guards</h2>
        <p>Ejercicio: Implementa typeof, instanceof, in y type predicates.</p>
        <span className="tag exercise">ejercicio</span>
        <span className="tag generics">typeof</span>
        <span className="tag generics">instanceof</span>
        <span className="tag generics">is</span>
      </div>

      <div className="ts-error">
        ❌ Sin type guards, TS no puede hacer narrowing del tipo.
      </div>

      <div className="code-hint">
{`// PISTAS:
// typeof guard:
if (typeof valor === "string") { valor.toUpperCase(); }

// instanceof guard:
if (error instanceof ApiError) { error.status; }

// in guard:
if ("conducir" in vehiculo) { vehiculo.conducir(); }

// Custom type predicate:
function esCoche(v: Vehiculo): v is Coche {
  return v.tipo === "coche";
}`}
      </div>

      <div className="card">
        <h3>Vehículos (in / discriminated union guard)</h3>
        {vehiculos.map((v, i) => (
          <p key={i}>[{v.tipo}] {usarVehiculo(v)} {esCoche(v) ? " — Es coche" : ""}</p>
        ))}
      </div>

      <div className="card">
        <h3>Procesar Valor (typeof guard)</h3>
        <p>procesarValor("hola") = {procesarValor("hola")}</p>
        <p>procesarValor(3.14) = {procesarValor(3.14)}</p>
        <p>procesarValor(true) = {procesarValor(true)}</p>
      </div>

      <div className="card">
        <h3>Manejar Error (instanceof guard)</h3>
        <p>{manejarError(new ApiError("No encontrado", 404))}</p>
        <p>{manejarError(new NetworkError("Timeout", true))}</p>
      </div>
    </div>
  );
}
