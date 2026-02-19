/**
 * ═══════════════════════════════════════════════════════════════════
 * SECCIÓN 08: PATRONES COMUNES DE RxJS
 * ═══════════════════════════════════════════════════════════════════
 *
 * Patrones del mundo real que combinan múltiples operadores:
 * - Búsqueda con debounce (autocompletado)
 * - Polling (consulta periódica)
 * - Cache reactivo con shareReplay
 * - Cancelación de peticiones
 */
import { interval, fromEvent, Subject, BehaviorSubject, of, from, timer } from "rxjs";
import {
  debounceTime, distinctUntilChanged, switchMap, map, tap,
  takeUntil, shareReplay, take, catchError, filter, startWith
} from "rxjs/operators";
import { renderMain, addLine, clearOutput, trackSub, card, concept, codePanel, setupCodeToggles } from "../helpers";

export function renderPatterns(): void {
  renderMain(`
    ${card("🔎 Patrón: Búsqueda con Debounce (Autocompletado)", `
      ${concept(`
        <strong>Patrón más importante de RxJS en frontend.</strong><br>
        Combina: <code>fromEvent</code> → <code>debounceTime</code> → <code>distinctUntilChanged</code> →
        <code>filter</code> → <code>switchMap</code> → HTTP request<br><br>
        <strong>🔄 Flujo:</strong><br>
        1. Escuchar input del usuario<br>
        2. Esperar que deje de escribir (debounce)<br>
        3. Ignorar si el texto no cambió (distinct)<br>
        4. Filtrar textos muy cortos<br>
        5. Cancelar request anterior y hacer uno nuevo (switchMap)
      `, true)}
      <input type="text" class="search-input" id="input-search"
        placeholder="Busca usuarios... (escribe 'linda', 'jorge', 'santander')" />
      <div class="output" id="output1"></div>
      ${codePanel("pat-search", `import { fromEvent, from } from 'rxjs';
import { debounceTime, distinctUntilChanged,
  switchMap, map, filter, catchError } from 'rxjs/operators';

const input = document.getElementById('search');

fromEvent(input, 'input').pipe(
  map(() => input.value.trim()),    // 1. Obtener valor
  debounceTime(400),                // 2. Esperar silencio
  distinctUntilChanged(),           // 3. Ignorar si no cambi\u00f3
  filter(term => term.length >= 2), // 4. Min 2 chars
  switchMap(term =>                 // 5. Cancelar anterior
    from(fetch('/api/search?q=' + term)
      .then(r => r.json())
    ).pipe(
      catchError(() => of([]))      // 6. Manejar error
    )
  )
).subscribe(results => {
  renderResults(results);
});`, [
        { tag: "declaracion", label: "", text: "Combina 6 operadores en cadena: <code>map</code> \u2192 <code>debounceTime</code> \u2192 <code>distinctUntilChanged</code> \u2192 <code>filter</code> \u2192 <code>switchMap</code> \u2192 <code>catchError</code>" },
        { tag: "entrada", label: "", text: "Eventos de <code>input</code> del DOM. Cada tecla genera un evento." },
        { tag: "salida", label: "", text: "Resultados de la API. Solo se hace 1 request por b\u00fasqueda efectiva (no por cada tecla)." },
        { tag: "clave", label: "", text: "<code>switchMap</code> es CLAVE: si el usuario escribe \"an\" y luego \"ana\", el request de \"an\" se <strong>CANCELA</strong> autom\u00e1ticamente. Solo el de \"ana\" llega." },
      ])}
    `)}

    ${card("🔄 Patrón: Polling (Consulta Periódica)", `
      ${concept(`
        Consultar un endpoint periódicamente usando <code>interval</code> + <code>switchMap</code>.<br>
        switchMap cancela el request anterior si aún no terminó cuando llega el nuevo tick.
      `)}
      <div class="controls">
        <button class="btn btn-primary" id="btn-poll-start">Iniciar Polling (cada 2s)</button>
        <button class="btn btn-danger" id="btn-poll-stop">Detener</button>
        <button class="btn btn-secondary" id="btn-clear2">Limpiar</button>
      </div>
      <div class="output" id="output2"></div>
      ${codePanel("pat-polling", `import { interval, Subject, from } from 'rxjs';
import { switchMap, takeUntil, startWith,
         catchError } from 'rxjs/operators';

const stop$ = new Subject<void>();

// Polling cada 5 segundos
interval(5000).pipe(
  startWith(0), // Ejecutar inmediatamente
  takeUntil(stop$), // Parar cuando stop$ emita
  switchMap(() =>
    from(fetch('/api/data').then(r => r.json()))
    .pipe(catchError(() => of(null)))
  )
).subscribe(data => {
  if (data) updateUI(data);
});

// Para detener el polling:
stop$.next();
stop$.complete();`, [
        { tag: "declaracion", label: "", text: "<code>interval(ms)</code> + <code>startWith(0)</code> + <code>switchMap</code> + <code>takeUntil</code>" },
        { tag: "entrada", label: "", text: "<code>interval</code> genera ticks peri\u00f3dicos. <code>startWith(0)</code> hace que el primer request se ejecute inmediatamente." },
        { tag: "salida", label: "", text: "Datos frescos del API cada N segundos. Si un request tarda m\u00e1s que el intervalo, <code>switchMap</code> lo cancela." },
        { tag: "teardown", label: "", text: "<code>takeUntil(stop$)</code> para detener. Llamar <code>stop$.next()</code> cuando ya no se necesite el polling (ej: al salir de la vista)." },
        { tag: "clave", label: "", text: "<code>switchMap</code> evita requests acumulados si el server es lento. Solo hay UN request activo a la vez." },
      ])}
    `)}

    ${card("💾 Patrón: Cache Reactivo con shareReplay", `
      ${concept(`
        <strong>shareReplay(n)</strong>: Comparte la ejecución entre múltiples suscriptores
        y cachea los últimos n valores para nuevos suscriptores.<br>
        → Sin shareReplay: cada suscripción hace su propio HTTP request.<br>
        → Con shareReplay: la primera suscripción hace el request, las demás reciben el cache.
      `, true)}
      <div class="controls">
        <button class="btn btn-primary" id="btn-no-cache">Sin cache (2 subs = 2 requests)</button>
        <button class="btn btn-primary" id="btn-cache">Con shareReplay (2 subs = 1 request)</button>
        <button class="btn btn-secondary" id="btn-clear3">Limpiar</button>
      </div>
      <div class="output" id="output3"></div>
      ${codePanel("pat-cache", `import { from } from 'rxjs';
import { shareReplay, tap, catchError } from 'rxjs/operators';

// SIN shareReplay:
const noCache$ = from(
  fetch('/api/users').then(r => r.json())
);
noCache$.subscribe(); // fetch #1
noCache$.subscribe(); // fetch #2 (duplicado!)

// CON shareReplay:
const cached$ = from(
  fetch('/api/users').then(r => r.json())
).pipe(
  shareReplay(1) // cachea el \u00faltimo valor
);
cached$.subscribe(); // fetch #1
cached$.subscribe(); // \u00a1Del cache! (sin fetch)

// Incluso suscriptores futuros
// reciben del cache:setTimeout(() => {
  cached$.subscribe(); // del cache
}, 5000);`, [
        { tag: "declaracion", label: "", text: "<code>shareReplay(bufferSize)</code><br>Comparte la ejecuci\u00f3n y cachea los \u00faltimos <code>bufferSize</code> valores." },
        { tag: "entrada", label: "", text: "<code>bufferSize</code>: cu\u00e1ntos valores cachear (normalmente 1 para HTTP)." },
        { tag: "salida", label: "", text: "Primera suscripci\u00f3n: ejecuta el Observable fuente. Siguientes: reciben el cache inmediatamente sin re-ejecutar." },
        { tag: "clave", label: "", text: "Convierte Cold en Hot con cache. Perfecto para datos que se piden muchas veces: config, usuario logueado, cat\u00e1logos. Evita requests duplicados." },
      ])}
    `)}

    ${card("📊 Patrón: Estado Reactivo con BehaviorSubject", `
      ${concept(`
        Usar un <code>BehaviorSubject</code> como store de estado reactivo.<br>
        Los componentes se suscriben y reaccionan automáticamente a los cambios.
      `)}
      <div class="controls">
        <button class="btn btn-primary" id="btn-inc">Incrementar</button>
        <button class="btn btn-primary" id="btn-dec">Decrementar</button>
        <button class="btn btn-primary" id="btn-reset">Reset</button>
        <button class="btn btn-secondary" id="btn-clear4">Limpiar</button>
      </div>
      <div class="output" id="output4"></div>
      ${codePanel("pat-state", `import { BehaviorSubject } from 'rxjs';
import { map, distinctUntilChanged } from 'rxjs/operators';

// Store simple con BehaviorSubject
interface AppState {
  count: number;
  user: string | null;
}

const state$ = new BehaviorSubject<AppState>({
  count: 0, user: null
});

// Selector: solo escuchar cambios del count
const count$ = state$.pipe(
  map(s => s.count),
  distinctUntilChanged()
);

// Actualizar estado
function increment() {
  const current = state$.getValue();
  state$.next({ ...current, count: current.count + 1 });
}

// UI reacciona autom\u00e1ticamente
count$.subscribe(c => {
  document.getElementById('counter').textContent = String(c);
});`, [
        { tag: "declaracion", label: "", text: "<code>new BehaviorSubject&lt;Estado&gt;(valorInicial)</code><br>Funciona como un mini-store reactivo (como Redux/NgRx simplificado)." },
        { tag: "entrada", label: "", text: "<code>.next(nuevoEstado)</code> para actualizar.<br><code>.getValue()</code> para leer el estado actual sincr\u00f3nicamente." },
        { tag: "salida", label: "", text: "Todos los suscriptores reciben el nuevo estado autom\u00e1ticamente. Usa <code>map</code> + <code>distinctUntilChanged</code> como \"selectores\"." },
        { tag: "clave", label: "", text: "Patr\u00f3n usado en Angular Services, React Context, y cualquier framework. <code>distinctUntilChanged</code> evita re-renders innecesarios." },
      ])}
    `)}
  `);

  // ═══ PATRÓN 1: Búsqueda con Debounce ═══
  const searchInput = document.getElementById("input-search") as HTMLInputElement;
  if (searchInput) {
    addLine("output1", "Escribe para buscar... (debounce 400ms, min 2 chars)", "info");

    trackSub(
      fromEvent(searchInput, "input").pipe(
        // 1. Obtener el valor del input
        map(() => searchInput.value.trim()),
        // 2. Esperar 400ms de silencio
        debounceTime(400),
        // 3. Ignorar si no cambió
        distinctUntilChanged(),
        // 4. Log del valor que pasó los filtros
        tap((term) => {
          if (term.length < 2) {
            addLine("output1", `"${term}" — ignorado (min 2 caracteres)`, "info");
          } else {
            addLine("output1", `🔍 Buscando "${term}"...`, "info");
          }
        }),
        // 5. Filtrar textos cortos
        filter((term) => term.length >= 2),
        // 6. switchMap: cancela request anterior, inicia nuevo
        switchMap((term) =>
          from(
            fetch(`http://localhost:3000/api/users/search?q=${encodeURIComponent(term)}`)
              .then((r) => r.json())
          ).pipe(
            catchError(() => of([]))
          )
        )
      ).subscribe((users: any[]) => {
        if (users.length === 0) {
          addLine("output1", "  Sin resultados", "info");
        } else {
          users.forEach((u: any) =>
            addLine("output1", `  ✅ ${u.nombre} — ${u.email} (${u.ciudad})`, "next")
          );
        }
      })
    );
  }

  // ═══ PATRÓN 2: Polling ═══
  const stopPolling$ = new Subject<void>();

  document.getElementById("btn-poll-start")!.addEventListener("click", () => {
    clearOutput("output2");
    addLine("output2", "Polling /api/random cada 2 segundos...", "info");

    trackSub(
      interval(2000).pipe(
        startWith(0), // Emitir inmediatamente la primera vez
        takeUntil(stopPolling$),
        switchMap(() =>
          from(
            fetch("http://localhost:3000/api/random").then((r) => r.json())
          ).pipe(
            catchError(() => of({ valor: "error", timestamp: new Date().toISOString() }))
          )
        )
      ).subscribe((data: any) => {
        addLine("output2", `Valor: ${data.valor} — ${data.timestamp}`, "next");
      })
    );
  });

  document.getElementById("btn-poll-stop")!.addEventListener("click", () => {
    stopPolling$.next();
    addLine("output2", "🛑 Polling detenido", "error");
  });

  // ═══ PATRÓN 3: Cache con shareReplay ═══
  document.getElementById("btn-no-cache")!.addEventListener("click", () => {
    clearOutput("output3");
    addLine("output3", "SIN cache — cada suscripción hace su propio fetch:", "info");

    const sinCache$ = from(
      fetch("http://localhost:3000/api/users").then((r) => r.json())
    ).pipe(
      tap(() => addLine("output3", "  📡 Fetch ejecutado!", "info")),
      catchError(() => of([]))
    );

    addLine("output3", "--- Sub A se suscribe ---", "info");
    trackSub(sinCache$.subscribe((u: any[]) =>
      addLine("output3", `  Sub A: ${u.length} usuarios`, "next")
    ));

    addLine("output3", "--- Sub B se suscribe ---", "info");
    trackSub(sinCache$.subscribe((u: any[]) =>
      addLine("output3", `  Sub B: ${u.length} usuarios`, "next")
    ));

    addLine("output3", "💡 Se hicieron 2 fetch (uno por suscripción)", "info");
  });

  document.getElementById("btn-cache")!.addEventListener("click", () => {
    clearOutput("output3");
    addLine("output3", "CON shareReplay(1) — una sola ejecución, resultado cacheado:", "info");

    const conCache$ = from(
      fetch("http://localhost:3000/api/users").then((r) => r.json())
    ).pipe(
      tap(() => addLine("output3", "  📡 Fetch ejecutado!", "info")),
      catchError(() => of([])),
      // 🔑 shareReplay(1) cachea el último valor y lo comparte
      shareReplay(1)
    );

    addLine("output3", "--- Sub A se suscribe ---", "info");
    trackSub(conCache$.subscribe((u: any[]) =>
      addLine("output3", `  Sub A: ${u.length} usuarios`, "next")
    ));

    setTimeout(() => {
      addLine("output3", "--- Sub B se suscribe (500ms después) ---", "info");
      trackSub(conCache$.subscribe((u: any[]) =>
        addLine("output3", `  Sub B: ${u.length} usuarios (del cache)`, "next")
      ));
      addLine("output3", "💡 Solo se hizo 1 fetch. Sub B recibió del cache.", "info");
    }, 500);
  });

  // ═══ PATRÓN 4: Estado Reactivo ═══
  const counter$ = new BehaviorSubject<number>(0);

  // Vista reactiva: se actualiza automáticamente
  trackSub(
    counter$.subscribe((count) => {
      addLine("output4", `Contador: ${count}`, "next");
    })
  );

  document.getElementById("btn-inc")!.addEventListener("click", () => {
    counter$.next(counter$.getValue() + 1);
  });

  document.getElementById("btn-dec")!.addEventListener("click", () => {
    counter$.next(counter$.getValue() - 1);
  });

  document.getElementById("btn-reset")!.addEventListener("click", () => {
    counter$.next(0);
    addLine("output4", "🔄 Reset a 0", "info");
  });

  // Limpiar
  document.getElementById("btn-clear2")!.addEventListener("click", () => clearOutput("output2"));
  document.getElementById("btn-clear3")!.addEventListener("click", () => clearOutput("output3"));
  document.getElementById("btn-clear4")!.addEventListener("click", () => clearOutput("output4"));

  setupCodeToggles();
}
