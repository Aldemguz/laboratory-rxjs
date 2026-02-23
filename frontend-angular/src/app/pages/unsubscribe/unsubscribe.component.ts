import { Component, OnInit, OnDestroy, DestroyRef, inject } from '@angular/core';
import { CommonModule, AsyncPipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject, interval, Observable, Subscription } from 'rxjs';
import { takeUntil, take, map } from 'rxjs/operators';
import { DemoService } from '../../services/demo.service';

@Component({
  selector: 'app-unsubscribe',
  standalone: true,
  imports: [CommonModule, AsyncPipe],
  template: `
    <div class="page">
      <h1>🧹 Unsubscribe Patterns</h1>
      <p class="description">
        Olvidar desuscribirse causa <strong>memory leaks</strong>. Angular y RxJS ofrecen
        varias estrategias. Aquí las comparamos todas.
      </p>

      <!-- Problema -->
      <section class="demo-section danger">
        <h2>❌ El problema: Memory Leak</h2>
        <p class="concept">
          Si un componente se destruye pero sus suscripciones siguen activas, el garbage collector
          no puede liberar la memoria. El Observable sigue emitiendo a un componente que ya no existe.
        </p>
        <pre class="code-block">// ❌ MAL — memory leak si el componente se destruye
ngOnInit() {{ '{' }}
  interval(1000).subscribe(val => this.counter = val);
  // Esta suscripción NUNCA se limpia
{{ '}' }}</pre>
      </section>

      <!-- Patrón 1: Manual unsubscribe -->
      <section class="demo-section">
        <h2>1️⃣ Unsubscribe manual en ngOnDestroy</h2>
        <p class="concept">
          Guardar la referencia de la suscripción y llamar <code>.unsubscribe()</code> en <code>ngOnDestroy</code>.
          Funciona, pero es verboso.
        </p>
        <pre class="code-block">private sub!: Subscription;

ngOnInit() {{ '{' }}
  this.sub = interval(1000).subscribe(val => ...);
{{ '}' }}

ngOnDestroy() {{ '{' }}
  this.sub.unsubscribe();  // limpieza manual
{{ '}' }}</pre>
        <button (click)="demoManual()">▶ Demo (se detiene en 5 emisiones)</button>
        <div class="log-box">
          @for (log of logsManual; track $index) {
            <div class="log-entry" [class]="log.type">{{ log.text }}</div>
          }
        </div>
      </section>

      <!-- Patrón 2: takeUntil -->
      <section class="demo-section highlight">
        <h2>2️⃣ takeUntil + Subject (Patrón recomendado clásico) ⭐</h2>
        <p class="concept">
          Un solo <code>Subject</code> controla TODAS las suscripciones del componente.
          Al destruirse, emitimos y todas se limpian automáticamente.
        </p>
        <pre class="code-block">private destroy$ = new Subject&lt;void&gt;();

ngOnInit() {{ '{' }}
  obs1$.pipe(takeUntil(this.destroy$)).subscribe(...);
  obs2$.pipe(takeUntil(this.destroy$)).subscribe(...);
{{ '}' }}

ngOnDestroy() {{ '{' }}
  this.destroy$.next();
  this.destroy$.complete();
{{ '}' }}</pre>
        <button (click)="demoTakeUntil()">▶ Demo takeUntil</button>
        <button (click)="triggerDestroy()" class="btn-stop">🛑 Simular destroy</button>
        <div class="log-box">
          @for (log of logsTakeUntil; track $index) {
            <div class="log-entry" [class]="log.type">{{ log.text }}</div>
          }
        </div>
      </section>

      <!-- Patrón 3: async pipe -->
      <section class="demo-section highlight">
        <h2>3️⃣ Async Pipe (El más limpio en templates) ⭐</h2>
        <p class="concept">
          El <code>| async</code> pipe se suscribe y desuscribe <strong>automáticamente</strong>.
          No necesitas ngOnDestroy. Es la forma preferida en Angular.
        </p>
        <pre class="code-block">// En el componente:
counter$ = interval(1000);

// En el template:
&lt;p&gt;Contador: {{ '{{ counter$ | async }}' }}&lt;/p&gt;</pre>
        <div class="async-demo">
          <p>Contador con async pipe: <strong class="counter">{{ counter$ | async }}</strong></p>
          <p>Valor random con async pipe:
            @if (random$ | async; as data) {
              <strong>{{ data.valor }}</strong> ({{ data.timestamp | date:'HH:mm:ss' }})
            } @else {
              <em>cargando...</em>
            }
          </p>
        </div>
      </section>

      <!-- Patrón 4: DestroyRef (Angular 16+) -->
      <section class="demo-section highlight">
        <h2>4️⃣ takeUntilDestroyed (Angular 16+) ⭐ Moderno</h2>
        <p class="concept">
          Angular 16+ incluye <code>takeUntilDestroyed()</code> que elimina la necesidad del Subject y ngOnDestroy.
          Se inyecta con <code>DestroyRef</code>.
        </p>
        <pre class="code-block">private destroyRef = inject(DestroyRef);

ngOnInit() {{ '{' }}
  interval(1000).pipe(
    takeUntilDestroyed(this.destroyRef)
  ).subscribe(val => ...);
  // Se limpia automáticamente al destruir el componente
{{ '}' }}</pre>
        <button (click)="demoDestroyRef()">▶ Demo takeUntilDestroyed</button>
        <div class="log-box">
          @for (log of logsDestroyRef; track $index) {
            <div class="log-entry" [class]="log.type">{{ log.text }}</div>
          }
        </div>
      </section>

      <!-- Comparación -->
      <section class="demo-section tip">
        <h2>💡 ¿Cuál usar?</h2>
        <table class="comparison-table">
          <thead>
            <tr><th>Patrón</th><th>Pros</th><th>Contras</th><th>Recomendado</th></tr>
          </thead>
          <tbody>
            <tr>
              <td><code>unsubscribe()</code></td>
              <td>Simple</td>
              <td>Verboso, fácil olvidar</td>
              <td>Solo para 1-2 subs</td>
            </tr>
            <tr>
              <td><code>takeUntil</code></td>
              <td>Un Subject para todo</td>
              <td>Boilerplate</td>
              <td>✅ Clásico</td>
            </tr>
            <tr>
              <td><code>async pipe</code></td>
              <td>Automático, limpio</td>
              <td>Solo en templates</td>
              <td>✅ Preferido</td>
            </tr>
            <tr>
              <td><code>takeUntilDestroyed</code></td>
              <td>Cero boilerplate</td>
              <td>Angular 16+</td>
              <td>✅ Moderno</td>
            </tr>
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
    .demo-section.danger { border-left: 4px solid #f44336; background: #fff5f5; }
    .demo-section h2 { color: #0f3460; font-size: 1.1rem; margin-top: 0; }
    .concept { color: #666; font-size: 0.9rem; margin-bottom: 12px; }
    code { background: #263238; color: #80cbc4; padding: 2px 6px; border-radius: 4px; font-size: 0.85rem; }
    button {
      background: #e94560; color: #fff; border: none; padding: 8px 18px;
      border-radius: 6px; cursor: pointer; font-size: 0.85rem; margin-right: 8px; transition: background 0.2s;
    }
    button:hover { background: #c73550; }
    .btn-stop { background: #f44336; }
    .code-block {
      background: #263238; color: #80cbc4; padding: 16px; border-radius: 6px;
      font-size: 0.85rem; overflow-x: auto; line-height: 1.6; margin: 12px 0;
    }
    .log-box {
      background: #1a1a2e; color: #eee; padding: 12px; border-radius: 6px;
      margin-top: 12px; max-height: 150px; overflow-y: auto; font-family: monospace; font-size: 0.82rem;
    }
    .log-entry { padding: 2px 0; }
    .log-entry.next { color: #4fc3f7; }
    .log-entry.success { color: #66bb6a; }
    .log-entry.info { color: #ffb74d; }
    .async-demo {
      background: #f8f9fa; padding: 16px; border-radius: 8px; margin: 12px 0;
    }
    .counter { font-size: 1.5rem; color: #e94560; }
    .tip { background: #e8f5e9; border-left: 4px solid #43a047; }
    .tip h2 { color: #2e7d32; }
    .comparison-table { width: 100%; border-collapse: collapse; margin-top: 10px; }
    .comparison-table th, .comparison-table td {
      padding: 8px 12px; text-align: left; border-bottom: 1px solid #ddd; font-size: 0.85rem;
    }
    .comparison-table th { background: #f5f5f5; }
  `]
})
export class UnsubscribeComponent implements OnInit, OnDestroy {
  // Logs
  logsManual: { text: string; type: string }[] = [];
  logsTakeUntil: { text: string; type: string }[] = [];
  logsDestroyRef: { text: string; type: string }[] = [];

