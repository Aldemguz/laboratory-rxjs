import { Component, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, BehaviorSubject, ReplaySubject, AsyncSubject, Subscription } from 'rxjs';

@Component({
  selector: 'app-subjects',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page">
      <h1>5️⃣ Subjects</h1>
      <p class="description">
        Un <strong>Subject</strong> es un Observable que también es Observer: puedes emitir valores con
        <code>.next()</code> y suscribirte con <code>.subscribe()</code>. Es un puente entre código imperativo y reactivo.
      </p>

      <!-- Subject -->
      <section class="demo-section">
        <h2>Subject — Multicast básico</h2>
        <p class="concept">
          Los suscriptores solo reciben valores emitidos <strong>después</strong> de suscribirse.
          No reciben valores anteriores.
        </p>
        <button (click)="demoSubject()">▶ Demo Subject</button>
        <div class="log-box">
          @for (log of logsSubject; track $index) {
            <div class="log-entry" [class]="log.type">{{ log.text }}</div>
          }
        </div>
      </section>

      <!-- BehaviorSubject -->
      <section class="demo-section highlight">
        <h2>BehaviorSubject — ⭐ Siempre tiene un valor actual</h2>
        <p class="concept">
          Requiere un valor inicial. Los nuevos suscriptores reciben inmediatamente el <strong>último valor</strong>.
          El más usado en Angular para state management.
        </p>
        <div class="interactive-row">
          <input type="text" [(ngModel)]="behaviorInput" placeholder="Escribe un valor..." class="demo-input" />
          <button (click)="emitBehavior()">📤 Emitir</button>
          <button (click)="subscribeBehavior()" class="btn-secondary">👂 Nueva suscripción</button>
        </div>
        <p class="current-value">Valor actual: <strong>{{ currentBehaviorValue }}</strong></p>
        <div class="log-box">
          @for (log of logsBehavior; track $index) {
            <div class="log-entry" [class]="log.type">{{ log.text }}</div>
          }
        </div>
      </section>

      <!-- ReplaySubject -->
      <section class="demo-section">
        <h2>ReplaySubject — Repite N valores anteriores</h2>
        <p class="concept">
          <code>new ReplaySubject(n)</code> guarda los últimos N valores y los re-emite a nuevos suscriptores.
          Ideal para caché de eventos.
        </p>
        <button (click)="demoReplaySubject()">▶ Demo ReplaySubject(2)</button>
        <div class="log-box">
          @for (log of logsReplay; track $index) {
            <div class="log-entry" [class]="log.type">{{ log.text }}</div>
          }
        </div>
      </section>

      <!-- AsyncSubject -->
      <section class="demo-section">
        <h2>AsyncSubject — Solo emite al completar</h2>
        <p class="concept">
          Solo emite el <strong>último valor</strong> cuando se llama a <code>.complete()</code>.
          Útil para resultados de operaciones que solo importa el final.
        </p>
        <button (click)="demoAsyncSubject()">▶ Demo AsyncSubject</button>
        <div class="log-box">
          @for (log of logsAsync; track $index) {
            <div class="log-entry" [class]="log.type">{{ log.text }}</div>
          }
        </div>
      </section>

      <section class="demo-section tip">
        <h2>💡 ¿Cuándo usar cuál?</h2>
        <table class="comparison-table">
          <thead>
            <tr><th>Tipo</th><th>Valor inicial</th><th>Nuevos suscriptores reciben</th><th>Uso típico</th></tr>
          </thead>
          <tbody>
            <tr><td><code>Subject</code></td><td>No</td><td>Nada anterior</td><td>Event bus, multicast</td></tr>
            <tr><td><code>BehaviorSubject</code></td><td>Sí</td><td>Último valor</td><td>Estado, configuración</td></tr>
            <tr><td><code>ReplaySubject</code></td><td>No</td><td>Últimos N valores</td><td>Caché, historial</td></tr>
            <tr><td><code>AsyncSubject</code></td><td>No</td><td>Último al completar</td><td>Resultado final</td></tr>
          </tbody>
        </table>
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
    .btn-secondary { background: #0f3460; }
    .btn-secondary:hover { background: #16213e; }
    .interactive-row { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
    .demo-input {
      padding: 8px 12px; border: 2px solid #ddd; border-radius: 6px; font-size: 0.9rem; flex: 1; min-width: 200px;
    }
    .demo-input:focus { border-color: #e94560; outline: none; }
    .current-value { margin: 8px 0; font-size: 0.9rem; color: #333; }
    .log-box {
      background: #1a1a2e; color: #eee; padding: 12px; border-radius: 6px;
      margin-top: 12px; max-height: 250px; overflow-y: auto; font-family: monospace; font-size: 0.82rem;
    }
    .log-entry { padding: 2px 0; }
    .log-entry.next { color: #4fc3f7; }
    .log-entry.nextB { color: #ce93d8; }
    .log-entry.complete { color: #66bb6a; }
    .log-entry.info { color: #ffb74d; }
    .tip { background: #e8f5e9; border-left: 4px solid #43a047; }
    .tip h2 { color: #2e7d32; }
    .comparison-table { width: 100%; border-collapse: collapse; margin-top: 10px; }
    .comparison-table th, .comparison-table td {
      padding: 8px 12px; text-align: left; border-bottom: 1px solid #ddd; font-size: 0.85rem;
    }
    .comparison-table th { background: #f5f5f5; color: #333; }
  `]
})
export class SubjectsComponent implements OnDestroy {
  logsSubject: { text: string; type: string }[] = [];
  logsBehavior: { text: string; type: string }[] = [];
  logsReplay: { text: string; type: string }[] = [];
  logsAsync: { text: string; type: string }[] = [];

  behaviorInput = '';
  currentBehaviorValue = '(inicial)';
  private behavior$ = new BehaviorSubject<string>('(inicial)');
  private behaviorSubCount = 0;
  private subs: Subscription[] = [];

  constructor() {
    // Suscripción inicial al BehaviorSubject
    this.behaviorSubCount++;
    const sub = this.behavior$.subscribe(val => {
      this.currentBehaviorValue = val;
      this.logsBehavior.push({ text: `[Suscriptor 1] → ${val}`, type: 'next' });
    });
    this.subs.push(sub);
  }

  demoSubject(): void {
    this.logsSubject = [];
    const subject = new Subject<string>();

    subject.next('Valor ANTES de suscribirse');
    this.logsSubject.push({ text: 'Emitido "Valor ANTES de suscribirse" → nadie lo recibe', type: 'info' });

    this.logsSubject.push({ text: '--- Suscriptor A se suscribe ---', type: 'info' });
    subject.subscribe(val => this.logsSubject.push({ text: `[A] → ${val}`, type: 'next' }));

    subject.next('Hola a todos');

    this.logsSubject.push({ text: '--- Suscriptor B se suscribe ---', type: 'info' });
    subject.subscribe(val => this.logsSubject.push({ text: `[B] → ${val}`, type: 'nextB' }));

    subject.next('Segundo mensaje');
    subject.complete();
    this.logsSubject.push({ text: '✅ complete', type: 'complete' });
  }

  emitBehavior(): void {
    if (this.behaviorInput.trim()) {
      this.behavior$.next(this.behaviorInput.trim());
      this.behaviorInput = '';
    }
  }

  subscribeBehavior(): void {
    this.behaviorSubCount++;
    const num = this.behaviorSubCount;
    this.logsBehavior.push({ text: `--- Suscriptor ${num} se suscribe (recibe último valor) ---`, type: 'info' });
    const sub = this.behavior$.subscribe(val => {
      this.logsBehavior.push({ text: `[Suscriptor ${num}] → ${val}`, type: num % 2 === 0 ? 'nextB' : 'next' });
    });
    this.subs.push(sub);
  }

  demoReplaySubject(): void {
    this.logsReplay = [];
    const replay$ = new ReplaySubject<string>(2); // guarda últimos 2

    replay$.next('Mensaje 1');
    replay$.next('Mensaje 2');
    replay$.next('Mensaje 3');
    this.logsReplay.push({ text: 'Emitidos: "Mensaje 1", "Mensaje 2", "Mensaje 3"', type: 'info' });

    this.logsReplay.push({ text: '--- Suscriptor TARDÍO se suscribe (ReplaySubject(2)) ---', type: 'info' });
    replay$.subscribe(val =>
      this.logsReplay.push({ text: `[Tardío] → ${val}`, type: 'next' })
    );

    this.logsReplay.push({ text: '↑ Solo recibió los últimos 2 valores del buffer', type: 'info' });
    replay$.next('Mensaje 4');
    replay$.complete();
    this.logsReplay.push({ text: '✅ complete', type: 'complete' });
  }

  demoAsyncSubject(): void {
    this.logsAsync = [];
    const async$ = new AsyncSubject<string>();

    this.logsAsync.push({ text: '--- Suscriptor se suscribe ---', type: 'info' });
    async$.subscribe({
      next: val => this.logsAsync.push({ text: `next → ${val}`, type: 'next' }),
      complete: () => this.logsAsync.push({ text: '✅ complete', type: 'complete' }),
    });

    async$.next('Valor 1');
    this.logsAsync.push({ text: 'Emitido "Valor 1" → suscriptor NO lo recibe aún', type: 'info' });
    async$.next('Valor 2');
    this.logsAsync.push({ text: 'Emitido "Valor 2" → suscriptor NO lo recibe aún', type: 'info' });
    async$.next('Valor FINAL');
    this.logsAsync.push({ text: 'Emitido "Valor FINAL" → suscriptor NO lo recibe aún', type: 'info' });

    this.logsAsync.push({ text: '--- Llamando .complete() ---', type: 'info' });
    async$.complete();
    this.logsAsync.push({ text: '↑ Ahora sí: solo el ÚLTIMO valor fue entregado', type: 'info' });
  }

  ngOnDestroy(): void {
    this.subs.forEach(s => s.unsubscribe());
    this.behavior$.complete();
  }
}
