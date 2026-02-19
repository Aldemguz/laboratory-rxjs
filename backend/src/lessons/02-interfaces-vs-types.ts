/**
 * ═══════════════════════════════════════════════════════════════════
 * LECCIÓN 02: INTERFACES vs TYPE ALIASES
 * ═══════════════════════════════════════════════════════════════════
 *
 * Ambos definen la "forma" de los datos, pero tienen diferencias clave.
 *
 * Ejecutar: npm run learn:interfaces
 */
export {};

// ═══ CONCEPTO: Interface ═══
// Define un CONTRATO: la forma que debe tener un objeto.
// Las interfaces son ABIERTAS (se pueden extender/fusionar).

// 🔑 PUNTO CLAVE: Las interfaces se usan principalmente para definir formas de objetos
interface Usuario {
  id: number;
  nombre: string;
  email: string;
  edad?: number; // Propiedad opcional
  readonly createdAt: Date; // No se puede modificar después de crear
}

// Implementar la interface
const usuario1: Usuario = {
  id: 1,
  nombre: "Jorge",
  email: "jorge@test.com",
  createdAt: new Date(),
  // edad es opcional, no es necesario incluirla
};

console.log("=== INTERFACES ===");
console.log(`Usuario: ${JSON.stringify(usuario1, null, 2)}`);

// ═══ CONCEPTO: Extender interfaces (herencia) ═══
// Una interface puede extender otra(s)

interface Persona {
  nombre: string;
  edad: number;
}

interface Empleado extends Persona {
  empresa: string;
  salario: number;
}

// 🔑 PUNTO CLAVE: Empleado HEREDA nombre y edad de Persona
const empleado: Empleado = {
  nombre: "Jorge",
  edad: 30,
  empresa: "TechCorp",
  salario: 50000,
};

console.log(`\nEmpleado (extiende Persona): ${JSON.stringify(empleado)}`);

// ═══ CONCEPTO: Múltiple herencia de interfaces ═══
interface ConDireccion {
  direccion: string;
  ciudad: string;
}

interface EmpleadoCompleto extends Persona, ConDireccion {
  empresa: string;
}

const empleadoCompleto: EmpleadoCompleto = {
  nombre: "Ana",
  edad: 28,
  direccion: "Calle 123",
  ciudad: "Bogotá",
  empresa: "DevCorp",
};

console.log(`\nMúltiple herencia: ${JSON.stringify(empleadoCompleto)}`);

// ═══ CONCEPTO: Declaration Merging (fusión de declaraciones) ═══
// 🔑 PUNTO CLAVE: Las interfaces con el MISMO NOMBRE se FUSIONAN automáticamente
// Esto NO es posible con type aliases

interface Config {
  host: string;
  port: number;
}

interface Config {
  debug: boolean; // Se fusiona con la declaración anterior
}

// Ahora Config tiene: host, port Y debug
const config: Config = {
  host: "localhost",
  port: 3000,
  debug: true,
};

console.log(`\nDeclaration Merging: ${JSON.stringify(config)}`);

// 💡 TIP: Declaration merging es muy útil para extender tipos de librerías externas
// Por ejemplo, extender Express.Request para agregar propiedades personalizadas

// ═══ CONCEPTO: Interface para funciones ═══
interface OperacionMatematica {
  (a: number, b: number): number;
}

const sumar: OperacionMatematica = (a, b) => a + b;
const multiplicar: OperacionMatematica = (a, b) => a * b;

console.log(`\nInterface para funciones: sumar(2,3) = ${sumar(2, 3)}`);
console.log(`multiplicar(4,5) = ${multiplicar(4, 5)}`);

// ═══ CONCEPTO: Interface con index signatures ═══
// Cuando no conoces las propiedades de antemano

interface Diccionario {
  [clave: string]: string;
}

const traducciones: Diccionario = {
  hello: "hola",
  world: "mundo",
  goodbye: "adiós",
};

console.log(`\nIndex Signature: ${JSON.stringify(traducciones)}`);

// ═══════════════════════════════════════════════════
// AHORA VEAMOS TYPE ALIASES
// ═══════════════════════════════════════════════════

