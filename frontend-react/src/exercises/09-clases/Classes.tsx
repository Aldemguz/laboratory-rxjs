/**
 * ═══════════════════════════════════════════════════════════════════
 * EJERCICIO 09: Clases Avanzadas
 * ═══════════════════════════════════════════════════════════════════
 *
 * OBJETIVO: Practicar modificadores de acceso, clases abstractas,
 * implements, clases genéricas y el patrón singleton.
 *
 * INSTRUCCIONES:
 * - Agrega modificadores de acceso (public, private, protected)
 * - Crea la clase abstracta Forma con sus subclases
 * - Implementa la interfaz Validable en la clase
 * - Crea un Repositorio genérico
 */
import { useState } from "react";

// ❌ TODO: Agrega modificadores de acceso (public, private, protected)
// y usa parameter properties en el constructor
class Producto {
  id: any;        // ❌ Debería ser public readonly
  nombre: any;    // ❌ Debería ser public
  precio: any;    // ❌ Debería ser public
  stock: any;     // ❌ Debería ser private con getter

  constructor(id: any, nombre: any, precio: any, stock: any) {
    this.id = id;
    this.nombre = nombre;
    this.precio = precio;
    this.stock = stock;
  }

  // ❌ TODO: Agrega un getter para stock y un método vender(cantidad)
}

// ❌ TODO: Crea una clase abstracta `Forma` con:
// - constructor(public color: string)
// - abstract calcularArea(): number
// - abstract calcularPerimetro(): number
// - describir(): string (concreto, usa calcularArea())
//
// Luego crea subclases Circulo y Rectangulo que la implementen

// ❌ TODO: Define interface Validable { esValido(): boolean; errores(): string[]; }
// Luego crea una clase UsuarioModel que implemente Validable

// ❌ TODO: Crea una clase genérica Repositorio<T extends { id: number }>
// con métodos: guardar(item: T), buscar(id: number): T | undefined,
// todos(): T[], eliminar(id: number): boolean, contar(): number

const producto1 = new Producto(1, "Laptop", 999.99, 10);

export default function ClassesExercise() {
  const [items] = useState([
    { id: 1, nombre: "Laptop", precio: 999.99 },
    { id: 2, nombre: "Mouse", precio: 29.99 },
  ]);

  return (
    <div>
      <div className="page-header">
        <h2>09 · Clases Avanzadas</h2>
        <p>Ejercicio: Modificadores de acceso, abstract, implements y genéricos en clases.</p>
        <span className="tag exercise">ejercicio</span>
        <span className="tag generics">abstract</span>
        <span className="tag generics">implements</span>
        <span className="tag generics">private/protected</span>
      </div>

      <div className="ts-error">
        ❌ Las clases no tienen modificadores de acceso, ni son abstractas ni genéricas.
      </div>

      <div className="code-hint">
{`// PISTAS:

// Parameter properties:
class Producto {
  constructor(
    public readonly id: number,
    public nombre: string,
    public precio: number,
    private _stock: number = 0
  ) {}
  get stock(): number { return this._stock; }
}

// Clase abstracta:
abstract class Forma {
  constructor(public color: string) {}
  abstract calcularArea(): number;
  describir(): string { return \`Área: \${this.calcularArea().toFixed(2)}\`; }
}
class Circulo extends Forma {
  constructor(public radio: number, color: string) { super(color); }
  calcularArea(): number { return Math.PI * this.radio ** 2; }
}

// Clase genérica:
class Repositorio<T extends { id: number }> {
  private items: Map<number, T> = new Map();
  guardar(item: T): void { this.items.set(item.id, item); }
}`}
      </div>

      <div className="card">
        <h3>Producto (sin modificadores de acceso)</h3>
        <p>ID: {producto1.id} | Nombre: {producto1.nombre} | Precio: ${producto1.precio}</p>
        <p>Stock: {producto1.stock} (debería ser privado con getter)</p>
      </div>

      <div className="card">
        <h3>Items del Repositorio (sin implementar)</h3>
        <table className="generic-table">
          <thead><tr><th>ID</th><th>Nombre</th><th>Precio</th></tr></thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}><td>{item.id}</td><td>{item.nombre}</td><td>${item.precio}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
