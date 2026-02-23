import { Component, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription, of, throwError, timer } from 'rxjs';
import { catchError, retry, retryWhen, delay, take, tap, switchMap } from 'rxjs/operators';
import { DemoService } from '../../services/demo.service';

@Component({
  selector: 'app-error-handling',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page">
      <h1>8️⃣ Manejo de Errores</h1>
      <p class="description">
        En aplicaciones reales, los errores HTTP son inevitables. RxJS proporciona operadores
        poderosos para manejar y recuperarse de errores de forma <strong>reactiva</strong>.
      </p>

      <!-- catchError -->
      <section class="demo-section">
        <h2>catchError() — Capturar y recuperarse</h2>
        <p class="concept">
          <code>catchError</code> intercepta errores en el stream y permite retornar un observable alternativo
          (valor por defecto, EMPTY, o re-lanzar el error).
        </p>
        <button (click)="demoCatchError()">▶ Llamar /api/error (falla 2/3 veces)</button>
        <button (click)="demoCatchErrorFallback()">▶ catchError con valor por defecto</button>
        <div class="log-box">
          @for (log of logsCatch; track $index) {
            <div class="log-entry" [class]="log.type">{{ log.text }}</div>
          }
        </div>
      </section>

      <!-- retry -->
      <section class="demo-section highlight">
        <h2>retry() — ⭐ Reintentar N veces</h2>
        <p class="concept">
          <code>retry(n)</code> reintenta la suscripción completa N veces cuando hay un error.
          El endpoint <code>/api/error</code> falla 2 de cada 3 veces, así que con <code>retry(3)</code> debería funcionar.
        </p>
        <button (click)="demoRetry()">▶ retry(3) — reintentar hasta 3 veces</button>
        <div class="log-box">
          @for (log of logsRetry; track $index) {
            <div class="log-entry" [class]="log.type">{{ log.text }}</div>
          }
        </div>
      </section>

      <!-- retry + delay -->
      <section class="demo-section">
        <h2>retry con delay — Reintento espaciado</h2>
        <p class="concept">
          En producción, se usa un delay entre reintentos (backoff) para no saturar el servidor.
        </p>
        <button (click)="demoRetryDelay()" [disabled]="retryDelayRunning">▶ retry con delay 1s entre intentos</button>
        @if (retryDelayRunning) {
          <span class="badge running">Reintentando...</span>
        }
        <div class="log-box">
          @for (log of logsRetryDelay; track $index) {
            <div class="log-entry" [class]="log.type">{{ log.text }}</div>
          }
        </div>
      </section>

      <!-- catchError + retry combo -->
      <section class="demo-section">
        <h2>Combo: retry(2) + catchError</h2>
        <p class="concept">
          Patrón profesional: intenta N veces, si aún falla, captura el error y muestra mensaje al usuario.
        </p>
        <button (click)="demoCombo()">▶ retry(2) + catchError</button>
        <div class="log-box">
          @for (log of logsCombo; track $index) {
            <div class="log-entry" [class]="log.type">{{ log.text }}</div>
          }
        </div>
      </section>

      <section class="demo-section tip">
        <h2>💡 Patrones profesionales de error handling</h2>
        <pre class="code-block">// Patrón estándar en servicios Angular
getData(): Observable&lt;Data&gt; {{ '{' }}
  return this.http.get&lt;Data&gt;(url).pipe(
    retry(2),                    // reintenta 2 veces
    catchError(err => {{ '{' }}           // si aún falla
      console.error('Error:', err);
      this.notificationService.showError('Error al cargar datos');
      return of([] as Data);     // valor por defecto
    {{ '}' }})
  );
{{ '}' }}</pre>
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
    button:disabled { background: #999; cursor: not-allowed; }
    .badge { padding: 4px 10px; border-radius: 12px; font-size: 0.75rem; margin-left: 8px; }
    .badge.running { background: #fff3e0; color: #e65100; }
    .log-box {
      background: #1a1a2e; color: #eee; padding: 12px; border-radius: 6px;
      margin-top: 12px; max-height: 220px; overflow-y: auto; font-family: monospace; font-size: 0.82rem;
    }
    .log-entry { padding: 2px 0; }
    .log-entry.next { color: #4fc3f7; }
    .log-entry.success { color: #66bb6a; }
    .log-entry.error { color: #ef5350; }
    .log-entry.info { color: #ffb74d; }
    .log-entry.warn { color: #ffa726; }
    .tip { background: #e8f5e9; border-left: 4px solid #43a047; }
    .tip h2 { color: #2e7d32; }
    .code-block {
      background: #263238; color: #80cbc4; padding: 16px; border-radius: 6px;
      font-size: 0.85rem; overflow-x: auto; line-height: 1.6; margin-top: 12px;
    }
  `]
})
export class ErrorHandlingComponent implements OnDestroy {
  logsCatch: { text: string; type: string }[] = [];
  logsRetry: { text: string; type: string }[] = [];
  logsRetryDelay: { text: string; type: string }[] = [];
  logsCombo: { text: string; type: string }[] = [];
  retryDelayRunning = false;
  private subs: Subscription[] = [];

  constructor(private demoService: DemoService) {}

  demoCatchError(): void {
    this.logsCatch = [{ text: 'Llamando /api/error sin catchError...', type: 'info' }];
    const sub = this.demoService.getError().subscribe({
      next: (res) => this.logsCatch.push({ text: `✅ next → ${res.mensaje}`, type: 'success' }),
      error: (err) => this.logsCatch.push({ text: `❌ error → ${err.error?.error || err.message} — el stream MUERE`, type: 'error' }),
      complete: () => this.logsCatch.push({ text: '✅ complete', type: 'success' }),
    });
    this.subs.push(sub);
  }

  demoCatchErrorFallback(): void {
    this.logsCatch = [{ text: 'Llamando /api/error CON catchError (valor por defecto)...', type: 'info' }];
    const sub = this.demoService.getError().pipe(
      catchError(err => {
        this.logsCatch.push({ text: `⚠️ catchError capturó: ${err.error?.error || err.message}`, type: 'warn' });
        this.logsCatch.push({ text: `↳ Retornando valor por defecto en lugar de error`, type: 'info' });
        return of({ mensaje: 'Datos por defecto (fallback)', data: 'N/A' });
      })
    ).subscribe({
      next: (res) => this.logsCatch.push({ text: `next → ${res.mensaje}`, type: 'next' }),
      complete: () => this.logsCatch.push({ text: '✅ complete — el stream NO murió gracias a catchError', type: 'success' }),
    });
    this.subs.push(sub);
  }

  demoRetry(): void {
    this.logsRetry = [{ text: 'Llamando /api/error con retry(3)...', type: 'info' }];
    let attempt = 0;
    const sub = this.demoService.getError().pipe(
      tap(() => attempt++),
      retry(3),
      catchError(err => {
        this.logsRetry.push({ text: `❌ Falló después de ${attempt} intentos: ${err.error?.error}`, type: 'error' });
        return of(null);
      })
    ).subscribe({
      next: (res) => {
        if (res) this.logsRetry.push({ text: `✅ Éxito: ${res.mensaje}`, type: 'success' });
      },
      complete: () => this.logsRetry.push({ text: '✅ complete', type: 'success' }),
    });
    this.subs.push(sub);
  }

  demoRetryDelay(): void {
    this.logsRetryDelay = [{ text: 'Llamando /api/error con retry + delay de 1s...', type: 'info' }];
    this.retryDelayRunning = true;
    let attempt = 0;
    const sub = this.demoService.getError().pipe(
      tap({ error: () => {
        attempt++;
        this.logsRetryDelay.push({ text: `⏳ Intento ${attempt} falló, esperando 1s...`, type: 'warn' });
      }}),
      retry({ count: 4, delay: () => timer(1000) }),
      catchError(err => {
        this.logsRetryDelay.push({ text: `❌ Falló tras todos los reintentos`, type: 'error' });
        return of(null);
      })
    ).subscribe({
      next: (res) => {
        this.retryDelayRunning = false;
        if (res) this.logsRetryDelay.push({ text: `✅ Éxito: ${res.mensaje}`, type: 'success' });
      },
      complete: () => {
        this.retryDelayRunning = false;
        this.logsRetryDelay.push({ text: '✅ complete', type: 'success' });
      },
    });
    this.subs.push(sub);
  }

  demoCombo(): void {
    this.logsCombo = [{ text: 'Patrón profesional: retry(2) + catchError...', type: 'info' }];
    let attempt = 0;
    const sub = this.demoService.getError().pipe(
      tap({ error: () => {
        attempt++;
        this.logsCombo.push({ text: `⚠️ Intento ${attempt} falló`, type: 'warn' });
      }}),
      retry(2),
      catchError(err => {
        this.logsCombo.push({ text: `❌ catchError: agotados los reintentos. Mostrando mensaje al usuario.`, type: 'error' });
        return of({ mensaje: '⚠️ No se pudo conectar. Intente más tarde.', data: '' });
      })
    ).subscribe({
      next: (res) => this.logsCombo.push({ text: `next → ${res.mensaje}`, type: 'next' }),
      complete: () => this.logsCombo.push({ text: '✅ complete', type: 'success' }),
    });
    this.subs.push(sub);
  }

  ngOnDestroy(): void {
    this.subs.forEach(s => s.unsubscribe());
  }
}
