import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { StoreService } from '../../services/store.service';
import { Tarea } from '../../models/tarea.model';

@Component({
  selector: 'app-state-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page">
      <h1>📦 State Management con BehaviorSubject</h1>
      <p class="description">
        Patrón <strong>Store</strong> simple usando <code>BehaviorSubject</code>: estado centralizado,
        reactivo y predecible sin necesidad de NgRx. Ideal para apps pequeñas/medianas.
      </p>

      <!-- Stats -->
      <section class="demo-section">
        <h2>📊 Estado en tiempo real (derivado de tareas$)</h2>
        <div class="stats-row">
          <div class="stat-card">
            <div class="stat-number">{{ stats.total }}</div>
            <div class="stat-label">Total</div>
          </div>
          <div class="stat-card completadas">
            <div class="stat-number">{{ stats.completadas }}</div>
            <div class="stat-label">Completadas</div>
          </div>
          <div class="stat-card pendientes">
            <div class="stat-number">{{ stats.pendientes }}</div>
            <div class="stat-label">Pendientes</div>
          </div>
        </div>
      </section>

      <!-- Filtros -->
      <section class="demo-section">
        <h2>Filtros reactivos (BehaviorSubject de filtro)</h2>
        <p class="concept">
          Cambiar el filtro actualiza <code>filtroSubject.next(valor)</code> y el selector
          <code>tareasFiltradas$</code> re-emite automáticamente.
        </p>
        <div class="filter-row">
          <button [class.active]="currentFilter === 'todas'" (click)="setFilter('todas')">Todas</button>
          <button [class.active]="currentFilter === 'pendientes'" (click)="setFilter('pendientes')">Pendientes</button>
          <button [class.active]="currentFilter === 'completadas'" (click)="setFilter('completadas')">Completadas</button>
        </div>
      </section>

      <!-- Agregar tarea -->
      <section class="demo-section">
        <h2>Agregar tarea (mutación del store)</h2>
        <div class="add-row">
          <input [(ngModel)]="newTareaTitle" placeholder="Nueva tarea..." class="demo-input" (keyup.enter)="addTarea()" />
          <select [(ngModel)]="newTareaPrioridad" class="demo-select">
            <option value="alta">🔴 Alta</option>
            <option value="media">🟡 Media</option>
            <option value="baja">🟢 Baja</option>
          </select>
          <button (click)="addTarea()">➕ Agregar</button>
        </div>
      </section>

      <!-- Lista de tareas -->
      <section class="demo-section">
        <h2>Lista de tareas (suscripción a tareasFiltradas$)</h2>
        @if (loading) {
          <div class="loading">Cargando...</div>
        }
        <div class="tareas-list">
          @for (tarea of tareasFiltradas; track tarea.id) {
            <div class="tarea-card" [class.completada]="tarea.completada">
              <input type="checkbox" [checked]="tarea.completada" (change)="toggleTarea(tarea.id)" />
              <span class="tarea-title" [class.done]="tarea.completada">{{ tarea.titulo }}</span>
              <span class="prioridad" [class]="'pri-' + tarea.prioridad">{{ tarea.prioridad }}</span>
              <button class="btn-delete" (click)="deleteTarea(tarea.id)">🗑️</button>
            </div>
          } @empty {
            <div class="empty">No hay tareas con el filtro seleccionado</div>
          }
        </div>
      </section>

      <!-- Arquitectura -->
      <section class="demo-section tip">
        <h2>💡 Arquitectura del Store</h2>
        <pre class="code-block">// store.service.ts
private tareasSubject = new BehaviorSubject&lt;Tarea[]&gt;([]);
private filtroSubject = new BehaviorSubject&lt;string&gt;('todas');

// Observables públicos (solo lectura)
readonly tareas$ = this.tareasSubject.asObservable();
readonly filtro$ = this.filtroSubject.asObservable();

// Acciones (métodos que modifican el estado)
agregarTarea(titulo: string) {{ '{' }}
  this.tareasService.create({{ '{' }} titulo {{ '}' }}).subscribe(nueva => {{ '{' }}
    const actual = this.tareasSubject.getValue();
    this.tareasSubject.next([...actual, nueva]); // inmutable
  {{ '}' }});
{{ '}' }}

// Los componentes se suscriben y reaccionan automáticamente</pre>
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
    .stats-row { display: flex; gap: 16px; }
    .stat-card {
      flex: 1; text-align: center; padding: 16px; border-radius: 10px;
      background: #f5f5f5; border: 2px solid #e0e0e0;
    }
    .stat-card.completadas { border-color: #4caf50; background: #e8f5e9; }
    .stat-card.pendientes { border-color: #ff9800; background: #fff8e1; }
    .stat-number { font-size: 2rem; font-weight: 700; color: #1a1a2e; }
    .stat-label { font-size: 0.8rem; color: #666; text-transform: uppercase; }
    .filter-row { display: flex; gap: 8px; }
    .filter-row button {
      background: #e0e0e0; color: #333; border: none; padding: 8px 18px;
      border-radius: 20px; cursor: pointer; font-size: 0.85rem; transition: all 0.2s;
    }
    .filter-row button.active { background: #e94560; color: #fff; }
    .filter-row button:hover { opacity: 0.85; }
    .add-row { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
    .demo-input {
      flex: 1; min-width: 200px; padding: 8px 12px; border: 2px solid #ddd;
      border-radius: 6px; font-size: 0.9rem; outline: none;
    }
    .demo-input:focus { border-color: #e94560; }
    .demo-select { padding: 8px 12px; border: 2px solid #ddd; border-radius: 6px; font-size: 0.9rem; }
    button {
      background: #e94560; color: #fff; border: none; padding: 8px 16px;
      border-radius: 6px; cursor: pointer; font-size: 0.85rem; transition: background 0.2s;
    }
    button:hover { background: #c73550; }
    .tareas-list { display: flex; flex-direction: column; gap: 8px; }
    .tarea-card {
      display: flex; align-items: center; gap: 12px; padding: 12px 16px;
      background: #f8f9fa; border: 1px solid #e0e0e0; border-radius: 8px; transition: all 0.2s;
    }
    .tarea-card.completada { background: #f1f8e9; opacity: 0.8; }
    .tarea-title { flex: 1; font-size: 0.95rem; }
    .tarea-title.done { text-decoration: line-through; color: #999; }
    .prioridad {
      font-size: 0.7rem; font-weight: 600; padding: 2px 8px;
      border-radius: 12px; text-transform: uppercase;
    }
    .pri-alta { background: #ffebee; color: #c62828; }
    .pri-media { background: #fff8e1; color: #f57f17; }
    .pri-baja { background: #e8f5e9; color: #2e7d32; }
    .btn-delete { background: #f44336; padding: 4px 8px; font-size: 0.8rem; }
    .loading { color: #999; padding: 20px 0; text-align: center; }
    .empty { color: #999; font-style: italic; padding: 20px 0; text-align: center; }
    .tip { background: #e8f5e9; border-left: 4px solid #43a047; }
    .tip h2 { color: #2e7d32; }
    .code-block {
      background: #263238; color: #80cbc4; padding: 16px; border-radius: 6px;
      font-size: 0.85rem; overflow-x: auto; line-height: 1.6; margin-top: 12px;
    }
  `]
})
export class StateManagementComponent implements OnInit, OnDestroy {
  tareasFiltradas: Tarea[] = [];
  stats = { total: 0, completadas: 0, pendientes: 0 };
  loading = false;
  currentFilter = 'todas';
  newTareaTitle = '';
  newTareaPrioridad = 'media';
  private subs: Subscription[] = [];

  constructor(private store: StoreService) {}

  ngOnInit(): void {
    this.store.cargarTareas();

    const sub1 = this.store.tareasFiltradas$.subscribe(tareas => {
      this.tareasFiltradas = tareas;
    });

    const sub2 = this.store.stats$.subscribe(stats => {
      this.stats = stats;
    });

    const sub3 = this.store.loading$.subscribe(loading => {
      this.loading = loading;
    });

    const sub4 = this.store.filtro$.subscribe(filtro => {
      this.currentFilter = filtro;
    });

    this.subs.push(sub1, sub2, sub3, sub4);
  }

  setFilter(filtro: string): void {
    this.store.setFiltro(filtro);
  }

  addTarea(): void {
    if (!this.newTareaTitle.trim()) return;
    this.store.agregarTarea(this.newTareaTitle.trim(), this.newTareaPrioridad);
    this.newTareaTitle = '';
  }

  toggleTarea(id: number): void {
    this.store.toggleTarea(id);
  }

  deleteTarea(id: number): void {
    this.store.eliminarTarea(id);
  }

  ngOnDestroy(): void {
    this.subs.forEach(s => s.unsubscribe());
  }
}
