/**
 * ═══════════════════════════════════════════════════════════════════
 * SECCIÓN 03: OPERADORES DE CREACIÓN
 * ═══════════════════════════════════════════════════════════════════
 *
 * Operadores que CREAN Observables desde diferentes fuentes:
 * interval, timer, fromEvent, ajax, defer, range, generate
 */
import { interval, timer, fromEvent, defer, range, Subscription, EMPTY, throwError } from "rxjs";
import { take, map } from "rxjs/operators";
import { renderMain, addLine, clearOutput, trackSub, card, concept, codePanel, setupCodeToggles } from "../helpers";

export function renderCreation(): void {
  renderMain(`
    ${card("⏱️ interval() y timer()", `
      ${concept(`
        <strong>interval(ms)</strong>: Emite números incrementales cada X milisegundos. Nunca completa.<br>
        <strong>timer(delay, period?)</strong>: Espera un delay inicial, luego opcionalmente emite periódicamente.<br>
        <code>timer(2000)</code> = espera 2s, emite 0, completa.<br>
        <code>timer(1000, 500)</code> = espera 1s, luego emite cada 500ms.
      `)}
      ${concept(`<strong>🔑 Punto clave:</strong> interval() y timer() son Cold: cada suscripción crea su propio contador.`, true)}
      <div class="controls">
        <button class="btn btn-primary" id="btn-interval">interval(500) + take(8)</button>
        <button class="btn btn-primary" id="btn-timer">timer(1000, 300) + take(6)</button>
        <button class="btn btn-secondary" id="btn-clear1">Limpiar</button>
      </div>
      <div class="output" id="output1"></div>
      ${codePanel("crea-interval", `import { interval, timer } from 'rxjs';
import { take } from 'rxjs/operators';

// interval: emite 0, 1, 2... cada 500ms
interval(500).pipe(take(8)).subscribe({
  next: n => console.log(n),
  complete: () => console.log("Done"),
});

// timer(delay): espera y emite una vez
timer(2000).subscribe(() => console.log("2s"));

// timer(delay, period): espera + repite
timer(1000, 300).pipe(take(6)).subscribe(
  n => console.log(n)
);`, [
        { tag: "declaracion", label: "", text: "<code>interval(ms)</code> \u2014 emite <code>0, 1, 2...</code> cada X ms. Nunca completa por s\u00ed solo.<br><code>timer(delay, period?)</code> \u2014 espera <code>delay</code> ms, luego opcionalmente repite cada <code>period</code> ms." },
        { tag: "entrada", label: "", text: "<code>interval</code>: un n\u00famero (milisegundos).<br><code>timer</code>: delay inicial + periodo opcional." },
        { tag: "salida", label: "", text: "N\u00fameros incrementales: <code>0, 1, 2, 3...</code><br>Usa <code>take(n)</code> para limitar cu\u00e1ntos valores emite." },
        { tag: "teardown", label: "", text: "Al desuscribirse, el timer/interval interno se limpia autom\u00e1ticamente. No hay memory leaks." },
        { tag: "clave", label: "", text: "Son <strong>Cold</strong>: cada suscripci\u00f3n crea su propio contador independiente. Sin <code>take()</code> o <code>takeUntil()</code>, corren para siempre." },
      ])}
    `)}

    ${card("🖱️ fromEvent() - Eventos del DOM", `
      ${concept(`
        <strong>fromEvent(target, eventName)</strong>: Convierte eventos del DOM en un Observable.<br>
        Es un Observable <strong>HOT</strong>: el evento existe independientemente de la suscripción.<br>
        Ideal para: clicks, input, scroll, resize, etc.
      `)}
      <div class="controls">
        <button class="btn btn-primary" id="btn-clicks">Contar Clicks en este botón</button>
        <button class="btn btn-danger" id="btn-stop-clicks">Parar</button>
        <button class="btn btn-secondary" id="btn-clear2">Limpiar</button>
      </div>
      <div class="output" id="output2"></div>
      ${codePanel("crea-fromevent", `import { fromEvent } from 'rxjs';
import { map, throttleTime } from 'rxjs/operators';

// Convertir clicks en Observable
const clicks$ = fromEvent<MouseEvent>(
  document, 'click'
);

const sub = clicks$.pipe(
  throttleTime(300),
  map(e => ({ x: e.clientX, y: e.clientY }))
).subscribe(pos => {
  console.log(pos.x, pos.y);
});

// Parar de escuchar:
sub.unsubscribe();`, [
        { tag: "declaracion", label: "", text: "<code>fromEvent&lt;T&gt;(target, eventName)</code><br><code>target</code>: elemento DOM, window, document.<br><code>eventName</code>: 'click', 'input', 'scroll', 'keydown', etc." },
        { tag: "entrada", label: "", text: "Cada evento del DOM se convierte en una emisi\u00f3n del Observable. El gen\u00e9rico <code>&lt;MouseEvent&gt;</code> tipifica el evento." },
        { tag: "salida", label: "", text: "Emite el objeto <code>Event</code> nativo. Usa <code>map()</code> para extraer lo que necesites (<code>clientX</code>, <code>target.value</code>, etc)." },
        { tag: "suscripcion", label: "", text: "Es <strong>HOT</strong>: el evento existe sin importar la suscripci\u00f3n. <code>unsubscribe()</code> remueve el event listener." },
        { tag: "clave", label: "", text: "Combinar con <code>debounceTime()</code> para inputs, <code>throttleTime()</code> para scroll/resize. Reemplaza <code>addEventListener</code>." },
      ])}
    `)}

    ${card("🔢 range() y otros creadores", `
      ${concept(`
        <strong>range(start, count)</strong>: Emite una secuencia de números.<br>
        <strong>defer(() => observable)</strong>: Crea el Observable en el momento de la suscripción (lazy).<br>
        <strong>EMPTY</strong>: Observable que completa inmediatamente sin emitir.<br>
        <strong>throwError(() => err)</strong>: Observable que emite un error inmediatamente.
      `)}
      <div class="controls">
        <button class="btn btn-primary" id="btn-range">range(10, 5)</button>
        <button class="btn btn-primary" id="btn-defer">defer() con timestamp</button>
        <button class="btn btn-primary" id="btn-empty">EMPTY</button>
        <button class="btn btn-primary" id="btn-throw">throwError</button>
        <button class="btn btn-secondary" id="btn-clear3">Limpiar</button>
      </div>
      <div class="output" id="output3"></div>
      ${codePanel("crea-otros", `import { range, defer, EMPTY, throwError } from 'rxjs';

// range: emite secuencia de n\u00fameros
range(10, 5).subscribe(n => console.log(n));
// 10, 11, 12, 13, 14

// defer: lazy \u2014 crea el Observable al suscribirse
const lazy$ = defer(() => {
  const now = Date.now();
  return of(now); // evaluado en subscribe()
});
lazy$.subscribe(v => console.log(v));

// EMPTY: completa sin emitir
EMPTY.subscribe({ complete: () => {} });

// throwError: emite error inmediato
throwError(() => new Error("Fallo")).subscribe({
  error: err => console.error(err.message)
});`, [
        { tag: "declaracion", label: "", text: "<code>range(start, count)</code> \u2014 emite count n\u00fameros desde start.<br><code>defer(factory)</code> \u2014 llama factory en cada subscribe.<br><code>EMPTY</code> \u2014 Observable vac\u00edo.<br><code>throwError(errorFactory)</code> \u2014 emite error." },
        { tag: "entrada", label: "", text: "<code>range</code>: n\u00fameros. <code>defer</code>: una funci\u00f3n que retorna Observable. <code>throwError</code>: funci\u00f3n que retorna Error." },
        { tag: "salida", label: "", text: "<code>range</code>: n\u00fameros secuenciales + complete. <code>EMPTY</code>: solo complete. <code>throwError</code>: solo error." },
        { tag: "clave", label: "", text: "<code>defer()</code> es clave para que c\u00f3digo se eval\u00fae al suscribirse, no al definirse. \u00datil con timestamps, random, y condiciones din\u00e1micas." },
      ])}
    `)}
  `);

  // ═══ IMPLEMENTACIÓN: interval ═══
  document.getElementById("btn-interval")!.addEventListener("click", () => {
    clearOutput("output1");
    addLine("output1", "interval(500).pipe(take(8)) — emite cada 500ms, toma 8 valores", "info");

    // 📝 NOTA: take(n) completa el Observable después de n emisiones
    // Sin take(), interval() emitiría para siempre
    trackSub(
      interval(500).pipe(take(8)).subscribe({
        next: (n) => addLine("output1", `next: ${n}`, "next"),
        complete: () => addLine("output1", "✅ Completado (take(8) lo detuvo)", "complete"),
      })
    );
  });

  // ═══ IMPLEMENTACIÓN: timer ═══
  document.getElementById("btn-timer")!.addEventListener("click", () => {
    clearOutput("output1");
    addLine("output1", "timer(1000, 300).pipe(take(6)) — espera 1s, luego cada 300ms", "info");

    trackSub(
      timer(1000, 300).pipe(take(6)).subscribe({
        next: (n) => addLine("output1", `next: ${n}`, "next"),
        complete: () => addLine("output1", "✅ Completado", "complete"),
      })
    );
  });

  // ═══ IMPLEMENTACIÓN: fromEvent ═══
  let clickSub: Subscription | null = null;

  document.getElementById("btn-clicks")!.addEventListener("click", () => {
    if (clickSub && !clickSub.closed) return; // Ya está activo
    clearOutput("output2");
    addLine("output2", "Escuchando clicks en TODA la página... (click en cualquier lugar)", "info");

    // 🔑 PUNTO CLAVE: fromEvent convierte el DOM event listener en un Observable
    const clicks$ = fromEvent<MouseEvent>(document, "click");

    let count = 0;
    clickSub = trackSub(
      clicks$.pipe(
        map((event) => ({ x: event.clientX, y: event.clientY, n: ++count }))
      ).subscribe({
        next: (data) => addLine("output2", `Click #${data.n} en (${data.x}, ${data.y})`, "next"),
      })
    );
  });

  document.getElementById("btn-stop-clicks")!.addEventListener("click", () => {
    if (clickSub && !clickSub.closed) {
      clickSub.unsubscribe();
      addLine("output2", "🛑 Desuscrito de clicks", "error");
    }
  });

  // ═══ IMPLEMENTACIÓN: range ═══
  document.getElementById("btn-range")!.addEventListener("click", () => {
    clearOutput("output3");
    addLine("output3", "range(10, 5) — emite 10, 11, 12, 13, 14", "info");

    trackSub(
      range(10, 5).subscribe({
        next: (n) => addLine("output3", `next: ${n}`, "next"),
        complete: () => addLine("output3", "✅ Completado (síncrono)", "complete"),
      })
    );
  });

  // ═══ IMPLEMENTACIÓN: defer ═══
  document.getElementById("btn-defer")!.addEventListener("click", () => {
    clearOutput("output3");
    addLine("output3", "defer() crea el Observable al momento de suscribirse:", "info");

    // 🔑 PUNTO CLAVE: defer() es LAZY - el factory se ejecuta en cada subscribe
    // Útil cuando necesitas que algo se evalúe en el momento de la suscripción
    const deferred$ = defer(() => {
      const ahora = new Date().toLocaleTimeString("es", { hour12: false });
      addLine("output3", `  Factory ejecutado a las ${ahora}`, "info");
      return range(1, 3).pipe(map((n) => `Valor ${n} creado a las ${ahora}`));
    });

    addLine("output3", "--- Primera suscripción ---", "info");
    trackSub(deferred$.subscribe((v) => addLine("output3", `  ${v}`, "next")));

    setTimeout(() => {
      addLine("output3", "--- Segunda suscripción (1s después) ---", "info");
      trackSub(deferred$.subscribe((v) => addLine("output3", `  ${v}`, "next")));
    }, 1000);
  });

  // ═══ IMPLEMENTACIÓN: EMPTY ═══
  document.getElementById("btn-empty")!.addEventListener("click", () => {
    clearOutput("output3");
    addLine("output3", "EMPTY — completa inmediatamente sin emitir nada", "info");

    trackSub(
      EMPTY.subscribe({
        next: () => addLine("output3", "next: (nunca llega aquí)", "next"),
        complete: () => addLine("output3", "✅ Completado inmediatamente", "complete"),
      })
    );
  });

  // ═══ IMPLEMENTACIÓN: throwError ═══
  document.getElementById("btn-throw")!.addEventListener("click", () => {
    clearOutput("output3");
    addLine("output3", "throwError() — emite un error inmediatamente", "info");

    trackSub(
      throwError(() => new Error("¡Error simulado!")).subscribe({
        next: () => addLine("output3", "next: (nunca llega)", "next"),
        error: (err) => addLine("output3", `❌ Error: ${err.message}`, "error"),
      })
    );
  });

  // Limpiar
  document.getElementById("btn-clear1")!.addEventListener("click", () => clearOutput("output1"));
  document.getElementById("btn-clear2")!.addEventListener("click", () => clearOutput("output2"));
  document.getElementById("btn-clear3")!.addEventListener("click", () => clearOutput("output3"));

  setupCodeToggles();
}
