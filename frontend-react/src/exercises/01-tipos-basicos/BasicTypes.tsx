/**
 * ═══════════════════════════════════════════════════════════════════
 * EJERCICIO 01: Tipos Básicos
 * ═══════════════════════════════════════════════════════════════════
 *
 * OBJETIVO: Tipar correctamente variables, funciones y parámetros
 * usando tipos primitivos, tuplas, unknown, void, never y literal types.
 *
 * INSTRUCCIONES:
 * - Reemplaza todos los `any` con el tipo correcto
 * - Corrige las funciones para que tengan tipos de retorno explícitos
 * - Usa `unknown` en vez de `any` donde corresponda
 */
import { useState } from "react";

export default function BasicTypesExercise() {
  // ❌ TODO: Tipar correctamente estas variables (no usar any)
  const [nombre, setNombre] = useState<any>("");
  const [edad, setEdad] = useState<any>(0);
  const [activo, setActivo] = useState<any>(true);

  // ❌ TODO: Tipar el array — debería ser number[]
  const numeros: any = [1, 2, 3, 4, 5];

  // ❌ TODO: Tipar la tupla — debería ser [string, number]
  const coordenada: any = ["Santander", 7.12];

  // ❌ TODO: Esta función debería retornar `void`, no `any`
  const saludar = (name: any): any => {
    console.log(`Hola, ${name}`);
  };

  // ❌ TODO: Usa literal types para restringir los valores
  // Debería ser: "norte" | "sur" | "este" | "oeste"
  const [direccion, setDireccion] = useState<any>("norte");

  // ❌ TODO: Esta función recibe `unknown`, no `any`
  // Debes hacer narrowing antes de usar el valor
  const procesarDato = (dato: any): string => {
    // TODO: Agrega typeof check antes de usar .toUpperCase()
    return dato.toUpperCase(); // ❌ Esto falla si dato no es string
  };

  // ❌ TODO: Tipar el objeto inline
  const config: any = {
    host: "localhost",
    port: 3000,
    debug: true,
  };

  // ❌ TODO: Esta función nunca retorna (lanza error) — tipo `never`
  const lanzarError = (msg: any) => {
    throw new Error(msg);
  };

  return (
    <div>
      <div className="page-header">
        <h2>01 · Tipos Básicos</h2>
        <p>Ejercicio: Reemplaza todos los <code>any</code> con tipos correctos.</p>
        <span className="tag exercise">ejercicio</span>
        <span className="tag generics">primitivos</span>
        <span className="tag generics">unknown</span>
        <span className="tag generics">never</span>
      </div>

      <div className="ts-error">
        ❌ Todo está tipado como `any`. Sin tipos, TypeScript no puede detectar errores.
      </div>

      <div className="code-hint">
{`// PISTA — Tipos que necesitas usar:
let nombre: string = "...";
let edad: number = 0;
let activo: boolean = true;
let numeros: number[] = [1, 2, 3];
let tupla: [string, number] = ["x", 1];
type Direccion = "norte" | "sur" | "este" | "oeste";
function saludar(name: string): void { ... }
function procesarDato(dato: unknown): string {
  if (typeof dato === "string") return dato.toUpperCase();
  return String(dato);
}
function lanzarError(msg: string): never { throw new Error(msg); }`}
      </div>

      <div className="card">
        <h3>Datos actuales</h3>
        <div className="form-group">
          <label>Nombre (string)</label>
          <input value={nombre} onChange={(e) => setNombre(e.target.value)} />
        </div>
        <div className="form-group">
          <label>Edad (number)</label>
          <input type="number" value={edad} onChange={(e) => setEdad(Number(e.target.value))} />
        </div>
        <div className="form-group">
          <label>Dirección (literal type)</label>
          <select value={direccion} onChange={(e) => setDireccion(e.target.value)}>
            <option value="norte">Norte</option>
            <option value="sur">Sur</option>
            <option value="este">Este</option>
            <option value="oeste">Oeste</option>
          </select>
        </div>
        <p>Activo: {activo ? "Sí" : "No"} | Números: [{numeros.join(", ")}]</p>
        <p>Coordenada: [{String(coordenada[0])}, {String(coordenada[1])}]</p>
        <p>Config: {JSON.stringify(config)}</p>
      </div>
    </div>
  );
}
