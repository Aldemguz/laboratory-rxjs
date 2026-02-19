/**
 * ═══════════════════════════════════════════════════════════════════
 * LECCIÓN 09: CLASES AVANZADAS EN TYPESCRIPT
 * ═══════════════════════════════════════════════════════════════════
 *
 * TypeScript extiende las clases de JS con modificadores de acceso,
 * clases abstractas, implementación de interfaces, y más.
 *
 * Ejecutar: npm run learn:classes
 */
export {};

// ═══ CONCEPTO: Modificadores de acceso ═══
// 🔑 PUNTO CLAVE: Controlan la visibilidad de propiedades y métodos

class Persona {
  public nombre: string;      // Accesible desde cualquier lugar (por defecto)
  protected edad: number;     // Accesible solo en la clase y subclases
  private _email: string;     // Accesible SOLO en esta clase

  constructor(nombre: string, edad: number, email: string) {
    this.nombre = nombre;
    this.edad = edad;
    this._email = email;
  }

  // Getter - acceso controlado a propiedad privada
  get email(): string {
    return this._email;
  }

  // Setter con validación
  set email(nuevoEmail: string) {
    if (!nuevoEmail.includes("@")) {
      throw new Error("Email inválido");
    }
    this._email = nuevoEmail;
  }

  presentarse(): string {
    return `Soy ${this.nombre}, tengo ${this.edad} años`;
  }
}

const persona = new Persona("Ana", 30, "ana@test.com");
console.log("=== MODIFICADORES DE ACCESO ===");
console.log(persona.presentarse());
console.log(`Email (getter): ${persona.email}`);
// persona._email  // ❌ Error: private
// persona.edad    // ❌ Error: protected

// ═══ CONCEPTO: Parameter Properties (atajo del constructor) ═══
// 🔑 PUNTO CLAVE: Declarar y asignar propiedades directamente en el constructor

class Producto {
  // Esto declara Y asigna las propiedades automáticamente
  constructor(
    public readonly id: number,
    public nombre: string,
    public precio: number,
    private _stock: number = 0,
  ) {}

  get stock(): number { return this._stock; }

  vender(cantidad: number): boolean {
    if (this._stock >= cantidad) {
      this._stock -= cantidad;
      return true;
    }
    return false;
  }
}

const producto = new Producto(1, "Laptop", 999.99, 10);
console.log(`\n=== PARAMETER PROPERTIES ===`);
console.log(`${producto.nombre}: $${producto.precio} (stock: ${producto.stock})`);
producto.vender(3);
console.log(`Después de vender 3: stock = ${producto.stock}`);

// ═══ CONCEPTO: Clases abstractas ═══
// 🔑 PUNTO CLAVE: No se pueden instanciar directamente.
// Definen un "contrato" que las subclases DEBEN implementar.

abstract class Forma {
  constructor(public color: string) {}

  // Método abstracto: las subclases DEBEN implementarlo
  abstract calcularArea(): number;
  abstract calcularPerimetro(): number;

  // Método concreto: las subclases lo HEREDAN
  describir(): string {
    return `Forma ${this.color}, área: ${this.calcularArea().toFixed(2)}`;
  }
}

class Circulo extends Forma {
  constructor(public radio: number, color: string) {
    super(color); // Llamar al constructor del padre
  }

  calcularArea(): number {
    return Math.PI * this.radio ** 2;
  }

  calcularPerimetro(): number {
    return 2 * Math.PI * this.radio;
  }
}

class Rectangulo extends Forma {
  constructor(
    public ancho: number,
    public alto: number,
    color: string,
  ) {
    super(color);
  }

  calcularArea(): number {
    return this.ancho * this.alto;
  }

  calcularPerimetro(): number {
    return 2 * (this.ancho + this.alto);
  }
}

// const forma = new Forma("rojo"); // ❌ Error: no se puede instanciar clase abstracta
const circulo = new Circulo(5, "rojo");
const rectangulo = new Rectangulo(4, 6, "azul");

