import { Component, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription, Observable, interval, Subject } from 'rxjs';
import { switchMap, takeUntil, tap } from 'rxjs/operators';
import { DemoService } from '../../services/demo.service';

@Component({
  selector: 'app-realtime',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page">
      <h1>🔟 Real-time: SSE & Polling</h1>
      <p class="description">
        Dos patrones comunes para datos en tiempo real: <strong>Server-Sent Events</strong> (push del servidor)
        y <strong>Polling</strong> (el cliente pregunta periódicamente).
      </p>

      <!-- Polling -->
      <section class="demo-section highlight">
        <h2>Polling con interval() + switchMap()</h2>
        <p class="concept">
          <code>interval(2000).pipe(switchMap(() => http.get(...)))</code> hace una petición cada 2 segundos.
          switchMap cancela la petición anterior si aún no completó.
        </p>
        <div class="controls">
          <button (click)="startPolling()" [disabled]="pollingActive">▶ Iniciar polling (cada 2s)</button>
          <button (click)="stopPolling()" [disabled]="!pollingActive" class="btn-stop">⏹ Detener</button>
          @if (pollingActive) {
            <span class="badge running">🔄 Polling activo</span>
          }
        </div>
        @if (lastRandom) {
          <div class="realtime-display">
            <div class="big-number">{{ lastRandom.valor }}</div>
            <div class="timestamp">{{ lastRandom.timestamp }}</div>
          </div>
        }
        <div class="log-box">
          @for (log of logsPolling; track $index) {
            <div class="log-entry" [class]="log.type">{{ log.text }}</div>
          }
        </div>
      </section>

      <!-- SSE -->
      <section class="demo-section">
        <h2>Server-Sent Events (SSE)</h2>
        <p class="concept">
          SSE es un protocolo HTTP unidireccional donde el servidor <strong>envía</strong> eventos al cliente.
          Envolvemos <code>EventSource</code> en un Observable personalizado.
        </p>
        <div class="controls">
          <button (click)="startSSE()" [disabled]="sseActive">▶ Conectar SSE</button>
          <button (click)="stopSSE()" [disabled]="!sseActive" class="btn-stop">⏹ Desconectar</button>
          @if (sseActive) {
            <span class="badge running">📡 SSE conectado</span>
          }
        </div>
        <div class="notifications">
          @for (notif of notifications; track notif.id) {
            <div class="notification" [class]="'notif-' + notif.tipo">
              <span class="notif-type">{{ notif.tipo }}</span>
              <span>{{ notif.mensaje }}</span>
              <small>{{ notif.timestamp | date:'HH:mm:ss' }}</small>
            </div>
          }
        </div>
        <div class="log-box">
          @for (log of logsSSE; track $index) {
            <div class="log-entry" [class]="log.type">{{ log.text }}</div>
          }
        </div>
      </section>

      <section class="demo-section tip">
        <h2>💡 Polling vs SSE vs WebSocket</h2>
        <table class="comparison-table">
          <thead>
            <tr><th>Técnica</th><th>Dirección</th><th>Complejidad</th><th>Caso de uso</th></tr>
          </thead>
          <tbody>
            <tr><td><strong>Polling</strong></td><td>Cliente → Servidor</td><td>Baja</td><td>Dashboards, estados simples</td></tr>
            <tr><td><strong>SSE</strong></td><td>Servidor → Cliente</td><td>Media</td><td>Notificaciones, feeds, logs</td></tr>
            <tr><td><strong>WebSocket</strong></td><td>Bidireccional</td><td>Alta</td><td>Chat, juegos, colaboración</td></tr>
          </tbody>
        </table>
        <pre class="code-block">// Polling pattern
interval(2000).pipe(
  switchMap(() => this.http.get('/api/data')),
  takeUntil(this.destroy$)  // limpieza automática
)

// SSE como Observable
new Observable(subscriber => {{ '{' }}
  const source = new EventSource(url);
  source.onmessage = e => subscriber.next(JSON.parse(e.data));
  source.onerror = e => subscriber.error(e);
  return () => source.close();  // teardown: cierra conexión
{{ '}' }})</pre>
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
    .controls { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; margin-bottom: 12px; }
    button {
      background: #e94560; color: #fff; border: none; padding: 8px 18px;
      border-radius: 6px; cursor: pointer; font-size: 0.85rem; transition: background 0.2s;
    }
    button:hover { background: #c73550; }
    button:disabled { background: #999; cursor: not-allowed; }
    .btn-stop { background: #546e7a; }
    .btn-stop:hover { background: #37474f; }
    .badge { padding: 4px 10px; border-radius: 12px; font-size: 0.75rem; }
    .badge.running { background: #e8f5e9; color: #2e7d32; }
    .realtime-display { text-align: center; padding: 20px; background: #f8f9fa; border-radius: 8px; margin-bottom: 12px; }
    .big-number { font-size: 3rem; font-weight: 700; color: #e94560; }
    .timestamp { font-size: 0.8rem; color: #999; }
    .notifications { max-height: 200px; overflow-y: auto; margin-bottom: 12px; }
    .notification {
      display: flex; align-items: center; gap: 10px; padding: 8px 12px;
      border-radius: 6px; margin-bottom: 6px; font-size: 0.85rem;
    }
    .notif-info { background: #e3f2fd; }
    .notif-warning { background: #fff8e1; }
    .notif-success { background: #e8f5e9; }
    .notif-error { background: #ffebee; }
    .notif-type {
      font-weight: 600; text-transform: uppercase; font-size: 0.7rem;
      padding: 2px 8px; border-radius: 4px; background: rgba(0,0,0,0.08);
    }
    .notification small { margin-left: auto; color: #999; }
    .log-box {
      background: #1a1a2e; color: #eee; padding: 12px; border-radius: 6px;
      margin-top: 12px; max-height: 150px; overflow-y: auto; font-family: monospace; font-size: 0.82rem;
    }
    .log-entry { padding: 2px 0; }
    .log-entry.next { color: #4fc3f7; }
    .log-entry.success { color: #66bb6a; }
    .log-entry.info { color: #ffb74d; }
    .log-entry.error { color: #ef5350; }
    .tip { background: #e8f5e9; border-left: 4px solid #43a047; }
    .tip h2 { color: #2e7d32; }
    .comparison-table { width: 100%; border-collapse: collapse; margin: 10px 0; }
    .comparison-table th, .comparison-table td {
      padding: 8px 12px; text-align: left; border-bottom: 1px solid #ddd; font-size: 0.85rem;
    }
    .comparison-table th { background: #f5f5f5; }
    .code-block {
      background: #263238; color: #80cbc4; padding: 16px; border-radius: 6px;
      font-size: 0.85rem; overflow-x: auto; line-height: 1.6; margin-top: 12px;
    }
  `]
})
export class RealtimeComponent implements OnDestroy {
  // Polling
  pollingActive = false;
  lastRandom: { valor: number; timestamp: string } | null = null;
  logsPolling: { text: string; type: string }[] = [];
  private stopPolling$ = new Subject<void>();

  // SSE
  sseActive = false;
  notifications: { id: number; tipo: string; mensaje: string; timestamp: string }[] = [];
  logsSSE: { text: string; type: string }[] = [];
  private eventSource: EventSource | null = null;

  constructor(private demoService: DemoService) {}

  // ═══ POLLING ═══
  startPolling(): void {
    this.pollingActive = true;
    this.logsPolling.push({ text: 'Polling iniciado: interval(2000) + switchMap', type: 'info' });

    interval(2000).pipe(
      tap(() => this.logsPolling.push({ text: `[interval] tick → ejecutando GET /api/random...`, type: 'info' })),
      switchMap(() => this.demoService.getRandom()),
      takeUntil(this.stopPolling$)
    ).subscribe({
      next: (data) => {
        this.lastRandom = data;
        this.logsPolling.push({ text: `next → valor: ${data.valor}`, type: 'next' });
      },
      complete: () => {
        this.pollingActive = false;
        this.logsPolling.push({ text: '⏹ Polling detenido', type: 'success' });
      }
    });
  }

  stopPolling(): void {
    this.stopPolling$.next();
    // Re-create for next use
    this.stopPolling$ = new Subject<void>();
  }

  // ═══ SSE ═══
  startSSE(): void {
    this.sseActive = true;
    this.logsSSE.push({ text: 'Conectando a SSE: /api/stream...', type: 'info' });

    // Crear Observable desde EventSource
    const sse$ = new Observable<{ id: number; tipo: string; mensaje: string; timestamp: string }>(subscriber => {
      const source = new EventSource('http://localhost:3000/api/stream');
      this.eventSource = source;

      source.onmessage = (event) => {
        try {
          subscriber.next(JSON.parse(event.data));
        } catch (e) {
          subscriber.error(e);
        }
      };

      source.onerror = () => {
        subscriber.complete();
      };

      // Teardown function: se ejecuta al desuscribirse
      return () => {
        source.close();
        this.eventSource = null;
      };
    });

    sse$.subscribe({
      next: (data) => {
        this.notifications.unshift(data);
        if (this.notifications.length > 20) this.notifications.pop();
        this.logsSSE.push({ text: `[SSE] → ${data.tipo}: ${data.mensaje}`, type: 'next' });
      },
      error: (err) => {
        this.sseActive = false;
        this.logsSSE.push({ text: `[SSE] Error: ${err}`, type: 'error' });
      },
      complete: () => {
        this.sseActive = false;
        this.logsSSE.push({ text: '[SSE] Conexión cerrada', type: 'success' });
      }
    });
  }

  stopSSE(): void {
    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = null;
    }
    this.sseActive = false;
    this.logsSSE.push({ text: '⏹ SSE desconectado manualmente', type: 'info' });
  }

  ngOnDestroy(): void {
    this.stopPolling$.next();
    this.stopPolling$.complete();
    if (this.eventSource) {
      this.eventSource.close();
    }
  }
}
