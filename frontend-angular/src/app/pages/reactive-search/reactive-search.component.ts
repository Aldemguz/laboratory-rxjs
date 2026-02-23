import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import { Subscription } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap, tap, filter } from 'rxjs/operators';
import { UsuariosService } from '../../services/usuarios.service';
import { Usuario } from '../../models/usuario.model';

@Component({
  selector: 'app-reactive-search',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="page">
      <h1>7️⃣ Búsqueda Reactiva</h1>
      <p class="description">
        El patrón <strong>typeahead/autocomplete</strong> es el ejemplo más clásico de RxJS en el mundo real.
        Combina <code>debounceTime</code> + <code>distinctUntilChanged</code> + <code>switchMap</code>.
      </p>

      <section class="demo-section highlight">
        <h2>🔍 Buscar usuarios en tiempo real</h2>
        <p class="concept">
          Escribe en el input. La búsqueda se ejecuta solo cuando:
          dejas de escribir por 300ms, el texto cambió, y tiene al menos 1 carácter.
        </p>
        <input
          [formControl]="searchControl"
          type="text"
          placeholder="Busca por nombre, email o ciudad..."
          class="search-input"
        />
        <div class="pipeline">
          <span class="pipe-step">valueChanges</span>
          <span class="pipe-arrow">→</span>
          <span class="pipe-step">debounceTime(300)</span>
          <span class="pipe-arrow">→</span>
          <span class="pipe-step">distinctUntilChanged</span>
          <span class="pipe-arrow">→</span>
          <span class="pipe-step">filter(len ≥ 1)</span>
          <span class="pipe-arrow">→</span>
          <span class="pipe-step active">switchMap(search$)</span>
        </div>
        @if (searching) {
          <div class="searching">🔄 Buscando...</div>
        }
        <div class="results">
          @for (user of results; track user.id) {
            <div class="result-card">
              <strong>{{ user.nombre }}</strong>
              <span>{{ user.email }} — 📍 {{ user.ciudad }}</span>
            </div>
          } @empty {
            @if (searchControl.value && searchControl.value.length > 0 && !searching) {
              <div class="no-results">Sin resultados para "{{ searchControl.value }}"</div>
            }
          }
        </div>
      </section>

      <section class="demo-section">
        <h2>📋 Log del pipeline</h2>
        <button (click)="logs = []" class="btn-secondary">Limpiar</button>
        <div class="log-box">
          @for (log of logs; track $index) {
            <div class="log-entry" [class]="log.type">{{ log.text }}</div>
          }
        </div>
      </section>

      <section class="demo-section tip">
        <h2>💡 ¿Por qué switchMap y no mergeMap?</h2>
        <ul>
          <li><strong>switchMap cancela</strong> la petición HTTP anterior si el usuario sigue escribiendo</li>
          <li>Esto evita mostrar resultados de búsquedas obsoletas (race condition)</li>
          <li>Con <code>mergeMap</code>, las respuestas llegarían en cualquier orden → UX inconsistente</li>
          <li>Este patrón es el estándar en Google, GitHub, etc.</li>
        </ul>
        <pre class="code-block">this.searchControl.valueChanges.pipe(
  debounceTime(300),           // espera 300ms sin nuevas teclas
  distinctUntilChanged(),      // ignora si el valor no cambió
  filter(term => term.length >= 1), // mínimo 1 carácter
  tap(() => this.searching = true),
  switchMap(term =>            // CANCELA petición anterior
    this.usuariosService.search(term)
  )
).subscribe(results => ...)</pre>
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
    .search-input {
      width: 100%; padding: 14px 18px; border: 2px solid #e0e0e0; border-radius: 10px;
      font-size: 1.1rem; outline: none; transition: border-color 0.2s;
    }
    .search-input:focus { border-color: #e94560; }
    .pipeline {
      display: flex; align-items: center; gap: 6px; margin: 16px 0;
      flex-wrap: wrap; font-size: 0.8rem;
    }
    .pipe-step {
      background: #e3f2fd; color: #1565c0; padding: 4px 10px; border-radius: 16px; font-weight: 500;
    }
    .pipe-step.active { background: #e94560; color: #fff; }
    .pipe-arrow { color: #999; }
    .searching { color: #e65100; font-size: 0.9rem; margin: 10px 0; }
    .results { margin-top: 12px; }
    .result-card {
      background: #f8f9fa; border: 1px solid #e0e0e0; border-radius: 8px;
      padding: 12px 16px; margin-bottom: 8px; display: flex; flex-direction: column; gap: 2px;
    }
    .result-card strong { color: #1a1a2e; }
    .result-card span { font-size: 0.85rem; color: #666; }
    .no-results { color: #999; font-style: italic; padding: 20px 0; text-align: center; }
    button {
      background: #e94560; color: #fff; border: none; padding: 8px 16px;
      border-radius: 6px; cursor: pointer; font-size: 0.85rem; transition: background 0.2s;
    }
    button:hover { background: #c73550; }
    .btn-secondary { background: #546e7a; }
    .log-box {
      background: #1a1a2e; color: #eee; padding: 12px; border-radius: 6px;
      margin-top: 12px; max-height: 200px; overflow-y: auto; font-family: monospace; font-size: 0.82rem;
    }
    .log-entry { padding: 2px 0; }
    .log-entry.next { color: #4fc3f7; }
    .log-entry.success { color: #66bb6a; }
    .log-entry.info { color: #ffb74d; }
    .tip { background: #e8f5e9; border-left: 4px solid #43a047; }
    .tip h2 { color: #2e7d32; }
    .tip ul { padding-left: 20px; }
    .tip li { margin: 6px 0; font-size: 0.9rem; color: #333; }
    .code-block {
      background: #263238; color: #80cbc4; padding: 16px; border-radius: 6px;
      font-size: 0.85rem; overflow-x: auto; line-height: 1.6; margin-top: 12px;
    }
  `]
})
export class ReactiveSearchComponent implements OnInit, OnDestroy {
  searchControl = new FormControl('');
  results: Usuario[] = [];
  searching = false;
  logs: { text: string; type: string }[] = [];
  private sub!: Subscription;

  constructor(private usuariosService: UsuariosService) {}

  ngOnInit(): void {
    this.sub = this.searchControl.valueChanges.pipe(
      tap(val => this.logs.push({ text: `[valueChanges] "${val}"`, type: 'info' })),
      debounceTime(300),
      tap(val => this.logs.push({ text: `[debounceTime] pasó: "${val}"`, type: 'info' })),
      distinctUntilChanged(),
      tap(val => this.logs.push({ text: `[distinctUntilChanged] pasó: "${val}"`, type: 'info' })),
      filter((term): term is string => typeof term === 'string' && term.length >= 1),
      tap(() => {
        this.searching = true;
        this.logs.push({ text: `[switchMap] → enviando petición HTTP...`, type: 'info' });
      }),
      switchMap(term => this.usuariosService.search(term))
    ).subscribe({
      next: (results) => {
        this.results = results;
        this.searching = false;
        this.logs.push({ text: `[resultado] ✅ ${results.length} usuarios encontrados`, type: 'success' });
      },
    });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }
}
