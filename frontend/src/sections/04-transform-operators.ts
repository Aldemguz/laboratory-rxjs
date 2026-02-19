/**
 * ═══════════════════════════════════════════════════════════════════
 * SECCIÓN 04: OPERADORES DE TRANSFORMACIÓN
 * ═══════════════════════════════════════════════════════════════════
 *
 * Los operadores más importantes de RxJS. Transforman los valores
 * emitidos por un Observable.
 *
 * map, switchMap, mergeMap, concatMap, exhaustMap, scan
 */
import { interval, of, from, delay, Observable } from "rxjs";
import { map, switchMap, mergeMap, concatMap, exhaustMap, scan, take, tap } from "rxjs/operators";
import { renderMain, addLine, clearOutput, trackSub, card, concept, codePanel, setupCodeToggles } from "../helpers";

export function renderTransform(): void {
  renderMain(`
    ${card("🔄 map() - Transformar cada valor", `
      ${concept(`
        <strong>map(fn)</strong>: Aplica una función a cada valor emitido. Igual que Array.map() pero para streams.<br>
        <code>of(1,2,3).pipe(map(x => x * 10))</code> → 10, 20, 30
      `)}
      <div class="controls">
        <button class="btn btn-primary" id="btn-map">Demo map()</button>
        <button class="btn btn-primary" id="btn-scan">Demo scan() (reduce acumulativo)</button>
        <button class="btn btn-secondary" id="btn-clear1">Limpiar</button>
      </div>
      <div class="output" id="output1"></div>
      ${codePanel("trans-map", `import { of, interval } from 'rxjs';
import { map, scan, take, tap } from 'rxjs/operators';

// map: transforma cada valor
of(1, 2, 3).pipe(
  map(x => x * 10)
).subscribe(v => console.log(v));
// 10, 20, 30

// tap: efecto secundario SIN modificar el stream
of(1, 2).pipe(
  tap(x => console.log("tap vio:", x)),
  map(x => x * 2)
).subscribe(v => console.log(v));

// scan: como reduce() pero emite cada paso
interval(300).pipe(
  take(5),
  scan((acc, n) => acc + n, 0)
).subscribe(v => console.log("acum:", v));
// 0, 1, 3, 6, 10`, [
        { tag: "declaracion", label: "", text: "<code>map(fn)</code> \u2014 transforma valor a valor.<br><code>scan(fn, seed)</code> \u2014 acumula valores (como reduce pero emite cada paso).<br><code>tap(fn)</code> \u2014 efecto secundario sin modificar." },
        { tag: "entrada", label: "", text: "<code>map</code>: una funci\u00f3n <code>(valor) => nuevoValor</code>.<br><code>scan</code>: <code>(acumulador, valorActual) => nuevoAcumulador</code> + semilla." },
        { tag: "salida", label: "", text: "<code>map</code>: el valor transformado.<br><code>scan</code>: el acumulador actualizado en cada emisi\u00f3n.<br><code>tap</code>: el mismo valor sin cambiar." },
        { tag: "clave", label: "", text: "<code>map</code> es el operador m\u00e1s usado. <code>scan</code> es perfecto para contadores, estados acumulados. <code>tap</code> para logging/debug." },
      ])}
    `)}

    ${card("⚡ switchMap vs mergeMap vs concatMap vs exhaustMap", `
      ${concept(`
        Estos 4 operadores transforman cada valor en un <strong>Observable interno</strong> (Higher-Order Observable).<br>
        La diferencia es cómo manejan las suscripciones a esos Observables internos:
      `)}
      ${concept(`
        <strong>🔑 switchMap</strong>: CANCELA el Observable interno anterior cuando llega un nuevo valor.<br>
        → Ideal para: búsquedas, autocompletado, peticiones HTTP que se reemplazan.<br><br>
        <strong>🔑 mergeMap</strong>: Ejecuta TODOS los Observables internos en PARALELO.<br>
        → Ideal para: operaciones independientes que no se cancelan (guardar logs).<br><br>
        <strong>🔑 concatMap</strong>: Espera a que termine uno antes de iniciar el siguiente (COLA/QUEUE).<br>
        → Ideal para: operaciones que deben ejecutarse en ORDEN (escrituras en DB).<br><br>
        <strong>🔑 exhaustMap</strong>: IGNORA nuevos valores mientras hay uno en curso.<br>
        → Ideal para: login, submit de formulario (evitar doble-click).
      `, true)}
      <div class="controls">
        <button class="btn btn-primary" id="btn-switchMap">switchMap (cancela anterior)</button>
        <button class="btn btn-primary" id="btn-mergeMap">mergeMap (paralelo)</button>
        <button class="btn btn-primary" id="btn-concatMap">concatMap (en cola)</button>
        <button class="btn btn-primary" id="btn-exhaustMap">exhaustMap (ignora nuevos)</button>
        <button class="btn btn-secondary" id="btn-clear2">Limpiar</button>
      </div>
      <div class="output" id="output2"></div>
      ${codePanel("trans-higher", `import { from, of } from 'rxjs';
import { switchMap, mergeMap, concatMap,
         exhaustMap, delay } from 'rxjs/operators';

function fakeHttp(id: number) {
  return of(\"Resp \" + id).pipe(delay(800));
}

// switchMap: CANCELA anterior
from([1, 2, 3]).pipe(
  switchMap(n => fakeHttp(n))
).subscribe(v => console.log(v));
// Solo \"Resp 3\" (1 y 2 cancelados)

// mergeMap: PARALELO
from([1, 2, 3]).pipe(
  mergeMap(n => fakeHttp(n))
).subscribe(v => console.log(v));
// \"Resp 1\", \"Resp 2\", \"Resp 3\" (todos)

// concatMap: EN COLA (secuencial)
from([1, 2, 3]).pipe(
  concatMap(n => fakeHttp(n))
).subscribe(v => console.log(v));
// \"Resp 1\", \"Resp 2\", \"Resp 3\" (en orden)

// exhaustMap: IGNORA mientras hay uno activo
from([1, 2, 3]).pipe(
  exhaustMap(n => fakeHttp(n))
).subscribe(v => console.log(v));
// Solo \"Resp 1\" (2 y 3 ignorados)`, [
        { tag: "declaracion", label: "", text: "<code>xxxMap(valor => Observable$)</code><br>Los 4 reciben una funci\u00f3n que retorna un <strong>Observable interno</strong>. La diferencia es c\u00f3mo gestionan m\u00faltiples internos." },
        { tag: "entrada", label: "", text: "Cada valor del Observable fuente se pasa a la funci\u00f3n que crea un nuevo Observable interno (ej: HTTP request, timer, etc)." },
        { tag: "salida", label: "", text: "Los valores emitidos por los Observables <strong>internos</strong> (no el valor original)." },
        { tag: "suscripcion", label: "", text: "<strong>switchMap</strong>: auto-desuscribe el interno anterior.<br><strong>mergeMap</strong>: mantiene todos activos.<br><strong>concatMap</strong>: espera complete del anterior.<br><strong>exhaustMap</strong>: ignora si hay uno activo." },
        { tag: "clave", label: "", text: "<strong>switchMap</strong> = autocompletado/b\u00fasqueda.<br><strong>mergeMap</strong> = logs/analytics.<br><strong>concatMap</strong> = escrituras ordenadas.<br><strong>exhaustMap</strong> = login/submit (anti doble-click)." },
      ])}
    `)}
  `);

  // ═══ IMPLEMENTACIÓN: map ═══
  document.getElementById("btn-map")!.addEventListener("click", () => {
    clearOutput("output1");
    addLine("output1", "of(1,2,3,4,5).pipe(map(x => x * 10))", "info");

    trackSub(
      of(1, 2, 3, 4, 5).pipe(
        map((x) => x * 10),
        // 💡 TIP: tap() es para efectos secundarios SIN modificar el stream
        tap((x) => addLine("output1", `  (tap vio: ${x})`, "info"))
      ).subscribe({
        next: (v) => addLine("output1", `next: ${v}`, "next"),
        complete: () => addLine("output1", "✅ Completado", "complete"),
      })
    );
  });

  // ═══ IMPLEMENTACIÓN: scan ═══
  document.getElementById("btn-scan")!.addEventListener("click", () => {
    clearOutput("output1");
    addLine("output1", "interval(300).pipe(scan((acc, n) => acc + n, 0), take(8))", "info");
    addLine("output1", "scan = como reduce() pero emite cada paso intermedio", "info");

    // 📝 NOTA: scan es como reduce pero emite cada acumulación
    trackSub(
      interval(300).pipe(
        take(8),
        scan((acc, n) => acc + n, 0)
      ).subscribe({
        next: (v) => addLine("output1", `acumulado: ${v}`, "next"),
        complete: () => addLine("output1", "✅ Completado", "complete"),
      })
    );
  });

  // Simula una petición HTTP con delay
  function fakeHttp(id: number, delayMs: number): Observable<string> {
    return of(`Respuesta del request #${id}`).pipe(delay(delayMs));
  }

  // ═══ IMPLEMENTACIÓN: switchMap ═══
  document.getElementById("btn-switchMap")!.addEventListener("click", () => {
    clearOutput("output2");
    addLine("output2", "switchMap: emite 1,2,3 rápido. Cada uno inicia un request de 800ms", "info");
    addLine("output2", "🔑 Solo el ÚLTIMO request sobrevive (1 y 2 se cancelan)", "info");

    // 🔄 FLUJO: 1 inicia request → 2 llega, cancela 1, inicia nuevo → 3 llega, cancela 2
    trackSub(
      from([1, 2, 3]).pipe(
        tap((n) => addLine("output2", `  Valor ${n} llega al switchMap`, "info")),
        switchMap((n) => fakeHttp(n, 800))
      ).subscribe({
        next: (v) => addLine("output2", `next: ${v}`, "next"),
        complete: () => addLine("output2", "✅ Solo llegó la respuesta del #3", "complete"),
      })
    );
  });

  // ═══ IMPLEMENTACIÓN: mergeMap ═══
  document.getElementById("btn-mergeMap")!.addEventListener("click", () => {
    clearOutput("output2");
    addLine("output2", "mergeMap: emite 1,2,3. TODOS los requests corren en paralelo", "info");

    trackSub(
      from([1, 2, 3]).pipe(
        tap((n) => addLine("output2", `  Valor ${n} llega al mergeMap`, "info")),
        mergeMap((n) => fakeHttp(n, 500 + n * 200))
      ).subscribe({
        next: (v) => addLine("output2", `next: ${v}`, "next"),
        complete: () => addLine("output2", "✅ TODOS completaron (en paralelo)", "complete"),
      })
    );
  });

  // ═══ IMPLEMENTACIÓN: concatMap ═══
  document.getElementById("btn-concatMap")!.addEventListener("click", () => {
    clearOutput("output2");
    addLine("output2", "concatMap: emite 1,2,3. Cada request espera al anterior", "info");

    trackSub(
      from([1, 2, 3]).pipe(
        tap((n) => addLine("output2", `  Valor ${n} encolado`, "info")),
        concatMap((n) => fakeHttp(n, 600))
      ).subscribe({
        next: (v) => addLine("output2", `next: ${v}`, "next"),
        complete: () => addLine("output2", "✅ Todos completaron EN ORDEN", "complete"),
      })
    );
  });

  // ═══ IMPLEMENTACIÓN: exhaustMap ═══
  document.getElementById("btn-exhaustMap")!.addEventListener("click", () => {
    clearOutput("output2");
    addLine("output2", "exhaustMap: emite 1,2,3 rápido. Ignora 2 y 3 mientras 1 está en curso", "info");

    trackSub(
      from([1, 2, 3]).pipe(
        tap((n) => addLine("output2", `  Valor ${n} llega al exhaustMap`, "info")),
        exhaustMap((n) => fakeHttp(n, 800))
      ).subscribe({
        next: (v) => addLine("output2", `next: ${v}`, "next"),
        complete: () => addLine("output2", "✅ Solo procesó #1 (ignoró 2 y 3)", "complete"),
      })
    );
  });

  // Limpiar
  document.getElementById("btn-clear1")!.addEventListener("click", () => clearOutput("output1"));
  document.getElementById("btn-clear2")!.addEventListener("click", () => clearOutput("output2"));

  setupCodeToggles();
}
