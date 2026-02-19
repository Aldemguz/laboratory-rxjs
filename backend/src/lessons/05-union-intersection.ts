/**
 * ═══════════════════════════════════════════════════════════════════
 * LECCIÓN 05: UNION & INTERSECTION TYPES
 * ═══════════════════════════════════════════════════════════════════
 *
 * Union (|): el valor puede ser UNO de varios tipos
 * Intersection (&): el valor debe ser TODOS los tipos combinados
 *
 * Ejecutar: npm run learn:unions
 */
export {};

// ═══ CONCEPTO: Union Types (|) ═══
// 🔑 PUNTO CLAVE: "O esto O aquello". El valor es UNO de los tipos listados.

type StringONumero = string | number;

function mostrarId(id: StringONumero): string {
  // 📝 NOTA: Dentro de la función, TS solo permite operaciones
  // comunes a AMBOS tipos, a menos que hagas narrowing
  if (typeof id === "string") {
    return id.toUpperCase(); // TS sabe que es string aquí
  }
  return id.toFixed(2); // TS sabe que es number aquí
}

console.log("=== UNION TYPES ===");
console.log(`mostrarId("abc") = "${mostrarId("abc")}"`);
console.log(`mostrarId(42) = "${mostrarId(42)}"`);

// ═══ CONCEPTO: Discriminated Unions (Uniones discriminadas) ═══
// 🔑 PUNTO CLAVE: Patrón MUY importante. Cada variante tiene una propiedad
// "discriminante" que permite a TS hacer narrowing automático.

type Exito = {
  tipo: "exito";
  data: string;
  codigo: number;
};

type ErrorResp = {
  tipo: "error";
  mensaje: string;
  codigo: number;
};

type Cargando = {
  tipo: "cargando";
};

type EstadoAPI = Exito | ErrorResp | Cargando;

// TS hace narrowing basado en la propiedad 'tipo'
function manejarEstado(estado: EstadoAPI): string {
  switch (estado.tipo) {
    case "exito":
      // TS sabe que aquí tiene .data y .codigo
      return `✅ Éxito (${estado.codigo}): ${estado.data}`;
    case "error":
      // TS sabe que aquí tiene .mensaje y .codigo
      return `❌ Error (${estado.codigo}): ${estado.mensaje}`;
    case "cargando":
      // TS sabe que aquí solo tiene .tipo
      return "⏳ Cargando...";
  }
}

console.log("\n=== DISCRIMINATED UNIONS ===");
console.log(manejarEstado({ tipo: "exito", data: "usuarios", codigo: 200 }));
console.log(manejarEstado({ tipo: "error", mensaje: "no encontrado", codigo: 404 }));
console.log(manejarEstado({ tipo: "cargando" }));

// 💡 TIP: Este patrón es ESENCIAL en Redux, gestión de estado, y manejo de respuestas API

// ═══ CONCEPTO: Exhaustive check con never ═══
// Garantiza que manejas TODAS las variantes de un union

function manejarEstadoExhaustivo(estado: EstadoAPI): string {
  switch (estado.tipo) {
    case "exito": return estado.data;
    case "error": return estado.mensaje;
    case "cargando": return "cargando";
    default:
      // Si agregas un nuevo tipo al union y olvidas manejarlo aquí,
      // TS dará error porque 'estado' no será assignable a 'never'
      const _exhaustive: never = estado;
      return _exhaustive;
  }
}

// ═══ CONCEPTO: Intersection Types (&) ═══
// 🔑 PUNTO CLAVE: "Esto Y aquello". El valor COMBINA todos los tipos.

type ConNombre = {
  nombre: string;
};

type ConEmail = {
  email: string;
};

type ConEdad = {
  edad: number;
};

// Intersection: debe tener TODAS las propiedades
type PersonaCompleta = ConNombre & ConEmail & ConEdad;

const personaCompleta: PersonaCompleta = {
  nombre: "Laura",
  email: "laura@test.com",
  edad: 32,
};

console.log("\n=== INTERSECTION TYPES ===");
console.log(`PersonaCompleta: ${JSON.stringify(personaCompleta)}`);

// ═══ CONCEPTO: Intersection con interfaces ═══
interface Serializable {
  serialize(): string;
}

interface Loggable {
  log(): void;
}

// 📝 NOTA: Las clases pueden implementar intersecciones
type SerializableYLoggable = Serializable & Loggable;

class Entidad implements SerializableYLoggable {
  constructor(private datos: Record<string, unknown>) {}

  serialize(): string {
    return JSON.stringify(this.datos);
  }

  log(): void {
    console.log(`[LOG]: ${this.serialize()}`);
  }
}

const entidad = new Entidad({ id: 1, tipo: "usuario" });
console.log(`\nEntidad serializada: ${entidad.serialize()}`);
entidad.log();

// ═══ CONCEPTO: Union vs Intersection - diferencia visual ═══
// Piénsalo así con conjuntos:
//
//   Union (A | B):        acepta valores de A, de B, o de ambos
//   Intersection (A & B): SOLO acepta valores que cumplan A Y B
//
//   Con propiedades de objetos:
//   Union: el resultado tiene las propiedades COMUNES (las que ambos comparten)
//   Intersection: el resultado tiene TODAS las propiedades (la suma)

// ═══ CONCEPTO: Template Literal Types ═══
// 🔑 PUNTO CLAVE: Puedes crear tipos string dinámicos

type Evento = "click" | "hover" | "focus";
type Handler = `on${Capitalize<Evento>}`; // "onClick" | "onHover" | "onFocus"

type Metodo = "get" | "post" | "put" | "delete";
type Ruta = "/users" | "/products";
type Endpoint = `${Uppercase<Metodo>} ${Ruta}`;
// "GET /users" | "GET /products" | "POST /users" | ... (todas las combinaciones)

const handler: Handler = "onClick";
const endpoint: Endpoint = "GET /users";

console.log("\n=== TEMPLATE LITERAL TYPES ===");
console.log(`Handler: ${handler}`);
console.log(`Endpoint: ${endpoint}`);

// ═══ RESUMEN ═══
console.log("\n" + "=".repeat(60));
console.log("RESUMEN - UNION & INTERSECTION:");
console.log("=".repeat(60));
console.log(`
  A | B                    → Union: es A o B
  A & B                    → Intersection: es A y B
  { tipo: "x" } | {...}   → Discriminated union (narrowing auto)
  never en default         → Exhaustive check
  \`on\${Evento}\`            → Template literal types

  💡 Las discriminated unions son uno de los patrones
  más poderosos e importantes de TypeScript.
`);
