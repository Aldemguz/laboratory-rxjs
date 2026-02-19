/**
 * ═══════════════════════════════════════════════════════════════════
 * SECCIÓN 07: MANEJO DE ERRORES EN RxJS
 * ═══════════════════════════════════════════════════════════════════
 *
 * catchError, retry, retryWhen, finalize, timeout
 * Cómo manejar errores sin romper el stream.
 */
import { of, throwError, interval, timer, from } from "rxjs";
import { catchError, retry, map, take, finalize, tap, switchMap, delay } from "rxjs/operators";
import { renderMain, addLine, clearOutput, trackSub, card, concept, codePanel, setupCodeToggles } from "../helpers";

export function renderError(): void {
  renderMain(`
    ${card("🛡️ catchError() - Capturar y recuperar", `
      ${concept(`
        <strong>catchError(err => observable$)</strong>: Captura un error y retorna un Observable de reemplazo.<br>
        Sin catchError, un error <strong>MATA</strong> el stream (no emite más valores).<br>
        Con catchError, puedes: retornar un valor por defecto, reintentar, o propagar el error.
      `)}
      ${concept(`
        <strong>🔑 Punto clave:</strong> catchError recibe el error y debe retornar un <strong>Observable</strong>, no un valor plano.
        Usa <code>of(valorPorDefecto)</code> para retornar un valor, o <code>throwError()</code> para re-lanzar.
      `, true)}
      <div class="controls">
        <button class="btn btn-primary" id="btn-catch">catchError básico</button>
        <button class="btn btn-primary" id="btn-catch-http">catchError con HTTP</button>
        <button class="btn btn-secondary" id="btn-clear1">Limpiar</button>
      </div>
      <div class="output" id="output1"></div>
      ${codePanel("err-catch", `import { of, from, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

// catchError b\u00e1sico: retornar valor por defecto
source$.pipe(
  map(v => { if (v === 3) throw new Error('Boom'); return v; }),
  catchError(err => {
    console.error('Capturado:', err.message);
    return of('valor-por-defecto'); // Observable de reemplazo
  })
).subscribe(v => console.log(v));

// catchError con HTTP
from(fetch('/api/data').then(r => r.json())).pipe(
  catchError(err => {
    console.error('HTTP fallo:', err);
    return of({ data: null }); // fallback
  })
).subscribe(data => console.log(data));

// Re-lanzar el error:
source$.pipe(
  catchError(err => throwError(() => new Error('Re-lanzado')))
).subscribe({ error: err => console.error(err) });`, [
        { tag: "declaracion", label: "", text: "<code>catchError((err, caught$) => Observable)</code><br><code>err</code>: el error capturado.<br><code>caught$</code>: el Observable original (para reintentar)." },
        { tag: "entrada", label: "", text: "Funci\u00f3n que recibe el <code>Error</code> y debe retornar un <strong>Observable</strong> (no un valor plano). Usa <code>of(valor)</code> para envolver valores." },
        { tag: "salida", label: "", text: "El stream original se reemplaza por el Observable retornado. Si retornas <code>of(x)</code>, emite <code>x</code> y completa. Si retornas <code>throwError()</code>, propaga el error." },
        { tag: "clave", label: "", text: "Sin <code>catchError</code>, un error <strong>MATA</strong> el stream. Con \u00e9l puedes recuperarte, dar valores por defecto, o re-lanzar con m\u00e1s contexto." },
      ])}
    `)}

    ${card("🔄 retry() - Reintentar automáticamente", `
      ${concept(`
        <strong>retry(n)</strong>: Si hay error, re-suscribe al Observable fuente hasta n veces.<br>
        <strong>retry({ count: n, delay: ms })</strong>: Reintenta con un delay entre intentos.<br>
        → Ideal para: peticiones HTTP que pueden fallar temporalmente (red inestable).
      `)}
      <div class="controls">
        <button class="btn btn-primary" id="btn-retry">retry(3) con API que falla</button>
        <button class="btn btn-secondary" id="btn-clear2">Limpiar</button>
      </div>
      <div class="output" id="output2"></div>
      ${codePanel("err-retry", `import { from } from 'rxjs';
import { retry, catchError } from 'rxjs/operators';

// retry(n): reintenta n veces
from(fetch('/api/flaky')).pipe(
  retry(3), // reintenta hasta 3 veces
  catchError(err => {
    console.error('Fall\u00f3 despu\u00e9s de 3 reintentos');
    return of(null);
  })
).subscribe(data => console.log(data));

// retry con delay entre intentos
from(fetch('/api/flaky')).pipe(
  retry({ count: 3, delay: 1000 }),
  // Espera 1s entre cada reintento
  catchError(err => of(null))
).subscribe(data => console.log(data));`, [
        { tag: "declaracion", label: "", text: "<code>retry(count)</code> o <code>retry({ count, delay, resetOnSuccess })</code><br>Re-suscribe al Observable fuente cuando hay error." },
        { tag: "entrada", label: "", text: "<code>count</code>: n\u00famero m\u00e1ximo de reintentos.<br><code>delay</code>: ms entre intentos (o funci\u00f3n para backoff exponencial)." },
        { tag: "salida", label: "", text: "Si un reintento tiene \u00e9xito, emite sus valores normalmente. Si todos fallan, propaga el error (capturar con <code>catchError</code>)." },
        { tag: "clave", label: "", text: "Siempre combina <code>retry</code> + <code>catchError</code> como \u00faltimo recurso. Sin catchError, el error llegar\u00e1 al suscriptor si todos los reintentos fallan." },
      ])}
    `)}

    ${card("🏁 finalize() - Limpieza garantizada", `
      ${concept(`
        <strong>finalize(fn)</strong>: Ejecuta una función cuando el Observable completa O tiene error.<br>
        Es como el <code>finally</code> de try/catch. Se ejecuta SIEMPRE.<br>
        → Ideal para: ocultar spinners, liberar recursos, logging.
      `)}
      <div class="controls">
        <button class="btn btn-primary" id="btn-finalize-ok">finalize (éxito)</button>
        <button class="btn btn-primary" id="btn-finalize-err">finalize (con error)</button>
        <button class="btn btn-secondary" id="btn-clear3">Limpiar</button>
      </div>
      <div class="output" id="output3"></div>
      ${codePanel("err-finalize", `import { interval } from 'rxjs';
import { finalize, take, map,
         catchError } from 'rxjs/operators';

// finalize: se ejecuta SIEMPRE
// (complete O error)
interval(300).pipe(
  take(5),
  map(n => {
    if (n === 3) throw new Error('Fallo');
    return n;
  }),
  catchError(() => of('fallback')),
  finalize(() => {
    // Siempre se ejecuta
    console.log('Spinner oculto');
    console.log('Recursos liberados');
  })
).subscribe({
  next: v => console.log(v),
  complete: () => console.log('Done'),
});`, [
        { tag: "declaracion", label: "", text: "<code>finalize(callback)</code><br>El callback se ejecuta cuando el Observable completa o tiene error. Como <code>finally</code> en try/catch." },
        { tag: "entrada", label: "", text: "Una funci\u00f3n sin argumentos. No recibe el error ni el valor, solo se ejecuta." },
        { tag: "salida", label: "", text: "No modifica el stream. Los valores pasan intactos. Solo ejecuta el efecto secundario al terminar." },
        { tag: "clave", label: "", text: "Ideal para: ocultar loading spinners, cerrar conexiones, liberar recursos. Se ejecuta sin importar si fue \u00e9xito o error." },
      ])}
    `)}
  `);

  // ═══ IMPLEMENTACIÓN: catchError básico ═══
  document.getElementById("btn-catch")!.addEventListener("click", () => {
    clearOutput("output1");
    addLine("output1", "Stream que emite 1, 2, ERROR, 4, 5:", "info");

    let count = 0;
    trackSub(
      interval(400).pipe(
        take(5),
        map((n) => {
          count = n + 1;
          if (count === 3) throw new Error("¡Boom en el valor 3!");
          return count;
        }),
        // 🔑 catchError captura el error y retorna un Observable de reemplazo
        catchError((err) => {
          addLine("output1", `❌ catchError capturó: ${err.message}`, "error");
          addLine("output1", "Retornando valores de respaldo...", "info");
          return of(30, 40, 50); // Observable de reemplazo
        })
      ).subscribe({
        next: (v) => addLine("output1", `next: ${v}`, "next"),
        complete: () => addLine("output1", "✅ Completado (gracias a catchError)", "complete"),
      })
    );
  });

  // ═══ IMPLEMENTACIÓN: catchError con HTTP ═══
  document.getElementById("btn-catch-http")!.addEventListener("click", () => {
    clearOutput("output1");
    addLine("output1", "Llamando API que probablemente falle (backend en :3000/api/error)...", "info");

    trackSub(
      from(fetch("http://localhost:3000/api/error").then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })).pipe(
        catchError((err) => {
          addLine("output1", `❌ Error HTTP: ${err.message}`, "error");
          addLine("output1", "Retornando dato por defecto...", "info");
          return of({ mensaje: "Dato por defecto (API falló)", data: null });
        })
      ).subscribe({
        next: (v) => addLine("output1", `next: ${JSON.stringify(v)}`, "next"),
        error: (err) => addLine("output1", `❌ Error no capturado: ${err.message}`, "error"),
        complete: () => addLine("output1", "✅ Completado", "complete"),
      })
    );
  });

  // ═══ IMPLEMENTACIÓN: retry ═══
  document.getElementById("btn-retry")!.addEventListener("click", () => {
    clearOutput("output2");
    addLine("output2", "retry(3): Llamando /api/error (falla 2 de cada 3 veces)...", "info");

    let attempt = 0;
    trackSub(
      from(Promise.resolve()).pipe(
        // switchMap para crear un nuevo fetch en cada intento
        switchMap(() => {
          attempt++;
          addLine("output2", `  Intento #${attempt}...`, "info");
          return from(
            fetch("http://localhost:3000/api/error").then((r) => {
              if (!r.ok) throw new Error(`HTTP ${r.status}`);
              return r.json();
            })
          );
        }),
        // 🔑 retry re-suscribe al Observable fuente cuando hay error
        retry({ count: 3, delay: 800 }),
        catchError((err) => {
          addLine("output2", `❌ Falló después de 3 reintentos: ${err.message}`, "error");
          return of({ mensaje: "Agotados los reintentos" });
        })
      ).subscribe({
        next: (v) => addLine("output2", `✅ Éxito: ${JSON.stringify(v)}`, "next"),
        complete: () => addLine("output2", "Completado", "complete"),
      })
    );
  });

  // ═══ IMPLEMENTACIÓN: finalize éxito ═══
  document.getElementById("btn-finalize-ok")!.addEventListener("click", () => {
    clearOutput("output3");
    addLine("output3", "🔄 Cargando datos... (spinner visible)", "info");

    trackSub(
      interval(300).pipe(
        take(4),
        map((n) => `Dato ${n + 1}`),
        // 🔑 finalize se ejecuta SIEMPRE (complete o error)
        finalize(() => {
          addLine("output3", "🏁 finalize: Ocultando spinner (siempre se ejecuta)", "info");
        })
      ).subscribe({
        next: (v) => addLine("output3", `next: ${v}`, "next"),
        complete: () => addLine("output3", "✅ Completado exitosamente", "complete"),
      })
    );
  });

  // ═══ IMPLEMENTACIÓN: finalize con error ═══
  document.getElementById("btn-finalize-err")!.addEventListener("click", () => {
    clearOutput("output3");
    addLine("output3", "🔄 Cargando datos... (va a fallar)", "info");

    trackSub(
      interval(300).pipe(
        take(5),
        map((n) => {
          if (n === 2) throw new Error("¡Error en valor 2!");
          return `Dato ${n + 1}`;
        }),
        catchError((err) => {
          addLine("output3", `❌ catchError: ${err.message}`, "error");
          return of("dato-de-respaldo");
        }),
        finalize(() => {
          addLine("output3", "🏁 finalize: Limpieza ejecutada (incluso con error)", "info");
        })
      ).subscribe({
        next: (v) => addLine("output3", `next: ${v}`, "next"),
        complete: () => addLine("output3", "✅ Completado", "complete"),
      })
    );
  });

  // Limpiar
  document.getElementById("btn-clear1")!.addEventListener("click", () => clearOutput("output1"));
  document.getElementById("btn-clear2")!.addEventListener("click", () => clearOutput("output2"));
  document.getElementById("btn-clear3")!.addEventListener("click", () => clearOutput("output3"));

  setupCodeToggles();
}
