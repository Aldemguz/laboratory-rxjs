/**
 * ═══════════════════════════════════════════════════════════════════
 * EJERCICIO 04: Enums y Alternativas
 * ═══════════════════════════════════════════════════════════════════
 *
 * OBJETIVO: Usar enums, const enums, y alternativas (union literals,
 * as const) para representar conjuntos fijos de valores.
 *
 * INSTRUCCIONES:
 * - Define los enums indicados en los TODO
 * - Convierte magic strings a enums o literal unions
 * - Implementa la función de filtro usando el enum
 */
import { useState } from "react";

// ❌ TODO: Define un enum `EstadoPedido` con valores string:
// Pendiente = "PENDIENTE", Procesando = "PROCESANDO",
// Enviado = "ENVIADO", Entregado = "ENTREGADO", Cancelado = "CANCELADO"

// ❌ TODO: Define un enum numérico `Prioridad`:
// Baja = 1, Media = 2, Alta = 3, Urgente = 4

// ❌ TODO: Como alternativa a enum, crea un objeto `as const`:
// const CATEGORIAS = { Electronica: "electrónica", Muebles: "muebles", Ropa: "ropa" } as const;
// type Categoria = typeof CATEGORIAS[keyof typeof CATEGORIAS];

// ❌ TODO: Tipar este array con el enum EstadoPedido
const pedidos: any[] = [
  { id: 1, producto: "Laptop Pro", estado: "PENDIENTE", prioridad: 3 },
  { id: 2, producto: "Mouse", estado: "ENVIADO", prioridad: 1 },
  { id: 3, producto: "Teclado", estado: "PROCESANDO", prioridad: 2 },
  { id: 4, producto: "Monitor", estado: "ENTREGADO", prioridad: 4 },
  { id: 5, producto: "Silla", estado: "CANCELADO", prioridad: 2 },
];

// ❌ TODO: Esta función debería recibir `EstadoPedido` y retornar un string con el color CSS
const getColorEstado = (estado: any): string => {
  // Usa switch con el enum en vez de magic strings
  switch (estado) {
    case "PENDIENTE": return "var(--accent-amber)";
    case "PROCESANDO": return "var(--accent-blue)";
    case "ENVIADO": return "var(--accent-purple)";
    case "ENTREGADO": return "var(--accent-green)";
    case "CANCELADO": return "var(--accent-red)";
    default: return "var(--text-muted)";
  }
};

// ❌ TODO: Debería recibir `Prioridad` (enum numérico)
const getPrioridadLabel = (p: any): string => {
  switch (p) {
    case 1: return "Baja";
    case 2: return "Media";
    case 3: return "Alta";
    case 4: return "Urgente";
    default: return "???";
  }
};

export default function EnumsExercise() {
  const [filtro, setFiltro] = useState<any>("TODOS");

  const pedidosFiltrados = filtro === "TODOS"
    ? pedidos
    : pedidos.filter((p) => p.estado === filtro);

  return (
    <div>
      <div className="page-header">
        <h2>04 · Enums y Alternativas</h2>
        <p>Ejercicio: Define enums y reemplaza los magic strings.</p>
        <span className="tag exercise">ejercicio</span>
        <span className="tag generics">enum</span>
        <span className="tag generics">as const</span>
      </div>

      <div className="ts-error">
        ❌ Magic strings como "PENDIENTE", "ENVIADO" no tienen validación.
        Un typo como "PENDIIENTE" no sería detectado por TS.
      </div>

      <div className="code-hint">
{`// PISTA:
enum EstadoPedido {
  Pendiente = "PENDIENTE",
  Procesando = "PROCESANDO",
  Enviado = "ENVIADO",
  Entregado = "ENTREGADO",
  Cancelado = "CANCELADO",
}

enum Prioridad { Baja = 1, Media = 2, Alta = 3, Urgente = 4 }

// Alternativa sin enum:
const CATEGORIAS = { Electronica: "electrónica", ... } as const;
type Categoria = typeof CATEGORIAS[keyof typeof CATEGORIAS];`}
      </div>

      <div className="card">
        <h3>Filtrar por Estado</h3>
        <div className="btn-group" style={{ marginBottom: "1rem", flexWrap: "wrap" }}>
          {["TODOS", "PENDIENTE", "PROCESANDO", "ENVIADO", "ENTREGADO", "CANCELADO"].map((e) => (
            <button key={e} className={`btn ${filtro === e ? "btn-primary" : "btn-secondary"}`} onClick={() => setFiltro(e)}>
              {e}
            </button>
          ))}
        </div>

        <table className="generic-table">
          <thead><tr><th>ID</th><th>Producto</th><th>Estado</th><th>Prioridad</th></tr></thead>
          <tbody>
            {pedidosFiltrados.map((p) => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>{p.producto}</td>
                <td style={{ color: getColorEstado(p.estado) }}>{p.estado}</td>
                <td>{getPrioridadLabel(p.prioridad)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
