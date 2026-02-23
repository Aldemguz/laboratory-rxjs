import { Component, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription, forkJoin, combineLatest, merge, concat, of, timer, zip, interval } from 'rxjs';
import { map, take, delay } from 'rxjs/operators';
import { UsuariosService } from '../../services/usuarios.service';
import { ProductosService } from '../../services/productos.service';

@Component({
  selector: 'app-combination',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page">
      <h1>4️⃣ Operadores de Combinación</h1>
      <p class="description">
        Permiten combinar <strong>múltiples Observables</strong> en uno solo, cada uno con un comportamiento distinto.
      </p>

      <!-- forkJoin -->
      <section class="demo-section highlight">
        <h2>forkJoin() — ⭐ Esperar a que TODOS completen</h2>
        <p class="concept">
          Equivalente a <code>Promise.all()</code>. Espera a que todos los observables completen y emite
          el último valor de cada uno como array/objeto.
        </p>
        <button (click)="demoForkJoin()">▶ forkJoin: usuarios + productos</button>
        <div class="log-box">
          @for (log of logsForkJoin; track $index) {
            <div class="log-entry" [class]="log.type">{{ log.text }}</div>
          }
        </div>
      </section>

      <!-- combineLatest -->
      <section class="demo-section highlight">
        <h2>combineLatest() — ⭐ Último valor de cada uno</h2>
        <p class="concept">
          Emite cuando <strong>cualquiera</strong> emite, combinando el último valor de todos.
          Requiere que todos hayan emitido al menos una vez.
        </p>
        <button (click)="demoCombineLatest()">▶ combineLatest: 2 timers</button>
        <div class="log-box">
          @for (log of logsCombineLatest; track $index) {
            <div class="log-entry" [class]="log.type">{{ log.text }}</div>
          }
        </div>
      </section>

      <!-- merge -->
      <section class="demo-section">
        <h2>merge() — Combinar en paralelo (intercalar)</h2>
        <p class="concept">
          Los valores de todos los observables se intercalan en el orden en que llegan.
          No espera a que ninguno complete.
        </p>
        <button (click)="demoMerge()">▶ merge: stream A (rápido) + B (lento)</button>
        <div class="log-box">
          @for (log of logsMerge; track $index) {
            <div class="log-entry" [class]="log.type">{{ log.text }}</div>
          }
        </div>
      </section>

      <!-- concat -->
      <section class="demo-section">
        <h2>concat() — En secuencia (uno tras otro)</h2>
        <p class="concept">
          Espera a que el primero complete antes de suscribirse al segundo, y así sucesivamente.
        </p>
        <button (click)="demoConcat()">▶ concat: primero A, luego B</button>
        <div class="log-box">
          @for (log of logsConcat; track $index) {
            <div class="log-entry" [class]="log.type">{{ log.text }}</div>
          }
        </div>
      </section>

      <!-- zip -->
      <section class="demo-section">
        <h2>zip() — Emparejar por índice</h2>
        <p class="concept">
          Combina el valor N de cada observable. Solo emite cuando TODOS tienen un valor N disponible.
        </p>
        <button (click)="demoZip()">▶ zip: nombres + ciudades</button>
        <div class="log-box">
          @for (log of logsZip; track $index) {
            <div class="log-entry" [class]="log.type">{{ log.text }}</div>
          }
        </div>
      </section>

      <section class="demo-section tip">
        <h2>💡 ¿Cuándo usar cuál?</h2>
        <table class="comparison-table">
          <thead>
            <tr><th>Operador</th><th>Emite cuando</th><th>Caso de uso</th></tr>
          </thead>
          <tbody>
            <tr><td><code>forkJoin</code></td><td>Todos completan</td><td>Cargar datos iniciales de múltiples APIs</td></tr>
            <tr><td><code>combineLatest</code></td><td>Cualquiera emite</td><td>Filtros reactivos, dependencias entre inputs</td></tr>
            <tr><td><code>merge</code></td><td>Cualquiera emite</td><td>Unir múltiples fuentes de eventos</td></tr>
            <tr><td><code>concat</code></td><td>En secuencia</td><td>Ejecutar operaciones en orden garantizado</td></tr>
            <tr><td><code>zip</code></td><td>Todos tienen valor N</td><td>Emparejar datos de fuentes distintas</td></tr>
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
    .log-box {
      background: #1a1a2e; color: #eee; padding: 12px; border-radius: 6px;
      margin-top: 12px; max-height: 200px; overflow-y: auto; font-family: monospace; font-size: 0.82rem;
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
export class CombinationComponent implements OnDestroy {
  logsForkJoin: { text: string; type: string }[] = [];
  logsCombineLatest: { text: string; type: string }[] = [];
  logsMerge: { text: string; type: string }[] = [];
  logsConcat: { text: string; type: string }[] = [];
  logsZip: { text: string; type: string }[] = [];

  private subs: Subscription[] = [];

  constructor(
    private usuariosService: UsuariosService,
    private productosService: ProductosService
  ) {}

  demoForkJoin(): void {
    this.logsForkJoin = [{ text: '⏳ Esperando a que usuarios Y productos completen...', type: 'info' }];
    const sub = forkJoin({
      usuarios: this.usuariosService.getAll(),
      productos: this.productosService.getAll()
    }).subscribe({
      next: ({ usuarios, productos }) => {
        this.logsForkJoin.push({ text: `next → ${usuarios.length} usuarios cargados`, type: 'next' });
        this.logsForkJoin.push({ text: `next → ${productos.length} productos cargados`, type: 'next' });
        this.logsForkJoin.push({ text: `Ambos listos al mismo tiempo (como Promise.all)`, type: 'info' });
      },
      complete: () => this.logsForkJoin.push({ text: '✅ complete', type: 'complete' }),
    });
    this.subs.push(sub);
  }

  demoCombineLatest(): void {
    this.logsCombineLatest = [{ text: '⏳ Timer A cada 1s (×3), Timer B cada 1.5s (×3)...', type: 'info' }];
    const timerA$ = interval(1000).pipe(take(3), map(v => `A-${v}`));
    const timerB$ = interval(1500).pipe(take(3), map(v => `B-${v}`));
    const sub = combineLatest([timerA$, timerB$]).subscribe({
      next: ([a, b]) => this.logsCombineLatest.push({
        text: `next → [${a}, ${b}]`, type: 'next'
      }),
      complete: () => this.logsCombineLatest.push({ text: '✅ complete', type: 'complete' }),
    });
    this.subs.push(sub);
  }

  demoMerge(): void {
    this.logsMerge = [{ text: '⏳ Stream A (500ms × 3) + Stream B (800ms × 3) intercalados...', type: 'info' }];
    const a$ = interval(500).pipe(take(3), map(v => `A-${v}`));
    const b$ = interval(800).pipe(take(3), map(v => `B-${v}`));
    const sub = merge(a$, b$).subscribe({
      next: (val) => {
        const tipo = val.startsWith('A') ? 'next' : 'nextB';
        this.logsMerge.push({ text: `next → ${val}`, type: tipo });
      },
      complete: () => this.logsMerge.push({ text: '✅ complete — ambos terminaron', type: 'complete' }),
    });
    this.subs.push(sub);
  }

  demoConcat(): void {
    this.logsConcat = [{ text: '⏳ Primero se completa A, luego inicia B...', type: 'info' }];
    const a$ = of('A-1', 'A-2', 'A-3').pipe(delay(500));
    const b$ = of('B-1', 'B-2', 'B-3').pipe(delay(500));
    const sub = concat(a$, b$).subscribe({
      next: (val) => {
        const tipo = val.startsWith('A') ? 'next' : 'nextB';
        this.logsConcat.push({ text: `next → ${val}`, type: tipo });
      },
      complete: () => this.logsConcat.push({ text: '✅ complete — A terminó, luego B', type: 'complete' }),
    });
    this.subs.push(sub);
  }

  demoZip(): void {
    this.logsZip = [];
    const nombres$ = of('Ana', 'Pedro', 'Laura');
    const ciudades$ = of('Bogotá', 'Madrid', 'Santiago');
    const edades$ = of(28, 35, 42);
    const sub = zip(nombres$, ciudades$, edades$).subscribe({
      next: ([nombre, ciudad, edad]) => this.logsZip.push({
        text: `next → ${nombre} de ${ciudad}, ${edad} años`, type: 'next'
      }),
      complete: () => this.logsZip.push({ text: '✅ complete — emparejados por índice', type: 'complete' }),
    });
    this.subs.push(sub);
  }

  ngOnDestroy(): void {
    this.subs.forEach(s => s.unsubscribe());
  }
}
