/**
 * ═══════════════════════════════════════════════════════════════════
 * SECCIÓN 05: OPERADORES DE FILTRADO
 * ═══════════════════════════════════════════════════════════════════
 *
 * Controlan QUÉ valores pasan y cuáles se descartan.
 * filter, take, takeUntil, skip, debounceTime, throttleTime,
 * distinctUntilChanged, first, last
 */
import { interval, Subject, fromEvent } from "rxjs";
import {
  filter, take, takeUntil, skip, debounceTime, throttleTime,
  distinctUntilChanged, first, last, map, tap
} from "rxjs/operators";
import { renderMain, addLine, clearOutput, trackSub, card, concept, codePanel, setupCodeToggles } from "../helpers";

export function renderFilter(): void {
  renderMain(`
    ${card("🔍 filter(), take(), skip(), first(), last()", `
      ${concept(`
        <strong>filter(fn)</strong>: Solo deja pasar valores que cumplan la condición.<br>
        <strong>take(n)</strong>: Toma los primeros n valores y completa.<br>
        <strong>skip(n)</strong>: Ignora los primeros n valores.<br>
        <strong>first()</strong>: Toma solo el primer valor y completa.<br>
        <strong>last()</strong>: Espera a que complete y emite el último valor.
      `)}
      <div class="controls">
        <button class="btn btn-primary" id="btn-filter">filter(x => x % 2 === 0)</button>
        <button class="btn btn-primary" id="btn-take-skip">take(3) vs skip(3)</button>
        <button class="btn btn-primary" id="btn-first-last">first() y last()</button>
        <button class="btn btn-secondary" id="btn-clear1">Limpiar</button>
      </div>
      <div class="output" id="output1"></div>
      ${codePanel("filt-basic", `import { of, interval } from 'rxjs';
import { filter, take, skip, first, last,
         map } from 'rxjs/operators';

const src$ = interval(100).pipe(
  take(10), map(n => n + 1)
);

// filter: solo deja pasar pares
src$.pipe(filter(n => n % 2 === 0))
  .subscribe(v => console.log(v));
// 2, 4, 6, 8, 10

// take(3): primeros 3 valores
src$.pipe(take(3)).subscribe(v => {});
// 1, 2, 3, COMPLETE

// skip(7): ignora los primeros 7
src$.pipe(skip(7)).subscribe(v => {});
// 8, 9, 10, COMPLETE

// first(): solo el primero
src$.pipe(first()).subscribe(v => {});
// 1, COMPLETE

// last(): solo el \u00faltimo (espera complete)
src$.pipe(last()).subscribe(v => {});
// 10, COMPLETE`, [
        { tag: "declaracion", label: "", text: "<code>filter(predicate)</code>, <code>take(n)</code>, <code>skip(n)</code>, <code>first()</code>, <code>last()</code><br>Todos retornan un nuevo Observable filtrado." },
        { tag: "entrada", label: "", text: "<code>filter</code>: funci\u00f3n <code>(valor) => boolean</code>.<br><code>take/skip</code>: n\u00famero de valores.<br><code>first/last</code>: sin par\u00e1metros (o con predicado opcional)." },
        { tag: "salida", label: "", text: "<code>filter</code>: solo valores que pasan la condici\u00f3n.<br><code>take</code>: primeros n + complete.<br><code>skip</code>: ignora n, emite el resto.<br><code>first/last</code>: un solo valor + complete." },
        { tag: "clave", label: "", text: "<code>take(1)</code> es equivalente a <code>first()</code>. <code>last()</code> necesita que el Observable complete para saber cu\u00e1l es el \u00faltimo." },
      ])}
    `)}

    ${card("⏱️ debounceTime() y throttleTime()", `
      ${concept(`
        <strong>debounceTime(ms)</strong>: Espera X ms de SILENCIO antes de emitir el último valor.<br>
        → Si llegan valores seguidos, reinicia el timer. Solo emite cuando para.<br>
        → Ideal para: <strong>búsqueda con autocompletado</strong>, validación de formularios.<br><br>
        <strong>throttleTime(ms)</strong>: Emite el primer valor y luego ignora todo durante X ms.<br>
        → Limita la frecuencia de emisión.<br>
        → Ideal para: <strong>scroll, resize, clicks rápidos</strong>.
      `, true)}
      <p>Escribe rápido en el input para ver la diferencia:</p>
      <input type="text" class="search-input" id="input-debounce" placeholder="Escribe aquí para ver debounceTime(500)..." />
      <input type="text" class="search-input" id="input-throttle" placeholder="Escribe aquí para ver throttleTime(500)..." style="margin-top:0.5rem" />
      <div class="output" id="output2"></div>
      ${codePanel("filt-time", `import { fromEvent } from 'rxjs';
import { debounceTime, throttleTime,
         map } from 'rxjs/operators';

const input = document.getElementById('search');

// debounceTime: espera SILENCIO de 400ms
fromEvent(input, 'input').pipe(
  map(() => input.value),
  debounceTime(400)
).subscribe(term => {
  // Se ejecuta 400ms DESPU\u00c9S de que
  // el usuario deja de escribir
  buscar(term);
});

// throttleTime: m\u00e1x 1 emisi\u00f3n cada 300ms
fromEvent(window, 'scroll').pipe(
  throttleTime(300)
).subscribe(() => {
  // Se ejecuta m\u00e1ximo cada 300ms
  // sin importar cu\u00e1ntos scrolls haya
  actualizarUI();
});`, [
        { tag: "declaracion", label: "", text: "<code>debounceTime(ms)</code> \u2014 espera silencio.<br><code>throttleTime(ms)</code> \u2014 limita frecuencia." },
        { tag: "entrada", label: "", text: "Milisegundos de espera. Ambos reciben un n\u00famero." },
        { tag: "salida", label: "", text: "<code>debounce</code>: el \u00faltimo valor despu\u00e9s del silencio.<br><code>throttle</code>: el primer valor de cada ventana de tiempo." },
        { tag: "clave", label: "", text: "<strong>debounce</strong> = \"espera que pare\" (autocompletado, validaci\u00f3n).<br><strong>throttle</strong> = \"m\u00e1ximo X por segundo\" (scroll, resize, mousemove)." },
      ])}
    `)}

    ${card("🎯 takeUntil() y distinctUntilChanged()", `
      ${concept(`
        <strong>takeUntil(notifier$)</strong>: Emite valores HASTA que el notifier$ emita.<br>
        → Patrón esencial para <strong>desuscribirse automáticamente</strong> (muy usado en Angular).<br><br>
        <strong>distinctUntilChanged()</strong>: Solo emite si el valor es DIFERENTE al anterior.<br>
        → Evita emisiones duplicadas consecutivas.
      `, true)}
      <div class="controls">
        <button class="btn btn-primary" id="btn-takeuntil">takeUntil (auto-stop en 3s)</button>
        <button class="btn btn-primary" id="btn-distinct">distinctUntilChanged</button>
        <button class="btn btn-secondary" id="btn-clear3">Limpiar</button>
      </div>
      <div class="output" id="output3"></div>
      ${codePanel("filt-until", `import { interval, Subject } from 'rxjs';
import { takeUntil, distinctUntilChanged } from 'rxjs/operators';

// takeUntil: desuscripci\u00f3n autom\u00e1tica
const destroy$ = new Subject<void>();

interval(300).pipe(
  takeUntil(destroy$)
).subscribe(n => console.log(n));

// Cuando quieras parar:
destroy$.next();
destroy$.complete();
// El interval se detiene autom\u00e1ticamente

// distinctUntilChanged: ignora repetidos
of(1, 1, 2, 2, 3, 1, 1).pipe(
  distinctUntilChanged()
).subscribe(v => console.log(v));
// 1, 2, 3, 1 (ignora repetidos CONSECUTIVOS)`, [
        { tag: "declaracion", label: "", text: "<code>takeUntil(notifier$)</code> \u2014 emite hasta que notifier$ emita.<br><code>distinctUntilChanged(compareFn?)</code> \u2014 filtra repetidos consecutivos." },
        { tag: "entrada", label: "", text: "<code>takeUntil</code>: un Observable notificador.<br><code>distinct</code>: opcionalmente una funci\u00f3n de comparaci\u00f3n <code>(prev, curr) => boolean</code>." },
        { tag: "salida", label: "", text: "<code>takeUntil</code>: valores hasta que notifier$ emita, luego <code>complete</code>.<br><code>distinct</code>: solo valores diferentes al anterior." },
        { tag: "suscripcion", label: "", text: "<code>takeUntil</code> es EL patr\u00f3n de Angular para desuscribirse:<br><code>ngOnDestroy() { this.destroy$.next(); }</code>" },
        { tag: "clave", label: "", text: "<code>distinctUntilChanged()</code> compara por referencia (<code>===</code>). Para objetos, pasa una funci\u00f3n: <code>distinctUntilChanged((a,b) => a.id === b.id)</code>." },
      ])}
    `)}
  `);

  // ═══ IMPLEMENTACIÓN: filter ═══
  document.getElementById("btn-filter")!.addEventListener("click", () => {
    clearOutput("output1");
    addLine("output1", "of(1..10).pipe(filter(x => x % 2 === 0)) — solo pares", "info");

    trackSub(
      interval(200).pipe(
        take(10),
        map((n) => n + 1),
        tap((n) => addLine("output1", `  emitido: ${n}`, "info")),
        filter((n) => n % 2 === 0)
      ).subscribe({
        next: (v) => addLine("output1", `✅ pasó filter: ${v}`, "next"),
        complete: () => addLine("output1", "Completado", "complete"),
      })
    );
  });

  // ═══ IMPLEMENTACIÓN: take + skip ═══
  document.getElementById("btn-take-skip")!.addEventListener("click", () => {
    clearOutput("output1");
    const source = [10, 20, 30, 40, 50, 60, 70];

    addLine("output1", `Fuente: [${source}]`, "info");
    addLine("output1", "--- take(3): primeros 3 ---", "info");

    trackSub(
      interval(200).pipe(
        take(source.length),
        map((i) => source[i]),
        take(3)
      ).subscribe({
        next: (v) => addLine("output1", `  take: ${v}`, "next"),
        complete: () => {
          addLine("output1", "--- skip(4): salta los primeros 4 ---", "info");
          trackSub(
            interval(200).pipe(
              take(source.length),
              map((i) => source[i]),
              skip(4)
            ).subscribe({
              next: (v) => addLine("output1", `  skip: ${v}`, "next"),
              complete: () => addLine("output1", "Completado", "complete"),
            })
          );
        },
      })
    );
  });

  // ═══ IMPLEMENTACIÓN: first + last ═══
  document.getElementById("btn-first-last")!.addEventListener("click", () => {
    clearOutput("output1");
    addLine("output1", "Fuente: [100, 200, 300, 400, 500]", "info");

    addLine("output1", "--- first() ---", "info");
    trackSub(
      interval(100).pipe(
        take(5),
        map((n) => (n + 1) * 100),
        first()
      ).subscribe({
        next: (v) => addLine("output1", `  first: ${v}`, "next"),
        complete: () => {
          addLine("output1", "--- last() ---", "info");
          trackSub(
            interval(100).pipe(
              take(5),
              map((n) => (n + 1) * 100),
              last()
            ).subscribe({
              next: (v) => addLine("output1", `  last: ${v}`, "next"),
              complete: () => addLine("output1", "Completado", "complete"),
            })
          );
        },
      })
    );
  });

  // ═══ IMPLEMENTACIÓN: debounceTime ═══
  const inputDebounce = document.getElementById("input-debounce") as HTMLInputElement;
  if (inputDebounce) {
    trackSub(
      fromEvent(inputDebounce, "input").pipe(
        map(() => inputDebounce.value),
        tap((v) => addLine("output2", `  tecla: "${v}"`, "info")),
        debounceTime(500)
      ).subscribe((v) => addLine("output2", `✅ debounce emitió: "${v}" (500ms de silencio)`, "next"))
    );
  }

  // ═══ IMPLEMENTACIÓN: throttleTime ═══
  const inputThrottle = document.getElementById("input-throttle") as HTMLInputElement;
  if (inputThrottle) {
    trackSub(
      fromEvent(inputThrottle, "input").pipe(
        map(() => inputThrottle.value),
        throttleTime(500)
      ).subscribe((v) => addLine("output2", `🔵 throttle emitió: "${v}" (máx 1 cada 500ms)`, "next"))
    );
  }

  // ═══ IMPLEMENTACIÓN: takeUntil ═══
  document.getElementById("btn-takeuntil")!.addEventListener("click", () => {
    clearOutput("output3");
    const stop$ = new Subject<void>();

    addLine("output3", "interval(300) corriendo... se detendrá automáticamente en 3s", "info");

    trackSub(
      interval(300).pipe(
        takeUntil(stop$)
      ).subscribe({
        next: (n) => addLine("output3", `next: ${n}`, "next"),
        complete: () => addLine("output3", "✅ Completado por takeUntil", "complete"),
      })
    );

    // 🔑 PUNTO CLAVE: Cuando stop$ emite, takeUntil completa el Observable
    setTimeout(() => {
      stop$.next();
      stop$.complete();
      addLine("output3", "💡 stop$ emitió → takeUntil desuscribió automáticamente", "info");
    }, 3000);
  });

  // ═══ IMPLEMENTACIÓN: distinctUntilChanged ═══
  document.getElementById("btn-distinct")!.addEventListener("click", () => {
    clearOutput("output3");
    const valores = [1, 1, 2, 2, 2, 3, 1, 1, 3, 3];
    addLine("output3", `Fuente: [${valores}]`, "info");
    addLine("output3", "distinctUntilChanged: solo emite si es DIFERENTE al anterior", "info");

    let i = 0;
    trackSub(
      interval(300).pipe(
        take(valores.length),
        map(() => valores[i++]),
        tap((v) => addLine("output3", `  recibido: ${v}`, "info")),
        distinctUntilChanged()
      ).subscribe({
        next: (v) => addLine("output3", `✅ diferente: ${v}`, "next"),
        complete: () => addLine("output3", "Completado", "complete"),
      })
    );
  });

  // Limpiar
  document.getElementById("btn-clear1")!.addEventListener("click", () => clearOutput("output1"));
  document.getElementById("btn-clear3")!.addEventListener("click", () => clearOutput("output3"));

  setupCodeToggles();
}
