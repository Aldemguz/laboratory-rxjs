/**
 * ═══════════════════════════════════════════════════════════════════
 * EJERCICIO 03: Generics — Tabla Genérica Reutilizable
 * ═══════════════════════════════════════════════════════════════════
 *
 * OBJETIVO:
 * Crear un componente <DataTable> que acepte CUALQUIER tipo de dato
 * y renderice sus columnas de forma segura usando generics.
 *
 * INSTRUCCIONES:
 * - Reemplaza todos los `any` con genéricos apropiados
 * - Usa `keyof T` para las claves de columna
 * - Añade un constraint `T extends { id: number | string }`
 */
import { useState } from "react";
import type { User, Product } from "../../types";

// ❌ TODO: Esta interfaz debería ser genérica: TableColumn<T>
interface TableColumn {
  key: string;           // ❌ Debería ser `keyof T`
  header: string;
  render?: (value: any, item: any) => React.ReactNode;
}

// ❌ TODO: Las props deberían ser genéricas: DataTableProps<T>
interface DataTableProps {
  data: any[];             // ❌ Debería ser T[]
  columns: TableColumn[];  // ❌ Debería ser TableColumn<T>[]
  title?: string;
}

// ❌ TODO: El componente debería ser genérico con constraint
function DataTable({ data, columns, title }: DataTableProps) {
  return (
    <div className="card">
      {title && <h3>{title}</h3>}
      <table className="generic-table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={String(col.key)}>{col.header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((item, index) => (
            <tr key={index}>
              {columns.map((col) => (
                <td key={String(col.key)}>
                  {col.render
                    ? col.render(item[col.key], item)
                    : String(item[col.key] ?? "")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const sampleUsers: User[] = [
  { id: 1, nombre: "Linda Montoya", email: "lmontoya@test.com", ciudad: "Santander" },
  { id: 2, nombre: "Jorge López", email: "jlopez@test.com", ciudad: "Santander" },
  { id: 3, nombre: "Aldemaro Guzmán", email: "aguzman@test.com", ciudad: "Guanare" },
];

const sampleProducts: Product[] = [
  { id: 1, nombre: "Laptop Pro", precio: 1299.99, categoria: "electrónica", stock: 15 },
  { id: 2, nombre: "Mouse Inalámbrico", precio: 29.99, categoria: "electrónica", stock: 120 },
  { id: 3, nombre: "Silla Ergonómica", precio: 299.99, categoria: "muebles", stock: 8 },
];

export default function GenericTableExercise() {
  const [showUsers, setShowUsers] = useState(true);

  // ❌ "apellido" NO existe en User, pero TS no detecta el error
  const userColumns: TableColumn[] = [
    { key: "id", header: "ID" },
    { key: "nombre", header: "Nombre" },
    { key: "email", header: "Email" },
    { key: "apellido", header: "Apellido" },  // ❌ ¡No existe en User!
    { key: "ciudad", header: "Ciudad" },
  ];

  const productColumns: TableColumn[] = [
    { key: "id", header: "ID" },
    { key: "nombre", header: "Producto" },
    { key: "precio", header: "Precio", render: (val: any) => `$${val.toFixed(2)}` },
    { key: "descuento", header: "Descuento" },  // ❌ ¡No existe en Product!
    { key: "stock", header: "Stock" },
  ];

  return (
    <div>
      <div className="page-header">
        <h2>03 · Generics — Tabla Genérica</h2>
        <p>Ejercicio: Reemplaza <code>any</code> con genéricos tipados.</p>
        <span className="tag exercise">ejercicio</span>
        <span className="tag generics">Generics</span>
        <span className="tag generics">keyof T</span>
      </div>

      <div className="ts-error">
        ❌ Las columnas "apellido" y "descuento" no existen pero TS no lo detecta.
      </div>

      <div className="code-hint">
{`// PISTA:
interface TableColumn<T> {
  key: keyof T;
  header: string;
  render?: (value: T[keyof T], item: T) => React.ReactNode;
}
function DataTable<T extends { id: number | string }>(props: DataTableProps<T>)`}
      </div>

      <div className="btn-group" style={{ marginBottom: "1.5rem" }}>
        <button className={`btn ${showUsers ? "btn-primary" : "btn-secondary"}`} onClick={() => setShowUsers(true)}>Usuarios</button>
        <button className={`btn ${!showUsers ? "btn-primary" : "btn-secondary"}`} onClick={() => setShowUsers(false)}>Productos</button>
      </div>

      {showUsers
        ? <DataTable data={sampleUsers} columns={userColumns} title="Tabla de Usuarios" />
        : <DataTable data={sampleProducts} columns={productColumns} title="Tabla de Productos" />}
    </div>
  );
}
