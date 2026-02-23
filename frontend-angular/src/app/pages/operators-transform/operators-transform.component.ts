import { Component, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription, of, from, interval, Observable } from 'rxjs';
import { map, tap, scan, switchMap, mergeMap, concatMap, exhaustMap, take, delay } from 'rxjs/operators';
import { UsuariosService } from '../../services/usuarios.service';
import { ProductosService } from '../../services/productos.service';

@Component({
  selector: 'app-operators-transform',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page">
      <h1>2️⃣ Operadores de Transformación</h1>
      <p class="description">
        Los operadores de transformación modifican los valores emitidos por un Observable
        antes de que lleguen al suscriptor.
      </p>

      <!-- map -->
      <section class="demo-section">
        <h2>map() — Transformar cada valor</h2>
        <p class="concept">Como <code>Array.map()</code> pero para streams. Transforma cada emisión.</p>
        <button (click)="demoMap()">▶ map: precios × 1.16 (IVA)</button>
        <div class="log-box">
          @for (log of logsMap; track $index) {
            <div class="log-entry" [class]="log.type">{{ log.text }}</div>
          }
        </div>
      </section>

      <!-- tap -->
      <section class="demo-section">
        <h2>tap() — Efecto secundario sin modificar</h2>
        <p class="concept"><code>tap()</code> permite hacer logging, debugging o side-effects sin alterar el stream.</p>
        <button (click)="demoTap()">▶ tap: log + transformar usuarios</button>
        <div class="log-box">
          @for (log of logsTap; track $index) {
            <div class="log-entry" [class]="log.type">{{ log.text }}</div>
          }
        </div>
      </section>

      <!-- scan -->
      <section class="demo-section">
        <h2>scan() — Acumular valores (como reduce)</h2>
        <p class="concept"><code>scan()</code> es como <code>reduce</code> pero emite cada acumulación parcial. Ideal para contadores/totales.</p>
        <button (click)="demoScan()">▶ scan: suma acumulada</button>
        <div class="log-box">
          @for (log of logsScan; track $index) {
            <div class="log-entry" [class]="log.type">{{ log.text }}</div>
          }
        </div>
      </section>

      <!-- switchMap -->
      <section class="demo-section highlight">
        <h2>switchMap() — ⭐ Cancelar anterior, usar nuevo</h2>
        <p class="concept">
          Al recibir un nuevo valor, <strong>cancela</strong> la suscripción anterior y se suscribe a la nueva.
          Ideal para: búsquedas, navegación, clicks que disparan HTTP.
        </p>
        <button (click)="demoSwitchMap()">▶ switchMap: buscar usuario por ID</button>
        <div class="log-box">
          @for (log of logsSwitchMap; track $index) {
            <div class="log-entry" [class]="log.type">{{ log.text }}</div>
          }
        </div>
      </section>

      <!-- mergeMap -->
      <section class="demo-section">
        <h2>mergeMap() — Ejecutar todo en paralelo</h2>
        <p class="concept">
          A diferencia de switchMap, <strong>NO cancela</strong>. Todas las suscripciones internas corren en paralelo.
          Ideal para: guardar múltiples items, notificaciones.
        </p>
        <button (click)="demoMergeMap()">▶ mergeMap: obtener 3 usuarios en paralelo</button>
        <div class="log-box">
          @for (log of logsMergeMap; track $index) {
            <div class="log-entry" [class]="log.type">{{ log.text }}</div>
          }
        </div>
      </section>

      <!-- concatMap -->
      <section class="demo-section">
        <h2>concatMap() — Ejecutar en secuencia</h2>
        <p class="concept">
          Espera a que la suscripción anterior <strong>complete</strong> antes de iniciar la siguiente.
          Ideal para: operaciones que deben ir en orden (crear → actualizar → notificar).
        </p>
        <button (click)="demoConcatMap()">▶ concatMap: obtener usuarios uno tras otro</button>
        <div class="log-box">
          @for (log of logsConcatMap; track $index) {
            <div class="log-entry" [class]="log.type">{{ log.text }}</div>
          }
        </div>
      </section>

      <!-- Comparación -->
      <section class="demo-section tip">
        <h2>💡 ¿Cuándo usar cuál?</h2>
        <table class="comparison-table">
          <thead>
            <tr><th>Operador</th><th>Comportamiento</th><th>Caso de uso</th></tr>
          </thead>
          <tbody>
            <tr><td><code>switchMap</code></td><td>Cancela anterior</td><td>Búsquedas, autocomplete, navegación</td></tr>
            <tr><td><code>mergeMap</code></td><td>Paralelo (no cancela)</td><td>Guardar múltiples items, likes</td></tr>
            <tr><td><code>concatMap</code></td><td>En secuencia (cola)</td><td>Uploads en orden, transacciones</td></tr>
            <tr><td><code>exhaustMap</code></td><td>Ignora nuevos hasta completar</td><td>Submit de formulario (evitar doble click)</td></tr>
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
export class OperatorsTransformComponent implements OnDestroy {
  logsMap: { text: string; type: string }[] = [];
  logsTap: { text: string; type: string }[] = [];
  logsScan: { text: string; type: string }[] = [];
  logsSwitchMap: { text: string; type: string }[] = [];
  logsMergeMap: { text: string; type: string }[] = [];
  logsConcatMap: { text: string; type: string }[] = [];

  private subs: Subscription[] = [];

  constructor(
    private usuariosService: UsuariosService,
    private productosService: ProductosService
  ) {}

  demoMap(): void {
    this.logsMap = [];
    this.productosService.getAll().pipe(
      map(productos => productos.map(p => ({
        nombre: p.nombre,
        precioOriginal: p.precio,
        precioConIVA: +(p.precio * 1.16).toFixed(2)
      })))
    ).subscribe({
      next: (items) => items.forEach(item =>
        this.logsMap.push({ text: `${item.nombre}: $${item.precioOriginal} → $${item.precioConIVA} (+IVA)`, type: 'next' })
      ),
      complete: () => this.logsMap.push({ text: '✅ complete', type: 'complete' }),
    });
  }

  demoTap(): void {
    this.logsTap = [];
    this.usuariosService.getAll().pipe(
      tap(users => this.logsTap.push({ text: `[tap] Recibidos ${users.length} usuarios (sin modificar stream)`, type: 'info' })),
      map(users => users.map(u => u.nombre.toUpperCase()))
    ).subscribe({
      next: (nombres) => nombres.forEach(n =>
        this.logsTap.push({ text: `next → ${n}`, type: 'next' })
      ),
      complete: () => this.logsTap.push({ text: '✅ complete', type: 'complete' }),
    });
  }

  demoScan(): void {
    this.logsScan = [];
    const sub = from([10, 20, 30, 40, 50]).pipe(
      scan((acumulador, valor) => {
        return { suma: acumulador.suma + valor, count: acumulador.count + 1 };
      }, { suma: 0, count: 0 })
    ).subscribe({
      next: (acc) => this.logsScan.push({
        text: `next → Emisión #${acc.count}: suma acumulada = ${acc.suma}`,
        type: 'next'
      }),
      complete: () => this.logsScan.push({ text: '✅ complete', type: 'complete' }),
    });
    this.subs.push(sub);
  }

  demoSwitchMap(): void {
    this.logsSwitchMap = [];
    this.logsSwitchMap.push({ text: 'Emitiendo IDs: 1, 2, 3 con switchMap → solo el último (3) llega', type: 'info' });
    const sub = from([1, 2, 3]).pipe(
      switchMap(id => {
        this.logsSwitchMap.push({ text: `  → switchMap recibe ID=${id}, haciendo HTTP...`, type: 'info' });
        return this.usuariosService.getById(id);
      })
    ).subscribe({
      next: (user) => this.logsSwitchMap.push({ text: `next → ${user.nombre} (${user.email})`, type: 'next' }),
      complete: () => this.logsSwitchMap.push({ text: '✅ complete — solo el último ID fue procesado', type: 'complete' }),
    });
    this.subs.push(sub);
  }

  demoMergeMap(): void {
    this.logsMergeMap = [];
    this.logsMergeMap.push({ text: 'Emitiendo IDs: 1, 2, 3 con mergeMap → TODOS se ejecutan en paralelo', type: 'info' });
    const sub = from([1, 2, 3]).pipe(
      mergeMap(id => {
        this.logsMergeMap.push({ text: `  → mergeMap inicia HTTP para ID=${id}`, type: 'info' });
        return this.usuariosService.getById(id);
      })
    ).subscribe({
      next: (user) => this.logsMergeMap.push({ text: `next → ${user.nombre} (${user.email})`, type: 'next' }),
      complete: () => this.logsMergeMap.push({ text: '✅ complete — todos los HTTP completaron', type: 'complete' }),
    });
    this.subs.push(sub);
  }

  demoConcatMap(): void {
    this.logsConcatMap = [];
    this.logsConcatMap.push({ text: 'Emitiendo IDs: 1, 2, 3 con concatMap → EN SECUENCIA (espera que complete)', type: 'info' });
    const sub = from([1, 2, 3]).pipe(
      concatMap(id => {
        this.logsConcatMap.push({ text: `  → concatMap inicia HTTP para ID=${id}`, type: 'info' });
        return this.usuariosService.getById(id);
      })
    ).subscribe({
      next: (user) => this.logsConcatMap.push({ text: `next → ${user.nombre} (${user.email})`, type: 'next' }),
      complete: () => this.logsConcatMap.push({ text: '✅ complete — todos se ejecutaron en orden', type: 'complete' }),
    });
    this.subs.push(sub);
  }

  ngOnDestroy(): void {
    this.subs.forEach(s => s.unsubscribe());
  }
}
