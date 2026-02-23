import { Link } from "react-router-dom";

const scenarios = [
  {
    title: "01 · Tipos Básicos",
    description: "Tipos primitivos, arrays, tuplas, unknown vs any, void, never, literal types y type assertions.",
    tags: ["string", "number", "unknown", "never", "literal types"],
    slug: "basics",
  },
  {
    title: "02 · Interfaces vs Types",
    description: "Cuándo usar interface (extends, merging) y cuándo type (unions, tuplas, intersecciones). Discriminated unions.",
    tags: ["interface", "type", "extends", "discriminated union"],
    slug: "interfaces",
  },
  {
    title: "03 · Generics",
    description: "Tabla genérica reutilizable con keyof T, constraints y funciones render tipadas.",
    tags: ["generics", "keyof", "constraints"],
    slug: "generics",
  },
  {
    title: "04 · Enums",
    description: "Enums de string, numéricos, const enum y alternativas con as const y union literals.",
    tags: ["enum", "const enum", "as const"],
    slug: "enums",
  },
  {
    title: "05 · Union & Intersection",
    description: "Discriminated unions con narrowing, exhaustive check con never, intersection (&) y template literal types.",
    tags: ["union |", "intersection &", "never", "template literal"],
    slug: "unions",
  },
  {
    title: "06 · Type Guards",
    description: "typeof, instanceof, in y custom type predicates (parametro is Tipo) para narrowing seguro.",
    tags: ["typeof", "instanceof", "in", "is"],
    slug: "guards",
  },
  {
    title: "07 · Utility Types",
    description: "Formularios de creación y edición con Pick, Omit y Partial para derivar tipos sin duplicar.",
    tags: ["Pick", "Omit", "Partial"],
    slug: "utility",
  },
  {
    title: "08 · Tipos Avanzados",
    description: "Mapped types, key remapping, conditional types, infer y template literal types avanzados.",
    tags: ["Mapped Types", "Conditional", "infer"],
    slug: "advanced",
  },
  {
    title: "09 · Clases Avanzadas",
    description: "Modificadores de acceso, parameter properties, abstract, implements y clases genéricas.",
    tags: ["abstract", "implements", "private", "Repositorio<T>"],
    slug: "classes",
  },
  {
    title: "10 · Decoradores",
    description: "Patrón decorador funcional (withLog, withAuth, withTimer) y HOCs como equivalente React.",
    tags: ["decorators", "HOC", "wrapper"],
    slug: "decorators",
  },
  {
    title: "11 · Overloads & as const",
    description: "Function overloads, as const para tipos literales inmutables y satisfies para validación sin perder inferencia.",
    tags: ["overloads", "as const", "satisfies"],
    slug: "overloads",
  },
  {
    title: "12 · API Integration",
    description: "Hook genérico useApi<T> para tipar llamadas fetch. AsyncState<T> y POST con generics dobles.",
    tags: ["fetch", "useApi<T>", "AsyncState<T>"],
    slug: "api",
  },
];

export default function Home() {
  return (
    <div>
      <div className="page-header">
        <h2>TypeScript Lab</h2>
        <p>
          Laboratorio educativo con <strong>12 ejercicios prácticos</strong> de TypeScript en React.
          Cada tema tiene una versión <strong>ejercicio</strong> (con errores intencionales para resolver)
          y una versión <strong>solución</strong> (completamente tipada).
        </p>
      </div>

      <div className="home-grid">
        {scenarios.map((s) => (
          <div key={s.slug} className="home-card">
            <h3>{s.title}</h3>
            <p>{s.description}</p>
            <div style={{ marginBottom: "1rem" }}>
              {s.tags.map((t) => (
                <span key={t} className="tag generics">{t}</span>
              ))}
            </div>
            <div className="btn-group">
              <Link to={`/${s.slug}/exercise`} className="btn btn-danger" style={{ textAlign: "center" }}>
                Ejercicio
              </Link>
              <Link to={`/${s.slug}/solution`} className="btn btn-primary" style={{ textAlign: "center" }}>
                Solución
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
