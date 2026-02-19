/**
 * ═══════════════════════════════════════════════════════════════════
 * SECCIÓN 06: OPERADORES DE COMBINACIÓN
 * ═══════════════════════════════════════════════════════════════════
 *
 * Combinan múltiples Observables en uno solo.
 * combineLatest, merge, forkJoin, zip, concat, race
 */
import { combineLatest, merge, forkJoin, zip, concat, race, interval, of, timer } from "rxjs";
import { take, map, delay } from "rxjs/operators";
import { renderMain, addLine, clearOutput, trackSub, card, concept, codePanel, setupCodeToggles } from "../helpers";

export function renderCombination(): void {
  renderMain(`
    ${card("🔗 combineLatest() - Último valor de cada uno", `
      ${concept(`
        <strong>combineLatest([obs1$, obs2$, ...])</strong>: Emite un array con el <strong>último valor de cada</strong> Observable,
        cada vez que CUALQUIERA de ellos emite.<br>
        ⚠️ No emite hasta que TODOS hayan emitido al menos una vez.<br>
        → Ideal para: combinar datos de múltiples fuentes (filtros + datos).
      `)}
      <div class="controls">
        <button class="btn btn-primary" id="btn-combineLatest">Demo combineLatest</button>
        <button class="btn btn-secondary" id="btn-clear1">Limpiar</button>
      </div>
      <div class="output" id="output1"></div>
      ${codePanel("comb-latest", `import { combineLatest, interval } from 'rxjs';
import { map, take } from 'rxjs/operators';

const temp$ = interval(1000).pipe(
  take(5), map(n => n * 10 + 20)
);
const humidity$ = interval(1500).pipe(
  take(4), map(n => n * 5 + 40)
);

combineLatest([temp$, humidity$]).subscribe(
  ([temp, hum]) => {
    console.log(temp + "°C", hum + "%");
  }
);
// Emite cada vez que CUALQUIERA cambia
// pero solo después de que AMBOS
// hayan emitido al menos una vez`, [
        { tag: "declaracion", label: "", text: "<code>combineLatest([obs1$, obs2$, ...])</code><br>Recibe un array de Observables. Retorna un Observable que emite arrays." },
        { tag: "entrada", label: "", text: "Array de Observables. Cada uno puede emitir tipos diferentes." },
        { tag: "salida", label: "", text: "Un array <code>[ultimoDeObs1, ultimoDeObs2, ...]</code> cada vez que cualquiera de los Observables emite." },
        { tag: "clave", label: "", text: "No emite hasta que <strong>TODOS</strong> hayan emitido al menos una vez. Ideal para combinar filtros + datos, o m\u00faltiples fuentes de estado." },
      ])}
    `)}

    ${card("⚡ merge() y concat()", `
      ${concept(`
        <strong>merge(obs1$, obs2$)</strong>: Combina emisiones de todos los Observables en <strong>PARALELO</strong>.
        Emite valores en el orden en que llegan (intercalados).<br><br>
        <strong>concat(obs1$, obs2$)</strong>: Ejecuta los Observables en <strong>SECUENCIA</strong>.
        Espera a que el primero complete antes de suscribirse al siguiente.
      `)}
      <div class="controls">
        <button class="btn btn-primary" id="btn-merge">merge (paralelo)</button>
        <button class="btn btn-primary" id="btn-concat">concat (secuencial)</button>
        <button class="btn btn-secondary" id="btn-clear2">Limpiar</button>
      </div>
      <div class="output" id="output2"></div>
      ${codePanel("comb-merge", `import { merge, concat, interval } from 'rxjs';
import { take, map } from 'rxjs/operators';

const a$ = interval(300).pipe(
  take(3), map(n => "A" + n)
);
const b$ = interval(500).pipe(
  take(3), map(n => "B" + n)
);

// merge: PARALELO (intercalados)
merge(a$, b$).subscribe(v => console.log(v));
// A0, A1, B0, A2, B1, B2 (orden real)

// concat: SECUENCIAL (b$ espera a a$)
concat(a$, b$).subscribe(v => console.log(v));
// A0, A1, A2, B0, B1, B2 (siempre en orden)`, [
        { tag: "declaracion", label: "", text: "<code>merge(obs1$, obs2$, ...)</code> \u2014 paralelo.<br><code>concat(obs1$, obs2$, ...)</code> \u2014 secuencial." },
        { tag: "entrada", label: "", text: "M\u00faltiples Observables como argumentos." },
        { tag: "salida", label: "", text: "<code>merge</code>: valores intercalados seg\u00fan llegan.<br><code>concat</code>: todos los valores del primero, luego del segundo, etc." },
        { tag: "clave", label: "", text: "<code>merge</code> = radio con varias frecuencias a la vez.<br><code>concat</code> = playlist: una canci\u00f3n tras otra." },
      ])}
    `)}

    ${card("🍴 forkJoin() y zip()", `
      ${concept(`
        <strong>forkJoin([obs1$, obs2$])</strong>: Espera a que TODOS completen y emite
        un array con el <strong>ÚLTIMO valor</strong> de cada uno. Como <code>Promise.all()</code>.<br>
        → Ideal para: múltiples peticiones HTTP en paralelo.<br><br>
        <strong>zip(obs1$, obs2$)</strong>: Combina valores por <strong>ÍNDICE</strong>.
        Emite cuando TODOS tienen un nuevo valor (el más lento marca el ritmo).
      `, true)}
      <div class="controls">
        <button class="btn btn-primary" id="btn-forkJoin">forkJoin (espera todos)</button>
        <button class="btn btn-primary" id="btn-zip">zip (por índice)</button>
        <button class="btn btn-primary" id="btn-race">race (el más rápido gana)</button>
        <button class="btn btn-secondary" id="btn-clear3">Limpiar</button>
      </div>
      <div class="output" id="output3"></div>
      ${codePanel("comb-fork", `import { forkJoin, zip, race, of, timer } from 'rxjs';
import { map, delay } from 'rxjs/operators';

// forkJoin: espera TODOS y emite \u00faltimos
forkJoin([
  fetch('/api/users').then(r => r.json()),
  fetch('/api/products').then(r => r.json()),
]).subscribe(([users, products]) => {
  console.log(users, products);
});
// Como Promise.all()

// zip: combina por \u00cdNDICE
zip(
  of('A','B','C'),
  of(1, 2, 3)
).subscribe(([letra, num]) => {
  console.log(letra, num);
});
// [A,1], [B,2], [C,3]

// race: el m\u00e1s r\u00e1pido gana
race(
  timer(2000).pipe(map(() => 'Lento')),
  timer(500).pipe(map(() => 'R\u00e1pido'))
).subscribe(v => console.log(v));
// 'R\u00e1pido' (gana, el otro se cancela)`, [
        { tag: "declaracion", label: "", text: "<code>forkJoin([obs$...])</code> \u2014 espera todos, emite \u00faltimos.<br><code>zip(obs1$, obs2$)</code> \u2014 combina por \u00edndice.<br><code>race(obs1$, obs2$)</code> \u2014 el primero que emita gana." },
        { tag: "salida", label: "", text: "<code>forkJoin</code>: UN array con el \u00faltimo valor de cada uno + complete.<br><code>zip</code>: arrays pareados por \u00edndice.<br><code>race</code>: valores del Observable m\u00e1s r\u00e1pido." },
        { tag: "clave", label: "", text: "<code>forkJoin</code> = <code>Promise.all()</code>. Si uno falla, todo falla. Si uno no completa, nunca emite.<br><code>zip</code> = cremallera (zipper): emparejar elementos 1 a 1.<br><code>race</code> = competencia, solo el ganador importa." },
      ])}
    `)}
  `);

  // ═══ IMPLEMENTACIÓN: combineLatest ═══
  document.getElementById("btn-combineLatest")!.addEventListener("click", () => {
    clearOutput("output1");
    addLine("output1", "A$ emite cada 400ms: A0, A1, A2...", "info");
    addLine("output1", "B$ emite cada 600ms: B0, B1, B2...", "info");
    addLine("output1", "combineLatest emite cuando cualquiera cambia:", "info");

    const a$ = interval(400).pipe(take(5), map((n) => `A${n}`));
    const b$ = interval(600).pipe(take(4), map((n) => `B${n}`));

    trackSub(
      combineLatest([a$, b$]).subscribe({
        next: ([a, b]) => addLine("output1", `[${a}, ${b}]`, "next"),
        complete: () => addLine("output1", "✅ Ambos completaron", "complete"),
      })
    );
  });

  // ═══ IMPLEMENTACIÓN: merge ═══
  document.getElementById("btn-merge")!.addEventListener("click", () => {
    clearOutput("output2");
    addLine("output2", "merge: A$ (cada 300ms) y B$ (cada 500ms) en PARALELO", "info");

    const a$ = interval(300).pipe(take(4), map((n) => `🔴 A${n}`));
    const b$ = interval(500).pipe(take(3), map((n) => `🔵 B${n}`));

    trackSub(
      merge(a$, b$).subscribe({
        next: (v) => addLine("output2", v, "next"),
        complete: () => addLine("output2", "✅ Todos completaron", "complete"),
      })
    );
  });

  // ═══ IMPLEMENTACIÓN: concat ═══
  document.getElementById("btn-concat")!.addEventListener("click", () => {
    clearOutput("output2");
    addLine("output2", "concat: Primero A$, luego B$ (SECUENCIAL)", "info");

    const a$ = interval(300).pipe(take(3), map((n) => `🔴 A${n}`));
    const b$ = interval(300).pipe(take(3), map((n) => `🔵 B${n}`));

    trackSub(
      concat(a$, b$).subscribe({
        next: (v) => addLine("output2", v, "next"),
        complete: () => addLine("output2", "✅ B$ completó (después de A$)", "complete"),
      })
    );
  });

  // ═══ IMPLEMENTACIÓN: forkJoin ═══
  document.getElementById("btn-forkJoin")!.addEventListener("click", () => {
    clearOutput("output3");
    addLine("output3", "forkJoin: Simula 3 peticiones HTTP en paralelo", "info");

    // 🔑 PUNTO CLAVE: forkJoin espera a que TODOS completen
    const users$ = of("usuarios cargados").pipe(delay(800));
    const products$ = of("productos cargados").pipe(delay(1200));
    const config$ = of("config cargada").pipe(delay(500));

    addLine("output3", "  Esperando 3 requests...", "info");

    trackSub(
      forkJoin([users$, products$, config$]).subscribe({
        next: ([users, products, config]) => {
          addLine("output3", `  1: ${users}`, "next");
          addLine("output3", `  2: ${products}`, "next");
          addLine("output3", `  3: ${config}`, "next");
        },
        complete: () => addLine("output3", "✅ TODOS completaron (como Promise.all)", "complete"),
      })
    );
  });

  // ═══ IMPLEMENTACIÓN: zip ═══
  document.getElementById("btn-zip")!.addEventListener("click", () => {
    clearOutput("output3");
    addLine("output3", "zip: Combina por ÍNDICE (espera a que ambos tengan valor)", "info");

    const letras$ = interval(400).pipe(take(4), map((n) => ["A", "B", "C", "D"][n]));
    const numeros$ = interval(600).pipe(take(4), map((n) => n + 1));

    trackSub(
      zip(letras$, numeros$).subscribe({
        next: ([letra, num]) => addLine("output3", `[${letra}, ${num}]`, "next"),
        complete: () => addLine("output3", "✅ Completado", "complete"),
      })
    );
  });

  // ═══ IMPLEMENTACIÓN: race ═══
  document.getElementById("btn-race")!.addEventListener("click", () => {
    clearOutput("output3");
    addLine("output3", "race: El Observable MÁS RÁPIDO gana, los demás se cancelan", "info");

    const lento$ = timer(2000).pipe(map(() => "🐢 Lento (2s)"));
    const medio$ = timer(1000).pipe(map(() => "🐇 Medio (1s)"));
    const rapido$ = timer(500).pipe(map(() => "⚡ Rápido (500ms)"));

    trackSub(
      race(lento$, medio$, rapido$).subscribe({
        next: (v) => addLine("output3", `Ganador: ${v}`, "next"),
        complete: () => addLine("output3", "✅ Solo el más rápido emitió", "complete"),
      })
    );
  });

  // Limpiar
  document.getElementById("btn-clear1")!.addEventListener("click", () => clearOutput("output1"));
  document.getElementById("btn-clear2")!.addEventListener("click", () => clearOutput("output2"));
  document.getElementById("btn-clear3")!.addEventListener("click", () => clearOutput("output3"));

  setupCodeToggles();
}
