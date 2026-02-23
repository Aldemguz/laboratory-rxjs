/**
 * ═══════════════════════════════════════════════════════════════════
 * EJERCICIO 02: Interfaces vs Type Aliases
 * ═══════════════════════════════════════════════════════════════════
 *
 * OBJETIVO: Diferenciar cuándo usar interface y cuándo type.
 * Practicar extends, intersection (&) y discriminated unions.
 *
 * INSTRUCCIONES:
 * - Convierte los objetos `any` en interfaces o types según corresponda
 * - Implementa herencia con extends y composición con &
 * - Crea una discriminated union para los estados de notificación
 */

export default function InterfacesVsTypesExercise() {
  // ❌ TODO: Define una interface `Persona` con: nombre (string), edad (number)
  const persona: any = { nombre: "Ana", edad: 28 };

  // ❌ TODO: Define una interface `Empleado` que EXTIENDA Persona
  // con: empresa (string), salario (number)
  const empleado: any = { nombre: "Carlos", edad: 30, empresa: "TechCorp", salario: 50000 };

  // ❌ TODO: Define un type `Coordenadas` como tupla [number, number]
  const punto: any = [10.5, 20.3];

  // ❌ TODO: Define un type `ID` como union: string | number
  const userId: any = "abc-123";

  // ❌ TODO: Crea una interface `ConTimestamp` con createdAt y updatedAt (string)
  // Luego crea un type intersection: `PersonaConTimestamp = Persona & ConTimestamp`
  const personaConFechas: any = {
    nombre: "Laura",
    edad: 25,
    createdAt: "2024-01-01",
    updatedAt: "2024-06-15",
  };

  // ❌ TODO: Crea una discriminated union `Notificacion`
  // con variantes: { tipo: "info", mensaje: string }
  //               | { tipo: "error", mensaje: string, codigo: number }
  //               | { tipo: "exito", datos: string }
  const notificaciones: any[] = [
    { tipo: "info", mensaje: "Bienvenido" },
    { tipo: "error", mensaje: "No encontrado", codigo: 404 },
    { tipo: "exito", datos: "Usuario creado" },
  ];

  // ❌ TODO: Esta función debería hacer narrowing sobre Notificacion
  // Usa switch(n.tipo) para acceder a las propiedades de cada variante
  const renderNotificacion = (n: any): string => {
    return n.mensaje || n.datos || "???";
  };

  return (
    <div>
      <div className="page-header">
        <h2>02 · Interfaces vs Types</h2>
        <p>Ejercicio: Define interfaces, types, herencia y discriminated unions.</p>
        <span className="tag exercise">ejercicio</span>
        <span className="tag utility">interface</span>
        <span className="tag utility">type</span>
        <span className="tag utility">extends</span>
      </div>

      <div className="ts-error">
        ❌ Todo es `any`. Define las interfaces y types correspondientes.
      </div>

      <div className="code-hint">
{`// PISTAS:
interface Persona { nombre: string; edad: number; }
interface Empleado extends Persona { empresa: string; salario: number; }
type Coordenadas = [number, number];
type ID = string | number;
type PersonaConTimestamp = Persona & ConTimestamp;

type Notificacion =
  | { tipo: "info"; mensaje: string }
  | { tipo: "error"; mensaje: string; codigo: number }
  | { tipo: "exito"; datos: string };`}
      </div>

      <div className="card">
        <h3>Datos</h3>
        <p><strong>Persona:</strong> {JSON.stringify(persona)}</p>
        <p><strong>Empleado:</strong> {JSON.stringify(empleado)}</p>
        <p><strong>Punto:</strong> [{String(punto)}]</p>
        <p><strong>User ID:</strong> {userId}</p>
        <p><strong>Con timestamps:</strong> {JSON.stringify(personaConFechas)}</p>
      </div>

      <div className="card">
        <h3>Notificaciones (discriminated union)</h3>
        {notificaciones.map((n, i) => (
          <div key={i} className={n.tipo === "error" ? "ts-error" : "ts-success"}>
            [{n.tipo}] {renderNotificacion(n)}
          </div>
        ))}
      </div>
    </div>
  );
}
