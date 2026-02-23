import { Component, OnDestroy, ElementRef, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription, from, interval, fromEvent, Subject } from 'rxjs';
import { filter, take, takeUntil, first, last, skip, debounceTime, throttleTime, distinctUntilChanged, map } from 'rxjs/operators';

@Component({
  selector: 'app-operators-filter',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page">
      <h1>3️⃣ Operadores de Filtrado</h1>
      <p class="description">
        Estos operadores controlan <strong>qué valores pasan</strong> y cuáles se descartan del stream.
      </p>

      <!-- filter -->
      <section class="demo-section">
        <h2>filter() — Filtrar por condición</h2>
        <p class="concept">Como <code>Array.filter()</code>. Solo deja pasar valores que cumplan la condición.</p>
        <button (click)="demoFilter()">▶ filter: solo números pares</button>
        <div class="log-box">
          @for (log of logsFilter; track $index) {
            <div class="log-entry" [class]="log.type">{{ log.text }}</div>
          }
        </div>
      </section>

      <!-- take / first / last -->
      <section class="demo-section">
        <h2>take(), first(), last() — Limitar emisiones</h2>
        <p class="concept">
          <code>take(n)</code> toma los primeros N valores y completa.
          <code>first()</code> solo el primero. <code>last()</code> solo el último.
        </p>
        <button (click)="demoTake()">▶ take(3)</button>
        <button (click)="demoFirst()">▶ first()</button>
        <button (click)="demoLast()">▶ last()</button>
        <div class="log-box">
          @for (log of logsTake; track $index) {
            <div class="log-entry" [class]="log.type">{{ log.text }}</div>
          }
        </div>
      </section>

      <!-- skip -->
      <section class="demo-section">
        <h2>skip() — Saltar emisiones iniciales</h2>
        <p class="concept"><code>skip(n)</code> ignora los primeros N valores.</p>
        <button (click)="demoSkip()">▶ skip(3) de [10,20,30,40,50]</button>
        <div class="log-box">
          @for (log of logsSkip; track $index) {
            <div class="log-entry" [class]="log.type">{{ log.text }}</div>
          }
        </div>
      </section>

      <!-- debounceTime -->
      <section class="demo-section highlight">
        <h2>debounceTime() — ⭐ Esperar pausa en emisiones</h2>
        <p class="concept">
          Solo emite cuando pasan X ms sin nueva emisión. Esencial para búsquedas en tiempo real.
        </p>
        <input #debounceInput type="text" placeholder="Escribe aquí (debounce 500ms)..." class="demo-input" />
        <div class="log-box">
          @for (log of logsDebounce; track $index) {
            <div class="log-entry" [class]="log.type">{{ log.text }}</div>
          }
        </div>
      </section>

      <!-- throttleTime -->
      <section class="demo-section">
        <h2>throttleTime() — Limitar frecuencia</h2>
        <p class="concept">
          Emite el primer valor y luego ignora durante X ms. Ideal para scroll, resize, clicks rápidos.
        </p>
        <button #throttleBtn class="throttle-btn">🖱️ Click rápido aquí (throttle 1000ms)</button>
        <div class="log-box">
          @for (log of logsThrottle; track $index) {
            <div class="log-entry" [class]="log.type">{{ log.text }}</div>
          }
        </div>
      </section>

      <!-- distinctUntilChanged -->
      <section class="demo-section">
        <h2>distinctUntilChanged() — Solo si cambia el valor</h2>
        <p class="concept">Ignora emisiones consecutivas duplicadas. Muy usado con <code>debounceTime</code>.</p>
        <button (click)="demoDistinct()">▶ [1,1,2,2,3,1,1,3] con distinctUntilChanged</button>
        <div class="log-box">
          @for (log of logsDistinct; track $index) {
            <div class="log-entry" [class]="log.type">{{ log.text }}</div>
          }
        </div>
      </section>

      <section class="demo-section tip">
        <h2>💡 Combinación clásica para búsquedas</h2>
        <pre class="code-block">inputControl.valueChanges.pipe(
  debounceTime(300),
  distinctUntilChanged(),
  filter(term => term.length >= 2),
  switchMap(term => this.apiService.search(term))
)</pre>
      </section>
    </div>
  `,
  styles: [`
    .page { max-width: 900px; margin: 0 auto; }
    h1 { color: #1a1a2e; border-bottom: 3px solid #e94560; padding-bottom: 10px; }
    .description { color: #555; line-height: 1.6; margin-bottom: 24px; }
    .demo-section {
      background: #fff; border-radius: 10px; padding: 20px; margin-bottom: 20px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.06);
    }
    .demo-section.highlight { border-left: 4px solid #e94560; }
    .demo-section h2 { color: #0f3460; font-size: 1.1rem; margin-top: 0; }
    .concept { color: #666; font-size: 0.9rem; margin-bottom: 12px; }
    code { background: #263238; color: #80cbc4; padding: 2px 6px; border-radius: 4px; font-size: 0.85rem; }
    button {
      background: #e94560; color: #fff; border: none; padding: 8px 18px;
      border-radius: 6px; cursor: pointer; font-size: 0.85rem; margin-right: 8px; transition: background 0.2s;
    }
    button:hover { background: #c73550; }
    .throttle-btn { background: #7c4dff; padding: 12px 24px; font-size: 1rem; }
    .throttle-btn:hover { background: #651fff; }
    .demo-input {
      width: 100%; padding: 10px; border: 2px solid #ddd; border-radius: 6px;
      font-size: 1rem; outline: none; transition: border-color 0.2s;
    }
    .demo-input:focus { border-color: #e94560; }
    .log-box {
      background: #1a1a2e; color: #eee; padding: 12px; border-radius: 6px;
      margin-top: 12px; max-height: 200px; overflow-y: auto; font-family: monospace; font-size: 0.82rem;
    }
    .log-entry { padding: 2px 0; }
    .log-entry.next { color: #4fc3f7; }
    .log-entry.complete { color: #66bb6a; }
    .log-entry.info { color: #ffb74d; }
    .log-entry.filtered { color: #ef9a9a; }
    .tip { background: #e8f5e9; border-left: 4px solid #43a047; }
    .tip h2 { color: #2e7d32; }
    .code-block {
      background: #263238; color: #80cbc4; padding: 16px; border-radius: 6px;
      font-size: 0.85rem; overflow-x: auto; line-height: 1.6;
    }
  `]
})
export class OperatorsFilterComponent implements AfterViewInit, OnDestroy {
  @ViewChild('debounceInput') debounceInput!: ElementRef<HTMLInputElement>;
  @ViewChild('throttleBtn') throttleBtn!: ElementRef<HTMLButtonElement>;

  logsFilter: { text: string; type: string }[] = [];
  logsTake: { text: string; type: string }[] = [];
  logsSkip: { text: string; type: string }[] = [];
  logsDebounce: { text: string; type: string }[] = [];
  logsThrottle: { text: string; type: string }[] = [];
  logsDistinct: { text: string; type: string }[] = [];

  private subs: Subscription[] = [];

  ngAfterViewInit(): void {
    // debounceTime demo
    const debounceSub = fromEvent(this.debounceInput.nativeElement, 'input').pipe(
      map((e: Event) => (e.target as HTMLInputElement).value),
      debounceTime(500),
      distinctUntilChanged()
    ).subscribe(val => {
      this.logsDebounce.push({ text: `next → "${val}" (después de 500ms sin teclear)`, type: 'next' });
    });
    this.subs.push(debounceSub);

    // throttleTime demo
    let clickCount = 0;
    const throttleSub = fromEvent(this.throttleBtn.nativeElement, 'click').pipe(
      throttleTime(1000)
    ).subscribe(() => {
      clickCount++;
      this.logsThrottle.push({ text: `next → Click #${clickCount} procesado (siguiente en 1s)`, type: 'next' });
    });
    this.subs.push(throttleSub);
  }

  demoFilter(): void {
    this.logsFilter = [];
    from([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]).pipe(
      filter(n => {
        const pasa = n % 2 === 0;
        if (!pasa) this.logsFilter.push({ text: `  filtrado ✕ ${n} (impar)`, type: 'filtered' });
        return pasa;
      })
    ).subscribe({
      next: (n) => this.logsFilter.push({ text: `next → ${n} ✓ (par)`, type: 'next' }),
      complete: () => this.logsFilter.push({ text: '✅ complete', type: 'complete' }),
    });
  }

  demoTake(): void {
    this.logsTake = [{ text: 'take(3) de [10,20,30,40,50]:', type: 'info' }];
    from([10, 20, 30, 40, 50]).pipe(take(3)).subscribe({
      next: (v) => this.logsTake.push({ text: `next → ${v}`, type: 'next' }),
      complete: () => this.logsTake.push({ text: '✅ complete — se detuvo tras 3 emisiones', type: 'complete' }),
    });
  }

  demoFirst(): void {
    this.logsTake = [{ text: 'first() de [10,20,30,40,50]:', type: 'info' }];
    from([10, 20, 30, 40, 50]).pipe(first()).subscribe({
      next: (v) => this.logsTake.push({ text: `next → ${v}`, type: 'next' }),
      complete: () => this.logsTake.push({ text: '✅ complete — solo el primero', type: 'complete' }),
    });
  }

  demoLast(): void {
    this.logsTake = [{ text: 'last() de [10,20,30,40,50]:', type: 'info' }];
    from([10, 20, 30, 40, 50]).pipe(last()).subscribe({
      next: (v) => this.logsTake.push({ text: `next → ${v}`, type: 'next' }),
      complete: () => this.logsTake.push({ text: '✅ complete — solo el último', type: 'complete' }),
    });
  }

  demoSkip(): void {
    this.logsSkip = [{ text: 'skip(3) de [10,20,30,40,50]:', type: 'info' }];
    from([10, 20, 30, 40, 50]).pipe(skip(3)).subscribe({
      next: (v) => this.logsSkip.push({ text: `next → ${v}`, type: 'next' }),
      complete: () => this.logsSkip.push({ text: '✅ complete — se saltaron los primeros 3', type: 'complete' }),
    });
  }

  demoDistinct(): void {
    this.logsDistinct = [{ text: 'Entrada: [1, 1, 2, 2, 3, 1, 1, 3]', type: 'info' }];
    from([1, 1, 2, 2, 3, 1, 1, 3]).pipe(
      distinctUntilChanged()
    ).subscribe({
      next: (v) => this.logsDistinct.push({ text: `next → ${v} (cambió respecto al anterior)`, type: 'next' }),
      complete: () => this.logsDistinct.push({ text: '✅ complete — solo 5 de 8 pasaron', type: 'complete' }),
    });
  }

  ngOnDestroy(): void {
    this.subs.forEach(s => s.unsubscribe());
  }
}
