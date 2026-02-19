/**
 * ═══════════════════════════════════════════════════════════════════
 * LECCIÓN 10: DECORADORES
 * ═══════════════════════════════════════════════════════════════════
 *
 * Los decoradores son funciones especiales que modifican clases,
 * métodos, propiedades o parámetros. Se usan MUCHO en Angular y NestJS.
 * Requieren: "experimentalDecorators": true en tsconfig.json
 *
 * Ejecutar: npm run learn:decorators
 */
export {};

// ═══ CONCEPTO: Class Decorator ═══
// Recibe el constructor de la clase y puede modificarla
// 🔑 PUNTO CLAVE: Se ejecuta cuando la clase se DEFINE, no cuando se instancia

function Sellado(constructor: Function) {
  Object.seal(constructor);
  Object.seal(constructor.prototype);
  console.log(`[Decorator] Clase "${constructor.name}" sellada`);
}

function ConTimestamp<T extends { new (...args: any[]): {} }>(constructor: T) {
  return class extends constructor {
    createdAt = new Date();
  };
}

@Sellado
@ConTimestamp
class MiClase {
  nombre: string;
  constructor(nombre: string) {
    this.nombre = nombre;
  }
}

const instancia = new MiClase("test") as any;
console.log("=== CLASS DECORATOR ===");
console.log(`nombre: ${instancia.nombre}, createdAt: ${instancia.createdAt}`);

// ═══ CONCEPTO: Method Decorator ═══
// Recibe: target, propertyKey, descriptor
// 🔑 PUNTO CLAVE: Puede modificar el comportamiento del método

function Log(target: any, propertyKey: string, descriptor: PropertyDescriptor) {
  const metodoOriginal = descriptor.value;
  descriptor.value = function (...args: any[]) {
    console.log(`[LOG] Llamando ${propertyKey}(${args.join(", ")})`);
    const resultado = metodoOriginal.apply(this, args);
    console.log(`[LOG] ${propertyKey} retornó: ${resultado}`);
    return resultado;
  };
}

function MedirTiempo(target: any, propertyKey: string, descriptor: PropertyDescriptor) {
  const metodoOriginal = descriptor.value;
  descriptor.value = function (...args: any[]) {
    const inicio = Date.now();
    const resultado = metodoOriginal.apply(this, args);
    const duracion = Date.now() - inicio;
    console.log(`[TIMER] ${propertyKey} tomó ${duracion}ms`);
    return resultado;
  };
}

class Calculadora {
  @Log
  @MedirTiempo
  sumar(a: number, b: number): number {
    return a + b;
  }

  @Log
  multiplicar(a: number, b: number): number {
    return a * b;
  }
}

console.log("\n=== METHOD DECORATOR ===");
const calc = new Calculadora();
calc.sumar(5, 3);
calc.multiplicar(4, 7);

// ═══ CONCEPTO: Property Decorator ═══
function ValorPorDefecto(valor: any) {
  return function (target: any, propertyKey: string) {
    let currentValue = valor;
    Object.defineProperty(target, propertyKey, {
      get: () => currentValue,
      set: (newValue) => { currentValue = newValue; },
      enumerable: true,
      configurable: true,
    });
  };
}

class Configuracion {
  @ValorPorDefecto("localhost")
  host!: string;

  @ValorPorDefecto(3000)
  port!: number;

  @ValorPorDefecto(false)
  debug!: boolean;
}

const config = new Configuracion();
console.log("\n=== PROPERTY DECORATOR ===");
console.log(`host: ${config.host}, port: ${config.port}, debug: ${config.debug}`);
config.host = "192.168.1.1";
console.log(`host modificado: ${config.host}`);

// ═══ CONCEPTO: Decorator Factory ═══
// 🔑 PUNTO CLAVE: Una función que RETORNA un decorator.
// Permite pasar parámetros al decorator.

function Rol(rol: string) {
  return function (target: any, propertyKey: string, descriptor: PropertyDescriptor) {
    const metodoOriginal = descriptor.value;
    descriptor.value = function (...args: any[]) {
      console.log(`[AUTH] Verificando rol: ${rol}`);
      // En un caso real, verificarías el rol del usuario aquí
      return metodoOriginal.apply(this, args);
    };
  };
}

class ServicioUsuarios {
  @Rol("admin")
  eliminarUsuario(id: number): string {
    return `Usuario ${id} eliminado`;
  }

  @Rol("user")
  verPerfil(id: number): string {
    return `Perfil del usuario ${id}`;
  }
}

console.log("\n=== DECORATOR FACTORY ===");
const servicio = new ServicioUsuarios();
console.log(servicio.eliminarUsuario(1));
console.log(servicio.verPerfil(2));

// ═══ RESUMEN ═══
console.log("\n" + "=".repeat(60));
console.log("RESUMEN - DECORADORES:");
console.log("=".repeat(60));
console.log(`
  @Decorator class         → Class decorator
  @Decorator método()      → Method decorator
  @Decorator propiedad     → Property decorator
  @Factory() método()      → Decorator factory (con parámetros)

  💡 Los decoradores son FUNDAMENTALES en:
  - Angular (@Component, @Injectable, @Input, @Output)
  - NestJS (@Controller, @Get, @Post, @Injectable)
  - TypeORM (@Entity, @Column, @PrimaryGeneratedColumn)
`);
