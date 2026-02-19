/**
 * ═══════════════════════════════════════════════════════════════════
 * SECCIÓN 02: SUBJECTS - Observables multicasting
 * ═══════════════════════════════════════════════════════════════════
 *
 * Un Subject es un Observable Y un Observer al mismo tiempo.
 * Permite emitir valores manualmente y compartirlos con múltiples suscriptores.
 *
 * 4 tipos: Subject, BehaviorSubject, ReplaySubject, AsyncSubject
 */
import { Subject, BehaviorSubject, ReplaySubject, AsyncSubject } from "rxjs";
import { renderMain, addLine, clearOutput, trackSub, card, concept, codePanel, setupCodeToggles } from "../helpers";

export function renderSubjects(): void {
  renderMain(`
    ${card("📢 Subject - Observable + Observer", `
      ${concept(`
        <strong>Subject</strong> = Observable que puedes controlar manualmente.<br>
        - Puedes llamar <code>.next()</code>, <code>.error()</code>, <code>.complete()</code> desde fuera.<br>
        - Es <strong>HOT</strong>: todos los suscriptores comparten la misma ejecución.<br>
        - Los suscriptores SOLO reciben valores emitidos DESPUÉS de suscribirse.
      `)}
      ${concept(`
        <strong>🔑 Punto clave:</strong> Un Subject es como una radio FM.
        Si te sintonizas tarde, te pierdes lo que ya se dijo.
      `, true)}
      <div class="controls">
        <button class="btn btn-primary" id="btn-subject">Demo Subject</button>
        <button class="btn btn-secondary" id="btn-clear1">Limpiar</button>
      </div>
      <div class="output" id="output1"></div>
      ${codePanel("subj-basic", `const subject = new Subject<string>();

// Suscriptor A
subject.subscribe(v => console.log("A:", v));

subject.next("Valor 1"); // A: Valor 1
subject.next("Valor 2"); // A: Valor 2

// Suscriptor B (tarde)
subject.subscribe(v => console.log("B:", v));

subject.next("Valor 3"); // A: Valor 3, B: Valor 3
subject.complete();`, [
        { tag: "declaracion", label: "", text: "<code>new Subject&lt;T&gt;()</code><br>No requiere valor inicial. Es Observable + Observer." },
        { tag: "entrada", label: "", text: "<code>.next(valor)</code> desde cualquier parte del c\u00f3digo.<br><code>.error(err)</code> y <code>.complete()</code> tambi\u00e9n disponibles." },
        { tag: "salida", label: "", text: "Emite a TODOS los suscriptores activos simult\u00e1neamente. Los que se suscriban tarde NO reciben valores previos." },
        { tag: "suscripcion", label: "", text: "<code>subject.subscribe(observer)</code> \u2014 igual que cualquier Observable.<br><code>subject.next(v)</code> \u2014 emitir manualmente (esto es lo especial)." },
        { tag: "clave", label: "", text: "Subject es <strong>HOT</strong> y <strong>multicast</strong>: una sola ejecuci\u00f3n compartida entre todos los suscriptores." },
      ])}
    `)}

    ${card("💾 BehaviorSubject - Siempre tiene un valor actual", `
      ${concept(`
        <strong>BehaviorSubject</strong> requiere un <strong>valor inicial</strong>.<br>
        - Nuevos suscriptores reciben INMEDIATAMENTE el último valor emitido.<br>
        - Puedes obtener el valor actual con <code>.getValue()</code> o <code>.value</code>.<br>
        - Ideal para: estado de la app, configuración, datos del usuario logueado.
      `)}
      ${concept(`
        <strong>🔑 Punto clave:</strong> Es como una pizarra: siempre tiene algo escrito.
        Cuando alguien nuevo llega, puede leer lo que hay.
      `, true)}
      <div class="controls">
        <button class="btn btn-primary" id="btn-behavior">Demo BehaviorSubject</button>
        <button class="btn btn-secondary" id="btn-clear2">Limpiar</button>
      </div>
      <div class="output" id="output2"></div>
      ${codePanel("subj-behavior", `// Requiere valor inicial
const state$ = new BehaviorSubject<string>("inicial");

console.log(state$.getValue()); // "inicial"

state$.subscribe(v => console.log("A:", v));
// A: "inicial" (recibe inmediatamente)

state$.next("actualizado");
// A: "actualizado"
console.log(state$.getValue()); // "actualizado"

state$.subscribe(v => console.log("B:", v));
// B: "actualizado" (recibe el \u00faltimo)`, [
        { tag: "declaracion", label: "", text: "<code>new BehaviorSubject&lt;T&gt;(valorInicial)</code><br>El valor inicial es <strong>obligatorio</strong>." },
        { tag: "entrada", label: "", text: "<code>.next(valor)</code> actualiza el valor interno.<br><code>.getValue()</code> o <code>.value</code> lee el valor actual sincr\u00f3nicamente." },
        { tag: "salida", label: "", text: "Nuevos suscriptores reciben el <strong>\u00faltimo valor</strong> inmediatamente al suscribirse. Luego reciben futuros valores." },
        { tag: "clave", label: "", text: "Ideal para <strong>estado reactivo</strong>: usuario logueado, tema oscuro/claro, filtros activos, carrito de compras." },
      ])}
    `)}

    ${card("🔁 ReplaySubject - Reproduce valores pasados", `
      ${concept(`
        <strong>ReplaySubject(n)</strong> almacena los últimos <strong>n</strong> valores.<br>
        - Nuevos suscriptores reciben los últimos n valores inmediatamente.<br>
        - <code>ReplaySubject()</code> sin argumento almacena TODOS los valores.<br>
        - Ideal para: caché de datos, historial de acciones.
      `)}
      <div class="controls">
        <button class="btn btn-primary" id="btn-replay">Demo ReplaySubject(3)</button>
        <button class="btn btn-secondary" id="btn-clear3">Limpiar</button>
      </div>
      <div class="output" id="output3"></div>
      ${codePanel("subj-replay", `// Almacena los \u00faltimos 3 valores
const replay$ = new ReplaySubject<string>(3);

replay$.next("A");
replay$.next("B");
replay$.next("C");
replay$.next("D");
replay$.next("E");

// Nuevo suscriptor recibe C, D, E (los \u00faltimos 3)
replay$.subscribe(v => console.log(v));

// Tambi\u00e9n: ReplaySubject(Infinity) o sin arg
// guarda TODOS los valores`, [
        { tag: "declaracion", label: "", text: "<code>new ReplaySubject&lt;T&gt;(bufferSize?, windowTime?)</code><br><code>bufferSize</code>: cu\u00e1ntos valores guardar.<br><code>windowTime</code>: por cu\u00e1nto tiempo (ms)." },
        { tag: "entrada", label: "", text: "<code>.next(valor)</code> almacena en el buffer circular. Si el buffer est\u00e1 lleno, descarta el m\u00e1s viejo." },
        { tag: "salida", label: "", text: "Nuevos suscriptores reciben los \u00faltimos <strong>n</strong> valores del buffer y luego los futuros." },
        { tag: "clave", label: "", text: "<code>ReplaySubject(1)</code> se parece a BehaviorSubject pero <strong>sin valor inicial obligatorio</strong>." },
      ])}
    `)}

    ${card("⏳ AsyncSubject - Solo el último valor al completar", `
      ${concept(`
        <strong>AsyncSubject</strong> solo emite el <strong>ÚLTIMO valor</strong> cuando se llama <code>.complete()</code>.<br>
        - No emite nada hasta que el Subject completa.<br>
        - Ideal para: resultados finales de un cálculo largo.
      `)}
      <div class="controls">
        <button class="btn btn-primary" id="btn-async">Demo AsyncSubject</button>
        <button class="btn btn-secondary" id="btn-clear4">Limpiar</button>
      </div>
      <div class="output" id="output4"></div>
      ${codePanel("subj-async", `const async$ = new AsyncSubject<string>();

async$.subscribe(v => console.log("Recibido:", v));

async$.next("Paso 1"); // no se entrega a\u00fan
async$.next("Paso 2"); // no se entrega a\u00fan
async$.next("Final"); // no se entrega a\u00fan

async$.complete();
// Ahora s\u00ed: "Recibido: Final"
// Solo el \u00daltimo valor antes de complete()`, [
        { tag: "declaracion", label: "", text: "<code>new AsyncSubject&lt;T&gt;()</code><br>No requiere par\u00e1metros." },
        { tag: "entrada", label: "", text: "<code>.next(valor)</code> almacena internamente pero <strong>NO entrega nada</strong> hasta <code>.complete()</code>." },
        { tag: "salida", label: "", text: "Solo emite el <strong>\u00faltimo valor</strong> guardado cuando se llama <code>.complete()</code>. Si se llama <code>.error()</code>, no emite nada." },
        { tag: "clave", label: "", text: "Similar a una <code>Promise</code>: solo entrega un resultado final. Poco usado en la pr\u00e1ctica, pero \u00fatil para c\u00e1lculos que solo importa el resultado." },
      ])}
    `)}
  `);

  // ═══ IMPLEMENTACIÓN: Subject ═══
  document.getElementById("btn-subject")!.addEventListener("click", () => {
    clearOutput("output1");
    const subject = new Subject<string>();

    // Suscriptor A se suscribe ANTES de las emisiones
    addLine("output1", "📌 Suscriptor A se suscribe", "info");
    trackSub(subject.subscribe((v) => addLine("output1", `  Sub A: ${v}`, "next")));

    subject.next("Valor 1");
    subject.next("Valor 2");

    // Suscriptor B se suscribe DESPUÉS de 2 emisiones
    addLine("output1", "📌 Suscriptor B se suscribe (se perdió Valor 1 y 2)", "info");
    trackSub(subject.subscribe((v) => addLine("output1", `  Sub B: ${v}`, "next")));

    subject.next("Valor 3"); // Ambos reciben este
    subject.complete();
    addLine("output1", "💡 B no recibió Valor 1 ni 2 (se suscribió tarde)", "info");
  });

  // ═══ IMPLEMENTACIÓN: BehaviorSubject ═══
  document.getElementById("btn-behavior")!.addEventListener("click", () => {
    clearOutput("output2");

    // 🔑 PUNTO CLAVE: Requiere un valor inicial
    const behavior$ = new BehaviorSubject<string>("Estado inicial");

    addLine("output2", `Valor actual: "${behavior$.getValue()}"`, "info");

    addLine("output2", "📌 Suscriptor A se suscribe", "info");
    trackSub(behavior$.subscribe((v) => addLine("output2", `  Sub A: ${v}`, "next")));
    // Sub A recibe "Estado inicial" inmediatamente

    behavior$.next("Estado actualizado");
    addLine("output2", `Valor actual: "${behavior$.getValue()}"`, "info");

    // Sub B recibe el último valor ("Estado actualizado") al suscribirse
    addLine("output2", "📌 Suscriptor B se suscribe (recibe último valor)", "info");
    trackSub(behavior$.subscribe((v) => addLine("output2", `  Sub B: ${v}`, "next")));

    behavior$.next("Estado final");
    behavior$.complete();
  });

  // ═══ IMPLEMENTACIÓN: ReplaySubject ═══
  document.getElementById("btn-replay")!.addEventListener("click", () => {
    clearOutput("output3");

    // Almacena los últimos 3 valores
    const replay$ = new ReplaySubject<string>(3);

    replay$.next("Valor 1");
    replay$.next("Valor 2");
    replay$.next("Valor 3");
    replay$.next("Valor 4");
    replay$.next("Valor 5");

    addLine("output3", "Se emitieron 5 valores ANTES de la suscripción", "info");
    addLine("output3", "ReplaySubject(3) almacena los últimos 3:", "info");

    // El suscriptor recibe los últimos 3 valores inmediatamente
    trackSub(
      replay$.subscribe((v) => addLine("output3", `  Recibido: ${v}`, "next"))
    );

    addLine("output3", "💡 Solo recibió Valor 3, 4, 5 (los últimos 3)", "info");
    replay$.complete();
  });

  // ═══ IMPLEMENTACIÓN: AsyncSubject ═══
  document.getElementById("btn-async")!.addEventListener("click", () => {
    clearOutput("output4");

    const async$ = new AsyncSubject<string>();

    trackSub(
      async$.subscribe({
        next: (v) => addLine("output4", `  Recibido: ${v}`, "next"),
        complete: () => addLine("output4", "✅ Completado", "complete"),
      })
    );

    addLine("output4", "Emitiendo valores...", "info");
    async$.next("Valor 1 (no se entrega)");
    async$.next("Valor 2 (no se entrega)");
    async$.next("Valor 3 (ESTE es el último)");

    addLine("output4", "Llamando complete()...", "info");
    async$.complete();
    // Solo "Valor 3" se entrega al suscriptor

    addLine("output4", "💡 Solo se entregó el ÚLTIMO valor al completar", "info");
  });

  // Limpiar
  document.getElementById("btn-clear1")!.addEventListener("click", () => clearOutput("output1"));
  document.getElementById("btn-clear2")!.addEventListener("click", () => clearOutput("output2"));
  document.getElementById("btn-clear3")!.addEventListener("click", () => clearOutput("output3"));
  document.getElementById("btn-clear4")!.addEventListener("click", () => clearOutput("output4"));

  setupCodeToggles();
}