console.log(`\n=== CLASES ABSTRACTAS ===`);
console.log(circulo.describir());
console.log(rectangulo.describir());

// ═══ CONCEPTO: Implementar interfaces (implements) ═══
// 🔑 PUNTO CLAVE: Una clase puede implementar una o más interfaces

interface Serializable {
  serialize(): string;
  deserialize(data: string): void;
}

interface Validable {
  esValido(): boolean;
  errores(): string[];
}

class UsuarioModel implements Serializable, Validable {
  constructor(
    public nombre: string,
    public email: string,
  ) {}

  // Implementación de Serializable
  serialize(): string {
    return JSON.stringify({ nombre: this.nombre, email: this.email });
  }

  deserialize(data: string): void {
    const parsed = JSON.parse(data);
    this.nombre = parsed.nombre;
    this.email = parsed.email;
  }

  // Implementación de Validable
  esValido(): boolean {
    return this.errores().length === 0;
  }

  errores(): string[] {
    const errs: string[] = [];
    if (!this.nombre || this.nombre.length < 2) errs.push("Nombre muy corto");
    if (!this.email || !this.email.includes("@")) errs.push("Email inválido");
    return errs;
  }
}

const usuario = new UsuarioModel("Carlos", "carlos@test.com");
console.log(`\n=== IMPLEMENTS ===`);
console.log(`Serializado: ${usuario.serialize()}`);
console.log(`¿Válido?: ${usuario.esValido()}`);

const usuarioMalo = new UsuarioModel("", "sinArroba");
console.log(`Errores: [${usuarioMalo.errores()}]`);

// ═══ CONCEPTO: Clases genéricas ═══
class Repositorio<T extends { id: number }> {
  private items: Map<number, T> = new Map();

  guardar(item: T): void {
    this.items.set(item.id, item);
  }

  buscar(id: number): T | undefined {
    return this.items.get(id);
  }

  todos(): T[] {
    return Array.from(this.items.values());
  }

  eliminar(id: number): boolean {
    return this.items.delete(id);
  }

  contar(): number {
    return this.items.size;
  }
}

interface Tarea {
  id: number;
  titulo: string;
  completada: boolean;
}

const repoTareas = new Repositorio<Tarea>();
repoTareas.guardar({ id: 1, titulo: "Aprender TS", completada: false });
repoTareas.guardar({ id: 2, titulo: "Aprender RxJS", completada: false });

console.log(`\n=== CLASES GENÉRICAS ===`);
console.log(`Total tareas: ${repoTareas.contar()}`);
console.log(`Tarea 1: ${JSON.stringify(repoTareas.buscar(1))}`);

// ═══ CONCEPTO: Static members ═══
class Contador {
  private static instancia: Contador; // Singleton pattern
  private _cuenta: number = 0;

  private constructor() {} // Constructor privado para singleton

  static obtenerInstancia(): Contador {
    if (!Contador.instancia) {
      Contador.instancia = new Contador();
    }
    return Contador.instancia;
  }

  incrementar(): void { this._cuenta++; }
  get cuenta(): number { return this._cuenta; }
}

const c1 = Contador.obtenerInstancia();
const c2 = Contador.obtenerInstancia();
c1.incrementar();
c2.incrementar();
console.log(`\n=== STATIC / SINGLETON ===`);
console.log(`c1 === c2: ${c1 === c2}`); // true (misma instancia)
console.log(`Cuenta: ${c1.cuenta}`);     // 2

// ═══ RESUMEN ═══
console.log("\n" + "=".repeat(60));
console.log("RESUMEN - CLASES AVANZADAS:");
console.log("=".repeat(60));
console.log(`
  public / protected / private  → Modificadores de acceso
  constructor(public x: T)      → Parameter properties (atajo)
  abstract class                → No instanciable, define contrato
  implements Interface          → La clase cumple el contrato
  class<T>                      → Clase genérica
  static                        → Miembros de la clase, no instancia
  get / set                     → Propiedades computadas
  private constructor           → Patrón Singleton
`);
