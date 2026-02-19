/**
 * ═══════════════════════════════════════════════════════════════════
 * LECCIÓN 12: PATRONES PRÁCTICOS DE TYPESCRIPT
 * ═══════════════════════════════════════════════════════════════════
 *
 * Patrones del mundo real que combinan múltiples conceptos de TS.
 *
 * Ejecutar: npm run learn:patterns
 */
export {};

// ═══ PATRÓN 1: Builder Pattern con TypeScript ═══
// 🔑 PUNTO CLAVE: Encadenar métodos con tipos que reflejan el estado

class QueryBuilder<T> {
  private _where: string[] = [];
  private _orderBy: string = "";
  private _limit: number = 0;
  private _table: string;

  constructor(table: string) {
    this._table = table;
  }

  where(condicion: string): this {
    this._where.push(condicion);
    return this; // Retorna 'this' para encadenar
  }

  orderBy(campo: string, dir: "ASC" | "DESC" = "ASC"): this {
    this._orderBy = `ORDER BY ${campo} ${dir}`;
    return this;
  }

  limit(n: number): this {
    this._limit = n;
    return this;
  }

  build(): string {
    let query = `SELECT * FROM ${this._table}`;
    if (this._where.length) query += ` WHERE ${this._where.join(" AND ")}`;
    if (this._orderBy) query += ` ${this._orderBy}`;
    if (this._limit) query += ` LIMIT ${this._limit}`;
    return query;
  }
}

const query = new QueryBuilder("usuarios")
  .where("activo = true")
  .where("edad > 18")
  .orderBy("nombre", "ASC")
  .limit(10)
  .build();

console.log("=== BUILDER PATTERN ===");
console.log(query);

// ═══ PATRÓN 2: Result Type (Either/Result) ═══
// 🔑 PUNTO CLAVE: Manejo de errores SIN excepciones, con tipos

type Result<T, E = Error> =
  | { ok: true; data: T }
  | { ok: false; error: E };

function dividir(a: number, b: number): Result<number, string> {
  if (b === 0) return { ok: false, error: "División por cero" };
  return { ok: true, data: a / b };
}

function parsearJSON<T>(json: string): Result<T, string> {
  try {
    return { ok: true, data: JSON.parse(json) };
  } catch {
    return { ok: false, error: `JSON inválido: "${json}"` };
  }
}

console.log("\n=== RESULT TYPE ===");
const r1 = dividir(10, 3);
if (r1.ok) console.log(`10/3 = ${r1.data.toFixed(2)}`);

const r2 = dividir(10, 0);
if (!r2.ok) console.log(`Error: ${r2.error}`);

const r3 = parsearJSON<{ nombre: string }>('{"nombre": "Ana"}');
if (r3.ok) console.log(`Parseado: ${r3.data.nombre}`);

// ═══ PATRÓN 3: Event Emitter tipado ═══
type EventMap = {
  userLogin: { userId: number; timestamp: Date };
  userLogout: { userId: number };
  error: { message: string; code: number };
};

class TypedEventEmitter<T extends Record<string, any>> {
  private listeners: Partial<{ [K in keyof T]: ((data: T[K]) => void)[] }> = {};

  on<K extends keyof T>(event: K, callback: (data: T[K]) => void): void {
    if (!this.listeners[event]) this.listeners[event] = [];
    this.listeners[event]!.push(callback);
  }

  emit<K extends keyof T>(event: K, data: T[K]): void {
    this.listeners[event]?.forEach((cb) => cb(data));
  }
}

const emitter = new TypedEventEmitter<EventMap>();

emitter.on("userLogin", (data) => {
  // TS sabe que data tiene userId y timestamp
  console.log(`Login: usuario ${data.userId}`);
});

emitter.on("error", (data) => {
  // TS sabe que data tiene message y code
  console.log(`Error ${data.code}: ${data.message}`);
});

console.log("\n=== TYPED EVENT EMITTER ===");
emitter.emit("userLogin", { userId: 1, timestamp: new Date() });
emitter.emit("error", { message: "No encontrado", code: 404 });

// ═══ PATRÓN 4: State Machine tipada ═══
type Estado = "idle" | "cargando" | "exito" | "error";
type Transicion = {
  idle: "cargando";
  cargando: "exito" | "error";
  exito: "idle" | "cargando";
  error: "idle" | "cargando";
};

class StateMachine {
  private _estado: Estado = "idle";

  get estado(): Estado { return this._estado; }

  transicionar(nuevoEstado: Estado): boolean {
    const transicionesValidas: Record<Estado, Estado[]> = {
      idle: ["cargando"],
      cargando: ["exito", "error"],
      exito: ["idle", "cargando"],
      error: ["idle", "cargando"],
    };

    if (transicionesValidas[this._estado].includes(nuevoEstado)) {
      console.log(`  ${this._estado} → ${nuevoEstado}`);
      this._estado = nuevoEstado;
      return true;
    }
    console.log(`  ❌ ${this._estado} → ${nuevoEstado} (inválida)`);
    return false;
  }
}

console.log("\n=== STATE MACHINE ===");
const sm = new StateMachine();
sm.transicionar("cargando");  // idle → cargando ✅
sm.transicionar("exito");     // cargando → exito ✅
sm.transicionar("error");     // exito → error ❌ (no es válida)
sm.transicionar("cargando");  // exito → cargando ✅

// ═══ PATRÓN 5: Pipe / Composición funcional tipada ═══
type Fn<A, B> = (a: A) => B;

function pipe<A, B>(fn1: Fn<A, B>): Fn<A, B>;
function pipe<A, B, C>(fn1: Fn<A, B>, fn2: Fn<B, C>): Fn<A, C>;
function pipe<A, B, C, D>(fn1: Fn<A, B>, fn2: Fn<B, C>, fn3: Fn<C, D>): Fn<A, D>;
function pipe(...fns: Function[]): Function {
  return (x: any) => fns.reduce((acc, fn) => fn(acc), x);
}

const procesarTexto = pipe(
  (s: string) => s.trim(),
  (s: string) => s.toLowerCase(),
  (s: string) => s.replace(/\s+/g, "-"),
);

console.log("\n=== PIPE / COMPOSICIÓN ===");
console.log(`"  Hola Mundo  " → "${procesarTexto("  Hola Mundo  ")}"`);

// ═══ RESUMEN ═══
console.log("\n" + "=".repeat(60));
console.log("RESUMEN - PATRONES PRÁCTICOS:");
console.log("=".repeat(60));
console.log(`
  Builder Pattern     → Encadenar métodos con 'return this'
  Result<T, E>        → Manejo de errores sin excepciones
  TypedEventEmitter   → Eventos con payload tipado
  State Machine       → Transiciones de estado válidas
  Pipe / Compose      → Composición funcional tipada

  💡 Estos patrones combinan interfaces, generics, unions,
  y conditional types para crear APIs robustas y type-safe.
`);
