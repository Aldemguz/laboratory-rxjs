/**
 * ═══════════════════════════════════════════════════════════════════
 * LECCIÓN 04: ENUMS (ENUMERACIONES)
 * ═══════════════════════════════════════════════════════════════════
 *
 * Los enums permiten definir un conjunto de CONSTANTES CON NOMBRE.
 * Son útiles cuando tienes un grupo fijo de valores relacionados.
 *
 * Ejecutar: npm run learn:enums
 */
export {};

// ═══ CONCEPTO: Enum numérico ═══
// Por defecto, los valores son números empezando desde 0

enum Direccion {
  Norte,    // 0
  Sur,      // 1
  Este,     // 2
  Oeste,    // 3
}

console.log("=== ENUMS NUMÉRICOS ===");
console.log(`Direccion.Norte = ${Direccion.Norte}`);   // 0
console.log(`Direccion.Sur = ${Direccion.Sur}`);       // 1
console.log(`Direccion[0] = "${Direccion[0]}"`);       // "Norte" (reverse mapping)

// 🔑 PUNTO CLAVE: Los enums numéricos tienen "reverse mapping"
// Puedes ir del valor al nombre y viceversa

// ═══ CONCEPTO: Enum numérico con valor inicial ═══
enum HttpStatus {
  OK = 200,
  Created = 201,
  BadRequest = 400,
  Unauthorized = 401,
  NotFound = 404,
  InternalError = 500,
}

console.log(`\nHttpStatus.OK = ${HttpStatus.OK}`);             // 200
console.log(`HttpStatus.NotFound = ${HttpStatus.NotFound}`);   // 404

// ═══ CONCEPTO: Enum de strings ═══
// 🔑 PUNTO CLAVE: Los enums de strings NO tienen reverse mapping,
// pero son más legibles en logs y debugging

enum Color {
  Rojo = "ROJO",
  Verde = "VERDE",
  Azul = "AZUL",
  Amarillo = "AMARILLO",
}

console.log(`\n=== ENUMS DE STRING ===`);
console.log(`Color.Rojo = "${Color.Rojo}"`);     // "ROJO"
console.log(`Color.Verde = "${Color.Verde}"`);   // "VERDE"

// 💡 TIP: Los string enums son preferidos en la mayoría de casos
// porque los valores son más descriptivos

// ═══ CONCEPTO: Enum heterogéneo (mezcla de tipos) ═══
// ⚠️ CUIDADO: Evita mezclar tipos en enums. Es válido pero confuso.

enum Mixto {
  No = 0,
  Si = "SI",
}

// ═══ CONCEPTO: const enum ═══
// 🔑 PUNTO CLAVE: Los const enums se ELIMINAN en compilación.
// Se reemplazan directamente por sus valores (inline).
// Son más eficientes pero no permiten reverse mapping.

const enum Talla {
  XS = "XS",
  S = "S",
  M = "M",
  L = "L",
  XL = "XL",
}

// En el JS compilado, esto se convierte en: const miTalla = "M"
// No se genera el objeto enum
const miTalla = Talla.M;

console.log(`\n=== CONST ENUM ===`);
console.log(`Talla.M = "${miTalla}" (inline, sin objeto enum en runtime)`);

// ═══ CONCEPTO: Enum como tipo ═══
// Los enums se pueden usar como tipos para restringir valores

function mover(direccion: Direccion): string {
  switch (direccion) {
    case Direccion.Norte: return "Moviendo al norte ⬆️";
    case Direccion.Sur: return "Moviendo al sur ⬇️";
    case Direccion.Este: return "Moviendo al este ➡️";
    case Direccion.Oeste: return "Moviendo al oeste ⬅️";
  }
}

console.log(`\n=== ENUM COMO TIPO ===`);
console.log(mover(Direccion.Norte));
console.log(mover(Direccion.Este));

// ═══ CONCEPTO: Enum con métodos (namespace merging) ═══
// Puedes agregar funciones a un enum usando un namespace

enum Planeta {
  Mercurio = 1,
  Venus = 2,
  Tierra = 3,
  Marte = 4,
}

namespace Planeta {
  export function esHabitable(planeta: Planeta): boolean {
    return planeta === Planeta.Tierra;
  }
}

console.log(`\n=== ENUM CON MÉTODOS ===`);
console.log(`¿Tierra es habitable? ${Planeta.esHabitable(Planeta.Tierra)}`);
console.log(`¿Marte es habitable? ${Planeta.esHabitable(Planeta.Marte)}`);

// ═══ CONCEPTO: Alternativas a Enums ═══
// 📝 NOTA: Muchos desarrolladores prefieren NO usar enums y usar alternativas

// Alternativa 1: Union de literales (más simple y sin código extra en runtime)
type DireccionAlt = "norte" | "sur" | "este" | "oeste";
const dir: DireccionAlt = "norte";

// Alternativa 2: Objeto constante con 'as const'
const COLORES = {
  Rojo: "ROJO",
  Verde: "VERDE",
  Azul: "AZUL",
} as const;

type ColorAlt = typeof COLORES[keyof typeof COLORES]; // "ROJO" | "VERDE" | "AZUL"
const miColor: ColorAlt = "ROJO";

console.log(`\n=== ALTERNATIVAS A ENUMS ===`);
console.log(`Union literal: ${dir}`);
console.log(`Objeto as const: ${miColor}`);
console.log(`Valores posibles: ${Object.values(COLORES)}`);

// ═══ RESUMEN ═══
console.log("\n" + "=".repeat(60));
console.log("RESUMEN - ENUMS:");
console.log("=".repeat(60));
console.log(`
  enum Nombre { A, B }        → Numérico (0, 1, ...)
  enum Nombre { A = "A" }     → String (más legible)
  const enum Nombre { A }     → Se elimina en compilación (inline)
  "a" | "b" | "c"             → Alternativa: union literal
  { A: "A" } as const         → Alternativa: objeto constante

  💡 Preferencias del ecosistema:
  - Angular usa mucho enums (por su estructura)
  - React prefiere unions literales o 'as const'
  - En APIs, los string enums son más serializables
`);
