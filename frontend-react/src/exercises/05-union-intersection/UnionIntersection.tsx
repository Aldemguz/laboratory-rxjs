/**
 * ═══════════════════════════════════════════════════════════════════
 * EJERCICIO 05: Union & Intersection Types
 * ═══════════════════════════════════════════════════════════════════
 *
 * OBJETIVO: Practicar union (|) e intersection (&) types,
 * discriminated unions y exhaustive checks con never.
 *
 * INSTRUCCIONES:
 * - Define los tipos union e intersection indicados
 * - Implementa discriminated unions para estados de API
 * - Agrega exhaustive check con never en los switch
 */
import { useState } from "react";

// ❌ TODO: Define un type para el estado de una petición API
// Debería ser una discriminated union con 3 variantes:
//   { estado: "cargando" }
//   { estado: "exito"; data: string; codigo: number }
//   { estado: "error"; mensaje: string; codigo: number }
// Por ahora todo es `any`:
type EstadoAPI = any;

// ❌ TODO: Define types para intersection
// type ConNombre = { nombre: string };
// type ConEmail = { email: string };
// type ConEdad = { edad: number };
// type PersonaCompleta = ConNombre & ConEmail & ConEdad;

// ❌ TODO: Esta función debería usar switch + discriminated union
// para acceder a las propiedades de cada variante con seguridad
const renderEstado = (estado: any): string => {
  if (estado.estado === "cargando") return "Cargando...";
  if (estado.estado === "exito") return `Éxito (${estado.codigo}): ${estado.data}`;
  if (estado.estado === "error") return `Error (${estado.codigo}): ${estado.mensaje}`;
  return "Desconocido";
};

// ❌ TODO: Esta función debería aceptar `string | number`
// y hacer narrowing con typeof para retornar el tipo correcto
const formatearId = (id: any): string => {
  // TODO: if (typeof id === "string") return id.toUpperCase();
  // TODO: return id.toFixed(0);
  return String(id);
};

// ❌ TODO: Define un template literal type
// type Metodo = "get" | "post" | "put" | "delete";
// type Ruta = "/users" | "/products";
// type Endpoint = `${Uppercase<Metodo>} ${Ruta}`;

export default function UnionIntersectionExercise() {
  const [estados] = useState<any[]>([
    { estado: "exito", data: "Lista de usuarios", codigo: 200 },
    { estado: "error", mensaje: "No encontrado", codigo: 404 },
    { estado: "cargando" },
  ]);

  return (
    <div>
      <div className="page-header">
        <h2>05 · Union & Intersection Types</h2>
        <p>Ejercicio: Define discriminated unions e intersections.</p>
        <span className="tag exercise">ejercicio</span>
        <span className="tag generics">union |</span>
        <span className="tag generics">intersection &</span>
        <span className="tag generics">never</span>
      </div>

      <div className="ts-error">
        ❌ Sin discriminated unions, TS no puede hacer narrowing automático.
      </div>

      <div className="code-hint">
{`// PISTA — Discriminated Union:
type EstadoAPI =
  | { estado: "cargando" }
  | { estado: "exito"; data: string; codigo: number }
  | { estado: "error"; mensaje: string; codigo: number };

// Narrowing con switch:
switch (e.estado) {
  case "exito":   return e.data;    // TS sabe que tiene .data
  case "error":   return e.mensaje; // TS sabe que tiene .mensaje
  case "cargando": return "...";
  default: const _: never = e;     // Exhaustive check
}

// Intersection:
type PersonaCompleta = ConNombre & ConEmail & ConEdad;`}
      </div>

      <div className="card">
        <h3>Estados de API (discriminated union)</h3>
        {estados.map((e, i) => (
          <div key={i} className={e.estado === "error" ? "ts-error" : e.estado === "exito" ? "ts-success" : "code-hint"}>
            {renderEstado(e)}
          </div>
        ))}
      </div>

      <div className="card">
        <h3>Formatear ID (union type: string | number)</h3>
        <p>formatearId("abc-123") = "{formatearId("abc-123")}"</p>
        <p>formatearId(42) = "{formatearId(42)}"</p>
      </div>
    </div>
  );
}
