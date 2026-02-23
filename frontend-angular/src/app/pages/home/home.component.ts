import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="home">
      <h1>🔄 RxJS + Angular — Guía Interactiva</h1>
      <p class="intro">
        Esta aplicación demuestra <strong>todos los conceptos clave de RxJS</strong>
        integrados con Angular 17 y un backend real en Node.js + TypeScript.
        Cada sección es un ejemplo funcional que puedes estudiar, modificar y replicar.
      </p>

      <div class="cards">
        @for (topic of topics; track topic.route) {
          <div class="card">
            <a [routerLink]="topic.route">
              <span class="card-icon">{{ topic.icon }}</span>
              <h3>{{ topic.title }}</h3>
              <p>{{ topic.description }}</p>
              <div class="card-tags">
                @for (tag of topic.tags; track tag) {
                  <span class="tag">{{ tag }}</span>
                }
              </div>
            </a>
          </div>
        }
      </div>

      <div class="info-box">
        <h3>⚙️ Requisitos</h3>
        <ul>
          <li><strong>Backend:</strong> <code>cd backend && npm run dev</code> (Puerto 3000)</li>
          <li><strong>Frontend:</strong> <code>cd frontend-angular && ng serve</code> (Puerto 4200)</li>
        </ul>
      </div>
    </div>
  `,
  styles: [`
    .home { max-width: 1000px; margin: 0 auto; }
    h1 { color: #1a1a2e; margin-bottom: 8px; }
    .intro { color: #555; font-size: 1.05rem; line-height: 1.6; margin-bottom: 30px; }
    .cards {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 16px;
      margin-bottom: 30px;
    }
    .card {
      background: #fff;
      border-radius: 10px;
      overflow: hidden;
      box-shadow: 0 2px 8px rgba(0,0,0,0.08);
      transition: transform 0.2s, box-shadow 0.2s;
    }
    .card:hover { transform: translateY(-3px); box-shadow: 0 6px 20px rgba(0,0,0,0.12); }
    .card a { display: block; padding: 20px; text-decoration: none; color: inherit; }
    .card-icon { font-size: 2rem; }
    .card h3 { margin: 8px 0 6px; color: #1a1a2e; font-size: 1rem; }
    .card p { color: #666; font-size: 0.85rem; line-height: 1.4; margin: 0 0 10px; }
    .card-tags { display: flex; flex-wrap: wrap; gap: 4px; }
    .tag {
      background: #e8eaf6;
      color: #3949ab;
      padding: 2px 8px;
      border-radius: 12px;
      font-size: 0.7rem;
      font-weight: 500;
    }
    .info-box {
      background: #e3f2fd;
      border-left: 4px solid #1976d2;
      padding: 16px 20px;
      border-radius: 6px;
    }
    .info-box h3 { margin: 0 0 8px; }
    .info-box ul { margin: 0; padding-left: 20px; }
    .info-box li { margin: 4px 0; }
    code { background: #263238; color: #80cbc4; padding: 2px 8px; border-radius: 4px; font-size: 0.85rem; }
  `]
})
export class HomeComponent {
  topics = [
    { icon: '1️⃣', title: 'Observables', route: '/observables', description: 'Crear y suscribirse a Observables con of, from, interval, timer y new Observable.', tags: ['Observable', 'subscribe', 'of', 'from'] },
    { icon: '2️⃣', title: 'Op. Transformación', route: '/operators-transform', description: 'Transformar datos con map, tap, scan, switchMap, mergeMap y concatMap.', tags: ['map', 'switchMap', 'mergeMap', 'scan'] },
    { icon: '3️⃣', title: 'Op. Filtrado', route: '/operators-filter', description: 'Filtrar emisiones con filter, take, debounceTime, distinctUntilChanged.', tags: ['filter', 'debounceTime', 'take', 'first'] },
    { icon: '4️⃣', title: 'Op. Combinación', route: '/combination', description: 'Combinar múltiples Observables con forkJoin, combineLatest, merge, concat.', tags: ['forkJoin', 'combineLatest', 'merge'] },
    { icon: '5️⃣', title: 'Subjects', route: '/subjects', description: 'Subject, BehaviorSubject, ReplaySubject y AsyncSubject con demos interactivas.', tags: ['Subject', 'BehaviorSubject', 'ReplaySubject'] },
    { icon: '6️⃣', title: 'HTTP & CRUD', route: '/http-crud', description: 'CRUD completo con HttpClient: GET, POST, PUT, DELETE contra la API real.', tags: ['HttpClient', 'CRUD', 'REST'] },
    { icon: '7️⃣', title: 'Búsqueda Reactiva', route: '/reactive-search', description: 'Autocomplete con debounceTime + distinctUntilChanged + switchMap.', tags: ['debounce', 'switchMap', 'typeahead'] },
    { icon: '8️⃣', title: 'Manejo de Errores', route: '/error-handling', description: 'catchError, retry y estrategias de recuperación ante fallos HTTP.', tags: ['catchError', 'retry', 'EMPTY'] },
    { icon: '9️⃣', title: 'Formularios Reactivos', route: '/reactive-forms', description: 'FormGroup, valueChanges, validaciones async y cross-field con RxJS.', tags: ['ReactiveFormsModule', 'valueChanges'] },
    { icon: '🔟', title: 'Real-time & SSE', route: '/realtime', description: 'Server-Sent Events y polling con interval + switchMap.', tags: ['SSE', 'interval', 'polling'] },
    { icon: '📦', title: 'State Management', route: '/state-management', description: 'Patrón Store con BehaviorSubject: estado centralizado y reactivo.', tags: ['BehaviorSubject', 'Store', 'state'] },
    { icon: '🧹', title: 'Unsubscribe Patterns', route: '/unsubscribe', description: 'takeUntil, async pipe, DestroyRef y mejores prácticas para evitar memory leaks.', tags: ['takeUntil', 'async pipe', 'DestroyRef'] },
  ];
}
