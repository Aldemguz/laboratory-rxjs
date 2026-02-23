/**
 * ═══════════════════════════════════════════════════════════════════
 * EJERCICIO 10: Decoradores
 * ═══════════════════════════════════════════════════════════════════
 *
 * OBJETIVO: Entender el concepto de decoradores (class, method, property)
 * y decorator factories. Nota: En React no se usan directamente,
 * pero son fundamentales en Angular y NestJS.
 *
 * INSTRUCCIONES:
 * - Completa las funciones decoradoras indicadas
 * - Entiende cómo modifican el comportamiento de clases y métodos
 * - Nota: Este ejercicio es conceptual (decoradores no se usan en JSX)
 */

// ❌ TODO: Implementa un "decorador conceptual" Log que envuelva un método
// y loguee los argumentos y el resultado. En React usamos HOCs/hooks,
// pero el patrón es el mismo.
//
// function withLog<T extends (...args: any[]) => any>(fn: T): T {
//   return ((...args: any[]) => {
//     console.log(`Llamando ${fn.name}(${args.join(", ")})`);
//     const result = fn(...args);
//     console.log(`Resultado: ${result}`);
//     return result;
//   }) as T;
// }

const sumar = (a: number, b: number): number => a + b;
const multiplicar = (a: number, b: number): number => a * b;

// ❌ TODO: Envuelve sumar y multiplicar con withLog
// const sumarConLog = withLog(sumar);
// const multiplicarConLog = withLog(multiplicar);

// ❌ TODO: Implementa un "decorator factory" withAuth que verifique un rol
// function withAuth(rol: string) {
//   return <T extends (...args: any[]) => any>(fn: T): T => {
//     return ((...args: any[]) => {
//       console.log(`[AUTH] Verificando rol: ${rol}`);
//       return fn(...args);
//     }) as T;
//   };
// }

// ❌ TODO: Implementa withTimer que mida el tiempo de ejecución
// function withTimer<T extends (...args: any[]) => any>(fn: T): T { ... }

// ─── Patrón HOC (Higher-Order Component) — equivalente React de decoradores ───
// ❌ TODO: Crea un HOC withLoading que envuelva un componente y muestre
// un spinner mientras `loading` sea true
//
// function withLoading<P extends object>(
//   Component: React.ComponentType<P>
// ): React.FC<P & { loading: boolean }> {
//   return ({ loading, ...props }) => {
//     if (loading) return <div className="loading"><div className="spinner"/>Cargando...</div>;
//     return <Component {...(props as P)} />;
//   };
// }

export default function DecoratorsExercise() {
  const resultSuma = sumar(5, 3);
  const resultMult = multiplicar(4, 7);

  return (
    <div>
      <div className="page-header">
        <h2>10 · Decoradores</h2>
        <p>Ejercicio: Implementa wrappers funcionales (equivalente a decoradores en React).</p>
        <span className="tag exercise">ejercicio</span>
        <span className="tag generics">decorators</span>
        <span className="tag generics">HOC</span>
      </div>

      <div className="ts-error">
        ❌ Las funciones no están decoradas. Implementa withLog, withAuth y withTimer.
      </div>

      <div className="code-hint">
{`// PISTA — Wrapper funcional (patrón decorador):
function withLog<T extends (...args: any[]) => any>(fn: T): T {
  return ((...args: any[]) => {
    console.log(\`Llamando \${fn.name}(\${args.join(", ")})\`);
    const result = fn(...args);
    console.log(\`Resultado: \${result}\`);
    return result;
  }) as T;
}
const sumarConLog = withLog(sumar);

// Factory pattern:
function withAuth(rol: string) {
  return <T extends (...args: any[]) => any>(fn: T): T => { ... };
}

// HOC en React (equivalente a @Component decorator):
function withLoading<P extends object>(
  Component: React.ComponentType<P>
): React.FC<P & { loading: boolean }> { ... }`}
      </div>

      <div className="card">
        <h3>Resultados (sin decorar)</h3>
        <p>sumar(5, 3) = {resultSuma} (debería loguearse con withLog)</p>
        <p>multiplicar(4, 7) = {resultMult} (debería loguearse con withLog)</p>
      </div>

      <div className="card">
        <h3>Decoradores en el Ecosistema</h3>
        <ul style={{ color: "var(--text-secondary)", fontSize: "0.875rem" }}>
          <li><strong>Angular:</strong> @Component, @Injectable, @Input, @Output</li>
          <li><strong>NestJS:</strong> @Controller, @Get, @Post, @Injectable</li>
          <li><strong>React equivalente:</strong> HOCs, hooks (useAuth, useLoading)</li>
        </ul>
      </div>
    </div>
  );
}
