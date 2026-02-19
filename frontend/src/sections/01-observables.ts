/**
 * ═══════════════════════════════════════════════════════════════════
 * SECCIÓN 01: OBSERVABLES - El corazón de RxJS
 * ═══════════════════════════════════════════════════════════════════
 *
 * Un Observable es una colección LAZY de valores futuros.
 * No hace nada hasta que alguien se SUSCRIBE.
 *
 * Analogía: Un Observable es como una playlist de Spotify.
 * La música no suena hasta que le das play (subscribe).
 */
import { Observable, of, from, Subscription } from "rxjs";
import { renderMain, addLine, clearOutput, trackSub, card, concept, codePanel, setupCodeToggles } from "../helpers";

export function renderObservables(): void {
  renderMain(`
    ${card("📡 ¿Qué es un Observable?", `
      ${concept(`
        <strong>Observable</strong> = productor de datos a lo largo del tiempo.<br>
        Un Observable puede emitir: <code>next</code> (valor), <code>error</code> (fallo), <code>complete</code> (fin).<br>
        Es <strong>LAZY</strong>: no ejecuta nada hasta que te suscribes.
      `)}
      ${concept(`
        <strong>🔑 Punto clave:</strong> Cada suscripción crea una ejecución INDEPENDIENTE.
        Si 2 personas se suscriben, el Observable se ejecuta 2 veces (Cold Observable).
      `, true)}
      <div class="controls">
        <button class="btn btn-primary" id="btn-basic">Crear Observable Básico</button>
        <button class="btn btn-secondary" id="btn-clear1">Limpiar</button>
      </div>
      <div class="output" id="output1"></div>
      ${codePanel("obs-basic", `const miObservable = new Observable<string>((subscriber) => {
  subscriber.next("Primer valor");
  subscriber.next("Segundo valor");
  subscriber.next("Tercer valor");
  subscriber.complete();
  subscriber.next("Este NUNCA se emite");
});

miObservable.subscribe({
  next: (valor) => console.log(valor),
  error: (err) => console.error(err),
  complete: () => console.log("Completado"),
});`, [
        { tag: "declaracion", label: "", text: "<code>new Observable&lt;T&gt;(subscriber =&gt; { ... })</code><br>El genérico <code>&lt;T&gt;</code> define el tipo de datos que emite." },
        { tag: "entrada", label: "", text: "El <code>subscriber</code> (Observer) recibe los datos. Tiene 3 métodos:<br><code>.next(valor)</code> — emitir un valor<br><code>.error(err)</code> — emitir un error (termina el stream)<br><code>.complete()</code> — señalar fin del stream" },
        { tag: "salida", label: "", text: "Emite los valores pasados a <code>.next()</code>. Después de <code>.complete()</code> o <code>.error()</code>, no se emite nada más." },
        { tag: "suscripcion", label: "", text: "<code>.subscribe({ next, error, complete })</code><br>Inicia la ejecución. Retorna un <code>Subscription</code> para desuscribirse." },
        { tag: "clave", label: "", text: "El Observable es <strong>LAZY</strong>: la función del constructor NO se ejecuta hasta que alguien llama <code>.subscribe()</code>." },
      ])}
    `)}

    ${card("🏗️ Crear Observables con new Observable()", `
      ${concept(`
        <strong>new Observable(subscriber)</strong> te da control total.<br>
        El <code>subscriber</code> tiene 3 métodos: <code>.next(valor)</code>, <code>.error(err)</code>, <code>.complete()</code>.<br>
        Puedes retornar una función de <strong>teardown</strong> que se ejecuta al desuscribirse.
      `)}
      <div class="controls">
        <button class="btn btn-primary" id="btn-custom">Observable Personalizado</button>
        <button class="btn btn-primary" id="btn-async">Observable Asíncrono</button>
        <button class="btn btn-danger" id="btn-unsub">Desuscribirse</button>
        <button class="btn btn-secondary" id="btn-clear2">Limpiar</button>
      </div>
      <div class="output" id="output2"></div>
      ${codePanel("obs-custom", `const async$ = new Observable<string>((subscriber) => {
  let count = 0;
  const interval = setInterval(() => {
    count++;
    subscriber.next(\"Tick #\" + count);
    if (count >= 10) {
      subscriber.complete();
      clearInterval(interval);
    }
  }, 500);

  // Teardown: se ejecuta al desuscribirse
  return () => {
    clearInterval(interval);
  };
});

const sub = async$.subscribe(v => console.log(v));
// Desuscribirse manualmente:
sub.unsubscribe();`, [
        { tag: "declaracion", label: "", text: "<code>new Observable&lt;T&gt;(subscriber =&gt; { ... return teardownFn })</code><br>La función retornada es el <strong>teardown</strong> (limpieza)." },
        { tag: "entrada", label: "", text: "El subscriber recibe valores asíncronos via <code>setInterval</code>, <code>setTimeout</code>, Promises, etc." },
        { tag: "salida", label: "", text: "Emite strings como <code>'Tick #1'</code>, <code>'Tick #2'</code>... hasta completar en 10." },
        { tag: "teardown", label: "", text: "La función <code>return () => { clearInterval(interval) }</code> se ejecuta cuando:<br>• El suscriptor llama <code>.unsubscribe()</code><br>• El Observable emite <code>.complete()</code> o <code>.error()</code>" },
        { tag: "clave", label: "", text: "<strong>Siempre</strong> limpia recursos (intervals, listeners, conexiones) en el teardown. Sin esto hay memory leaks." },
      ])}
    `)}

    ${card("❄️ Cold vs 🔥 Hot Observables", `
      ${concept(`
        <strong>Cold Observable</strong> <span class="badge badge-cold">COLD</span>:
        Cada suscripción crea una nueva ejecución independiente.
        Ejemplo: una petición HTTP, of(), from().<br><br>
        <strong>Hot Observable</strong> <span class="badge badge-hot">HOT</span>:
        Comparte la misma ejecución entre todos los suscriptores.
        Ejemplo: eventos del DOM, Subjects, WebSockets.
      `, true)}
      <div class="controls">
        <button class="btn btn-primary" id="btn-cold">Demo Cold (2 subs)</button>
        <button class="btn btn-secondary" id="btn-clear3">Limpiar</button>
      </div>
      <div class="output" id="output3"></div>
      ${codePanel("obs-cold", `// COLD: cada subscribe() crea su propia ejecución
const cold$ = new Observable<number>((subscriber) => {
  const random = Math.floor(Math.random() * 100);
  subscriber.next(random);
  subscriber.complete();
});

cold$.subscribe(v => console.log("A:", v)); // A: 42
cold$.subscribe(v => console.log("B:", v)); // B: 87
// Cada uno recibió un valor DIFERENTE

// HOT: todos comparten la misma ejecución
const subject = new Subject<number>();
subject.subscribe(v => console.log("A:", v));
subject.subscribe(v => console.log("B:", v));
subject.next(99); // A: 99, B: 99 (mismo valor)`, [
        { tag: "declaracion", label: "", text: "<strong>Cold</strong>: <code>new Observable()</code>, <code>of()</code>, <code>from()</code>, <code>HttpClient.get()</code><br><strong>Hot</strong>: <code>Subject</code>, <code>fromEvent()</code>, <code>WebSocket</code>" },
        { tag: "clave", label: "", text: "<strong>Cold</strong> = Netflix (cada persona ve su propia copia).<br><strong>Hot</strong> = TV en vivo (todos ven lo mismo al mismo tiempo)." },
        { tag: "suscripcion", label: "", text: "En Cold: 2 <code>.subscribe()</code> = 2 ejecuciones independientes.<br>En Hot: 2 <code>.subscribe()</code> = comparten la misma fuente." },
      ])}
    `)}

    ${card("🔧 of() y from() - Atajos de creación", `
      ${concept(`
        <strong>of(a, b, c)</strong>: Crea un Observable que emite los valores dados y completa.<br>
        <strong>from(iterable)</strong>: Convierte un array, Promise, o iterable en Observable.
      `)}
      <div class="controls">
        <button class="btn btn-primary" id="btn-of">of(1, 2, 3)</button>
        <button class="btn btn-primary" id="btn-from-arr">from([array])</button>
        <button class="btn btn-primary" id="btn-from-promise">from(Promise)</button>
        <button class="btn btn-secondary" id="btn-clear4">Limpiar</button>
      </div>
      <div class="output" id="output4"></div>
      ${codePanel("obs-of-from", `import { of, from } from 'rxjs';

// of() — emite cada argumento y completa
of(1, "hola", true).subscribe(v => console.log(v));
// 1, "hola", true, COMPLETE

// from(array) — emite cada elemento
from(["A", "B", "C"]).subscribe(v => console.log(v));
// "A", "B", "C", COMPLETE

// from(Promise) — emite el valor resuelto
const promise = fetch("/api/users").then(r => r.json());
from(promise).subscribe({
  next: (data) => console.log(data),
  error: (err) => console.error(err),
  complete: () => console.log("Done"),
});`, [
        { tag: "declaracion", label: "", text: "<code>of(v1, v2, v3)</code> — cada argumento es una emisión separada.<br><code>from(iterable | Promise)</code> — convierte arrays, strings, Maps, Sets o Promises." },
        { tag: "entrada", label: "", text: "<code>of</code>: cualquier cantidad de valores de cualquier tipo.<br><code>from</code>: un Iterable o una Promise." },
        { tag: "salida", label: "", text: "Ambos emiten valores sincrónicamente (excepto <code>from(Promise)</code> que es async) y luego <code>complete</code>." },
        { tag: "clave", label: "", text: "<code>of([1,2,3])</code> emite UN array. <code>from([1,2,3])</code> emite TRES valores. ¡No confundir!" },
      ])}
    `)}
  `);

  // ═══ IMPLEMENTACIÓN: Observable Básico ═══
  document.getElementById("btn-basic")!.addEventListener("click", () => {
    clearOutput("output1");
    addLine("output1", "Creando Observable...", "info");

    // 🔑 PUNTO CLAVE: El Observable NO hace nada hasta subscribe()
    const miObservable = new Observable<string>((subscriber) => {
      // subscriber.next() emite un valor
      subscriber.next("Primer valor");
      subscriber.next("Segundo valor");
      subscriber.next("Tercer valor");
      // subscriber.complete() marca el fin del stream
      subscriber.complete();
      // Nada después de complete() se emite
      subscriber.next("Este NUNCA se emite");
    });

    // subscribe() inicia la ejecución
    trackSub(
      miObservable.subscribe({
        next: (valor) => addLine("output1", `next: ${valor}`, "next"),
        error: (err) => addLine("output1", `error: ${err}`, "error"),
        complete: () => addLine("output1", "✅ Observable completado", "complete"),
      })
    );
  });

  // ═══ IMPLEMENTACIÓN: Observable Personalizado ═══
  let asyncSub: Subscription | null = null;

  document.getElementById("btn-custom")!.addEventListener("click", () => {
    clearOutput("output2");

    // Observable que emite valores sincronamente
    const custom$ = new Observable<number>((subscriber) => {
      addLine("output2", "🏗️ Observable ejecutándose...", "info");
      for (let i = 1; i <= 5; i++) {
        subscriber.next(i);
      }
      subscriber.complete();

      // 📝 NOTA: Esta función se ejecuta cuando el subscriber se desuscribe
      return () => {
        addLine("output2", "🧹 Teardown: limpieza ejecutada", "info");
      };
    });

    trackSub(
      custom$.subscribe({
        next: (v) => addLine("output2", `next: ${v}`, "next"),
        complete: () => addLine("output2", "✅ Completado", "complete"),
      })
    );
  });

  // ═══ IMPLEMENTACIÓN: Observable Asíncrono ═══
  document.getElementById("btn-async")!.addEventListener("click", () => {
    clearOutput("output2");

    // 🔑 PUNTO CLAVE: Los Observables pueden emitir valores a lo largo del tiempo
    const async$ = new Observable<string>((subscriber) => {
      let count = 0;
      addLine("output2", "⏱️ Emitiendo cada 500ms... (desuscríbete para parar)", "info");

      const interval = setInterval(() => {
        count++;
        subscriber.next(`Tick #${count}`);
        if (count >= 10) {
          subscriber.complete();
          clearInterval(interval);
        }
      }, 500);

      // ⚠️ CUIDADO: Siempre limpia recursos en el teardown
      return () => {
        clearInterval(interval);
        addLine("output2", "🧹 Interval limpiado en teardown", "info");
      };
    });

    asyncSub = trackSub(
      async$.subscribe({
        next: (v) => addLine("output2", `next: ${v}`, "next"),
        complete: () => addLine("output2", "✅ Completado (10 ticks)", "complete"),
      })
    );
  });

  document.getElementById("btn-unsub")!.addEventListener("click", () => {
    if (asyncSub && !asyncSub.closed) {
      asyncSub.unsubscribe();
      addLine("output2", "🛑 Desuscrito manualmente", "error");
    }
  });

  // ═══ IMPLEMENTACIÓN: Cold Observable Demo ═══
  document.getElementById("btn-cold")!.addEventListener("click", () => {
    clearOutput("output3");

    // 🔑 PUNTO CLAVE: Cada suscripción recibe su PROPIA ejecución
    const cold$ = new Observable<number>((subscriber) => {
      const random = Math.floor(Math.random() * 100);
      addLine("output3", `🏗️ Nueva ejecución creada (random=${random})`, "info");
      subscriber.next(random);
      subscriber.complete();
    });

    addLine("output3", "--- Suscriptor A ---", "info");
    trackSub(cold$.subscribe((v) => addLine("output3", `Sub A recibió: ${v}`, "next")));

    addLine("output3", "--- Suscriptor B ---", "info");
    trackSub(cold$.subscribe((v) => addLine("output3", `Sub B recibió: ${v}`, "next")));

    addLine("output3", "💡 Cada suscriptor recibió un valor DIFERENTE (ejecución independiente)", "info");
  });

  // ═══ IMPLEMENTACIÓN: of() ═══
  document.getElementById("btn-of")!.addEventListener("click", () => {
    clearOutput("output4");
    addLine("output4", 'of(1, "hola", true, [4,5])', "info");

    // 📝 NOTA: of() emite cada argumento como un valor separado y completa
    trackSub(
      of(1, "hola", true, [4, 5]).subscribe({
        next: (v) => addLine("output4", `next: ${JSON.stringify(v)} (${typeof v})`, "next"),
        complete: () => addLine("output4", "✅ Completado (síncrono)", "complete"),
      })
    );
  });

  // ═══ IMPLEMENTACIÓN: from(array) ═══
  document.getElementById("btn-from-arr")!.addEventListener("click", () => {
    clearOutput("output4");
    addLine("output4", 'from(["Angular", "React", "Vue", "Svelte"])', "info");

    // 📝 NOTA: from() convierte cada elemento del array en una emisión
    trackSub(
      from(["Angular", "React", "Vue", "Svelte"]).subscribe({
        next: (v) => addLine("output4", `next: ${v}`, "next"),
        complete: () => addLine("output4", "✅ Completado", "complete"),
      })
    );
  });

  // ═══ IMPLEMENTACIÓN: from(Promise) ═══
  document.getElementById("btn-from-promise")!.addEventListener("click", () => {
    clearOutput("output4");
    addLine("output4", "from(fetch('/api/users')) - convirtiendo Promise a Observable", "info");

    // 🔑 PUNTO CLAVE: from() convierte una Promise en Observable
    // Emite el valor resuelto y completa, o emite error si la Promise falla
    const promise = fetch("http://localhost:3000/api/users").then((r) => r.json());

    trackSub(
      from(promise).subscribe({
        next: (users) => {
          addLine("output4", `Recibidos ${(users as any[]).length} usuarios:`, "next");
          (users as any[]).forEach((u: any) =>
            addLine("output4", `  → ${u.nombre} (${u.email})`, "next")
          );
        },
        error: (err) => addLine("output4", `❌ Error: ${err.message} (¿Backend corriendo?)`, "error"),
        complete: () => addLine("output4", "✅ Promise resuelta y completada", "complete"),
      })
    );
  });

  // Limpiar outputs
  document.getElementById("btn-clear1")!.addEventListener("click", () => clearOutput("output1"));
  document.getElementById("btn-clear2")!.addEventListener("click", () => clearOutput("output2"));
  document.getElementById("btn-clear3")!.addEventListener("click", () => clearOutput("output3"));
  document.getElementById("btn-clear4")!.addEventListener("click", () => clearOutput("output4"));

  setupCodeToggles();
}