  // Async pipe demos
  counter$ = interval(1000);
  random$!: Observable<{ valor: number; timestamp: string }>;

  // takeUntil demo
  private destroy$ = new Subject<void>();
  private manualSub: Subscription | null = null;
  private destroyRef = inject(DestroyRef);

  constructor(private demoService: DemoService) {
    this.random$ = this.demoService.getRandom();
  }

  ngOnInit(): void {}

  demoManual(): void {
    this.logsManual = [{ text: 'Suscripción manual con .unsubscribe() en take(5)', type: 'info' }];
    this.manualSub?.unsubscribe();
    this.manualSub = interval(500).pipe(take(5)).subscribe({
      next: (val) => this.logsManual.push({ text: `next → ${val}`, type: 'next' }),
      complete: () => this.logsManual.push({ text: '✅ complete — se desuscribió automáticamente (take)', type: 'success' }),
    });
  }

  demoTakeUntil(): void {
    this.logsTakeUntil = [{ text: 'interval(800) con takeUntil(destroy$)...', type: 'info' }];
    // Recrear subject si ya fue completado
    if (this.destroy$.closed) {
      this.destroy$ = new Subject<void>();
    }
    interval(800).pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (val) => this.logsTakeUntil.push({ text: `next → ${val}`, type: 'next' }),
      complete: () => this.logsTakeUntil.push({ text: '✅ complete — destroy$ emitió, suscripción terminada', type: 'success' }),
    });
  }

  triggerDestroy(): void {
    this.logsTakeUntil.push({ text: '🛑 destroy$.next() → simula destrucción del componente', type: 'info' });
    this.destroy$.next();
  }

  demoDestroyRef(): void {
    this.logsDestroyRef = [{ text: 'interval(600) con takeUntilDestroyed(destroyRef)...', type: 'info' }];
    this.logsDestroyRef.push({ text: 'Se limpiará automáticamente cuando el componente se destruya', type: 'info' });
    interval(600).pipe(
      take(8),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe({
      next: (val) => this.logsDestroyRef.push({ text: `next → ${val}`, type: 'next' }),
      complete: () => this.logsDestroyRef.push({ text: '✅ complete', type: 'success' }),
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.manualSub?.unsubscribe();
  }
}