// ═══ CONCEPTO: Type Alias ═══
// Crea un NOMBRE para cualquier tipo (no solo objetos)

// 🔑 PUNTO CLAVE: 'type' puede representar CUALQUIER tipo, no solo objetos
type ID = string | number; // Union type
type Coordenadas = [number, number]; // Tupla
type Callback = (data: string) => void; // Función
type Nullable<T> = T | null; // Genérico

const userId: ID = "abc-123";
const punto: Coordenadas = [10, 20];
const miFuncion: Callback = (data) => console.log(data);
const valorNullable: Nullable<string> = null;

console.log("\n=== TYPE ALIASES ===");
console.log(`ID (union): ${userId}`);
console.log(`Coordenadas (tupla): [${punto}]`);
console.log(`Nullable<string>: ${valorNullable}`);

// ═══ CONCEPTO: Type para objetos (similar a interface) ═══
type Producto = {
  id: number;
  nombre: string;
  precio: number;
  enStock?: boolean;
};

const producto: Producto = {
  id: 1,
  nombre: "Laptop",
  precio: 999.99,
};

console.log(`\nType objeto: ${JSON.stringify(producto)}`);

// ═══ CONCEPTO: Intersection Types (& - combinación) ═══
// 🔑 PUNTO CLAVE: Con types usas & para combinar, con interfaces usas extends

type ConTimestamp = {
  createdAt: Date;
  updatedAt: Date;
};

type ProductoConTimestamp = Producto & ConTimestamp;

const productoCompleto: ProductoConTimestamp = {
  id: 2,
  nombre: "Mouse",
  precio: 29.99,
  createdAt: new Date(),
  updatedAt: new Date(),
};

console.log(`\nIntersection (&): ${JSON.stringify(productoCompleto)}`);

// ═══ CONCEPTO: Discriminated Unions ═══
// 🔑 PUNTO CLAVE: Patrón poderoso con types. Cada variante tiene una propiedad "discriminante"

type Forma =
  | { tipo: "circulo"; radio: number }
  | { tipo: "rectangulo"; ancho: number; alto: number }
  | { tipo: "triangulo"; base: number; altura: number };

// TypeScript puede hacer narrowing basado en la propiedad 'tipo'
function calcularArea(forma: Forma): number {
  switch (forma.tipo) {
    case "circulo":
      return Math.PI * forma.radio ** 2; // TS sabe que tiene 'radio'
    case "rectangulo":
      return forma.ancho * forma.alto; // TS sabe que tiene 'ancho' y 'alto'
    case "triangulo":
      return (forma.base * forma.altura) / 2; // TS sabe que tiene 'base' y 'altura'
  }
}

console.log("\n=== DISCRIMINATED UNIONS ===");
console.log(`Área círculo (r=5): ${calcularArea({ tipo: "circulo", radio: 5 }).toFixed(2)}`);
console.log(`Área rectángulo (4x6): ${calcularArea({ tipo: "rectangulo", ancho: 4, alto: 6 })}`);

// ═══════════════════════════════════════════════════
// COMPARACIÓN: ¿CUÁNDO USAR CADA UNO?
// ═══════════════════════════════════════════════════

console.log("\n" + "=".repeat(60));
console.log("¿CUÁNDO USAR INTERFACE vs TYPE?");
console.log("=".repeat(60));
console.log(`
  USA INTERFACE cuando:
  ✅ Defines la forma de un objeto o clase
  ✅ Necesitas declaration merging (extender tipos de librerías)
  ✅ Defines contratos que las clases deben implementar
  ✅ Quieres herencia con 'extends'

  USA TYPE cuando:
  ✅ Necesitas union types (A | B)
  ✅ Necesitas intersection types (A & B)
  ✅ Defines tuplas, primitivos, o funciones
  ✅ Necesitas mapped types o conditional types
  ✅ Discriminated unions

  📝 NOTA: Para objetos simples, ambos funcionan igual.
  La convención en muchos proyectos es usar 'interface' para objetos
  y 'type' para todo lo demás.
`);
