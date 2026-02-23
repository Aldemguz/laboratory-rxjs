/**
 * ═══════════════════════════════════════════════════════════════════
 * EJERCICIO 08: Tipos Avanzados
 * ═══════════════════════════════════════════════════════════════════
 *
 * OBJETIVO: Practicar Mapped Types, Conditional Types, infer,
 * y Template Literal Types.
 *
 * INSTRUCCIONES:
 * - Implementa los mapped types indicados
 * - Crea conditional types
 * - Usa `infer` para extraer tipos
 */

// ❌ TODO: Crea un mapped type que haga todas las props opcionales (como Partial)
// type MiPartial<T> = { [K in keyof T]?: T[K] };

// ❌ TODO: Crea un mapped type que haga todas las props readonly
// type MiReadonly<T> = { readonly [K in keyof T]: T[K] };

// ❌ TODO: Crea un mapped type que convierta todas las props a string
// type Stringified<T> = { [K in keyof T]: string };

// ❌ TODO: Crea un mapped type con key remapping (getters)
// type Getters<T> = { [K in keyof T as `get${Capitalize<string & K>}`]: () => T[K] };

// ❌ TODO: Crea un conditional type
// type EsString<T> = T extends string ? "sí" : "no";

// ❌ TODO: Usa infer para extraer el tipo de retorno de una función
// type MiReturnType<T> = T extends (...args: any[]) => infer R ? R : never;

// ❌ TODO: Usa infer para extraer el elemento de un array
// type ElementoDeArray<T> = T extends (infer E)[] ? E : T;

// ❌ TODO: Template literal type
// type CSSMargin = `margin-${"top" | "right" | "bottom" | "left"}`;

interface Producto {
  id: number;
  nombre: string;
  precio: number;
  activo: boolean;
}

// ❌ TODO: Aplica tus mapped types aquí
// Ejemplo: const productoStr: Stringified<Producto> = { id: "1", nombre: "Laptop", ... }
const productoStr: any = { id: "1", nombre: "Laptop", precio: "999.99", activo: "true" };

// ❌ TODO: Filtra solo las propiedades string de Producto
// type SoloStrings<T> = { [K in keyof T as T[K] extends string ? K : never]: T[K] };
// Resultado para Producto: { nombre: string }

export default function AdvancedTypesExercise() {
  return (
    <div>
      <div className="page-header">
        <h2>08 · Tipos Avanzados</h2>
        <p>Ejercicio: Implementa Mapped Types, Conditional Types e infer.</p>
        <span className="tag exercise">ejercicio</span>
        <span className="tag generics">Mapped Types</span>
        <span className="tag generics">Conditional</span>
        <span className="tag generics">infer</span>
      </div>

      <div className="ts-error">
        ❌ Los tipos avanzados están sin implementar. Define cada uno en la sección TODO.
      </div>

      <div className="code-hint">
{`// PISTAS:

// Mapped Type básico:
type MiPartial<T> = { [K in keyof T]?: T[K] };

// Key Remapping:
type Getters<T> = {
  [K in keyof T as \`get\${Capitalize<string & K>}\`]: () => T[K];
};

// Conditional Type:
type EsString<T> = T extends string ? "sí" : "no";

// Infer:
type MiReturnType<T> = T extends (...args: any[]) => infer R ? R : never;
type ElementoDeArray<T> = T extends (infer E)[] ? E : T;

// Template Literal:
type CSSMargin = \`margin-\${"top" | "right" | "bottom" | "left"}\`;
// → "margin-top" | "margin-right" | "margin-bottom" | "margin-left"`}
      </div>

      <div className="card">
        <h3>Producto Stringified</h3>
        <p>{JSON.stringify(productoStr)}</p>
        <p className="ts-error" style={{ fontSize: "0.8rem" }}>
          ❌ Sin el mapped type <code>Stringified&lt;Producto&gt;</code>, este objeto es `any`.
        </p>
      </div>

      <div className="card">
        <h3>Tipos a implementar</h3>
        <ul style={{ color: "var(--text-secondary)", fontSize: "0.875rem" }}>
          <li><code>MiPartial&lt;T&gt;</code> — Todas las props opcionales</li>
          <li><code>MiReadonly&lt;T&gt;</code> — Todas las props readonly</li>
          <li><code>Stringified&lt;T&gt;</code> — Todas las props convertidas a string</li>
          <li><code>Getters&lt;T&gt;</code> — Key remapping: getId, getNombre...</li>
          <li><code>EsString&lt;T&gt;</code> — Conditional type</li>
          <li><code>MiReturnType&lt;T&gt;</code> — Extraer tipo de retorno con infer</li>
          <li><code>ElementoDeArray&lt;T&gt;</code> — Extraer elemento de array con infer</li>
        </ul>
      </div>
    </div>
  );
}
