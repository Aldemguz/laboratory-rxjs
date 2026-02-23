import { Component, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Observable, of, from, interval, timer, Subscription, fromEvent } from 'rxjs';
import { take, map } from 'rxjs/operators';

@Component({
  selector: 'app-observables',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page">
      <h1>1️⃣ Observables — Fundamentos</h1>
      <p class="description">
        Un <strong>Observable</strong> es una colección lazy de valores que se emiten a lo largo del tiempo.
        Es el bloque fundamental de RxJS. Aquí veremos cómo crearlos y suscribirnos.
      </p>

      <!-- of() -->
      <section class="demo-section">
        <h2>of() — Emitir valores sincronos</h2>
        <p class="concept"><code>of(1, 2, 3)</code> emite cada valor y completa inmediatamente.</p>
        <button (click)="demoOf()">▶ Ejecutar of()</button>
        <div class="log-box">
          @for (log of logsOf; track $index) {
            <div class="log-entry" [class]="log.type">{{ log.text }}</div>
          }
        </div>
      </section>

      <!-- from() -->
      <section class="demo-section">
        <h2>from() — Convertir arrays, promesas, iterables</h2>
        <p class="concept"><code>from([10, 20, 30])</code> convierte un array en emisiones individuales.</p>
        <button (click)="demoFrom()">▶ Ejecutar from(array)</button>
        <button (click)="demoFromPromise()">▶ from(Promise)</button>
        <div class="log-box">
          @for (log of logsFrom; track $index) {
            <div class="log-entry" [class]="log.type">{{ log.text }}</div>
          }
        </div>
      </section>

      <!-- interval() -->
      <section class="demo-section">
        <h2>interval() — Emisiones cada X milisegundos</h2>
        <p class="concept"><code>interval(1000)</code> emite 0, 1, 2... cada segundo. Usamos <code>take(5)</code> para limitar.</p>
        <button (click)="demoInterval()" [disabled]="intervalRunning">▶ Ejecutar interval(1000)</button>
        @if (intervalRunning) {
          <span class="badge running">Ejecutando...</span>
        }
        <div class="log-box">
          @for (log of logsInterval; track $index) {
            <div class="log-entry" [class]="log.type">{{ log.text }}</div>
          }
        </div>
      </section>

      <!-- timer() -->
      <section class="demo-section">
        <h2>timer() — Delay inicial + intervalo opcional</h2>
        <p class="concept"><code>timer(2000, 1000)</code> espera 2s y luego emite cada 1s. <code>timer(3000)</code> emite una vez tras 3s.</p>
        <button (click)="demoTimer()">▶ timer(2000) — un solo valor</button>
        <div class="log-box">
          @for (log of logsTimer; track $index) {
            <div class="log-entry" [class]="log.type">{{ log.text }}</div>
          }
        </div>
      </section>

      <!-- new Observable() -->
      <section class="demo-section">
        <h2>new Observable() — Creación manual</h2>
        <p class="concept">Puedes crear un Observable personalizado con <code>new Observable(subscriber => ...)</code></p>
        <button (click)="demoCustom()">▶ Observable personalizado</button>
        <div class="log-box">
          @for (log of logsCustom; track $index) {
            <div class="log-entry" [class]="log.type">{{ log.text }}</div>
          }
        </div>
      </section>

      <section class="demo-section tip">
        <h2>💡 Puntos clave</h2>
        <ul>
          <li>Un Observable <strong>no hace nada</strong> hasta que alguien se suscribe (<code>.subscribe()</code>)</li>
          <li>Cada suscripción crea una ejecución independiente (cold observable)</li>
          <li>Siempre hay que desuscribirse para evitar memory leaks (excepto con observables que completan)</li>
          <li>El callback de subscribe recibe: <code>next</code>, <code>error</code>, <code>complete</code></li>
        </ul>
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
    .demo-section h2 { color: #0f3460; font-size: 1.1rem; margin-top: 0; }
    .concept { color: #666; font-size: 0.9rem; margin-bottom: 12px; }
    code { background: #263238; color: #80cbc4; padding: 2px 6px; border-radius: 4px; font-size: 0.85rem; }
    button {
      background: #e94560; color: #fff; border: none; padding: 8px 18px;
      border-radius: 6px; cursor: pointer; font-size: 0.85rem; margin-right: 8px;
      transition: background 0.2s;
    }
    button:hover { background: #c73550; }
    button:disabled { background: #999; cursor: not-allowed; }
    .log-box {
      background: #1a1a2e; color: #eee; padding: 12px; border-radius: 6px;
      margin-top: 12px; max-height: 200px; overflow-y: auto; font-family: monospace;
      font-size: 0.82rem; min-height: 40px;
    }
    .log-entry { padding: 2px 0; }
    .log-entry.next { color: #4fc3f7; }
    .log-entry.error { color: #ef5350; }
    .log-entry.complete { color: #66bb6a; }
    .log-entry.info { color: #ffb74d; }
    .badge { padding: 4px 10px; border-radius: 12px; font-size: 0.75rem; margin-left: 8px; }
    .badge.running { background: #fff3e0; color: #e65100; }
    .tip { background: #e8f5e9; border-left: 4px solid #43a047; }
    .tip h2 { color: #2e7d32; }
    .tip ul { padding-left: 20px; }
    .tip li { margin: 6px 0; color: #333; font-size: 0.9rem; }
  `]
})
export class ObservablesComponent implements OnDestroy {
  logsOf: { text: string; type: string }[] = [];
  logsFrom: { text: string; type: string }[] = [];
  logsInterval: { text: string; type: string }[] = [];
  logsTimer: { text: string; type: string }[] = [];
  logsCustom: { text: string; type: string }[] = [];
  intervalRunning = false;

  private subscriptions: Subscription[] = [];

  demoOf(): void {
    this.logsOf = [];
    of(1, 2, 3, 'hola', true).subscribe({
      next: (val) => this.logsOf.push({ text: `next → ${val}`, type: 'next' }),
      complete: () => this.logsOf.push({ text: '✅ complete — el observable terminó', type: 'complete' }),
    });
  }

  demoFrom(): void {
    this.logsFrom = [];
    const ciudades = ['Santander', 'Bogotá', 'Santiago', 'Madrid'];
    from(ciudades).subscribe({
      next: (val) => this.logsFrom.push({ text: `next → ${val}`, type: 'next' }),
      complete: () => this.logsFrom.push({ text: '✅ complete', type: 'complete' }),
    });
  }

  demoFromPromise(): void {
    this.logsFrom = [];
    this.logsFrom.push({ text: '⏳ Esperando promesa...', type: 'info' });
    const promise = new Promise<string>((resolve) =>
      setTimeout(() => resolve('¡Datos de la promesa!'), 1000)
    );
    from(promise).subscribe({
      next: (val) => this.logsFrom.push({ text: `next → ${val}`, type: 'next' }),
      complete: () => this.logsFrom.push({ text: '✅ complete', type: 'complete' }),
    });
  }

  demoInterval(): void {
    this.logsInterval = [];
    this.intervalRunning = true;
    const sub = interval(1000).pipe(take(5)).subscribe({
      next: (val) => this.logsInterval.push({ text: `next → ${val} (en ${val + 1}s)`, type: 'next' }),
      complete: () => {
        this.logsInterval.push({ text: '✅ complete — take(5) completó el observable', type: 'complete' });
        this.intervalRunning = false;
      },
    });
    this.subscriptions.push(sub);
  }

  demoTimer(): void {
    this.logsTimer = [];
    this.logsTimer.push({ text: '⏳ timer(2000) — esperando 2 segundos...', type: 'info' });
    const sub = timer(2000).subscribe({
      next: (val) => this.logsTimer.push({ text: `next → ${val}`, type: 'next' }),
      complete: () => this.logsTimer.push({ text: '✅ complete — timer emitió una vez y completó', type: 'complete' }),
    });
    this.subscriptions.push(sub);
  }

  demoCustom(): void {
    this.logsCustom = [];
    const miObservable = new Observable<string>((subscriber) => {
      subscriber.next('Primer valor');
      subscriber.next('Segundo valor');
      setTimeout(() => {
        subscriber.next('Tercer valor (async, 1s)');
        subscriber.complete();
      }, 1000);
    });

    this.logsCustom.push({ text: '⏳ Suscribiéndose al observable personalizado...', type: 'info' });
    const sub = miObservable.subscribe({
      next: (val) => this.logsCustom.push({ text: `next → ${val}`, type: 'next' }),
      complete: () => this.logsCustom.push({ text: '✅ complete', type: 'complete' }),
    });
    this.subscriptions.push(sub);
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((s) => s.unsubscribe());
  }
}
