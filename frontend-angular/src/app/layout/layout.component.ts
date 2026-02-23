import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="app-container">
      <aside class="sidebar">
        <div class="sidebar-header">
          <h2>🔄 RxJS Angular</h2>
          <span class="subtitle">Guía Interactiva</span>
        </div>
        <nav class="sidebar-nav">
          <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}">
            <span class="icon">🏠</span> Inicio
          </a>

          <div class="nav-group">
            <span class="nav-group-title">Fundamentos</span>
            <a routerLink="/observables" routerLinkActive="active">
              <span class="icon">1️⃣</span> Observables
            </a>
            <a routerLink="/operators-transform" routerLinkActive="active">
              <span class="icon">2️⃣</span> Op. Transformación
            </a>
            <a routerLink="/operators-filter" routerLinkActive="active">
              <span class="icon">3️⃣</span> Op. Filtrado
            </a>
            <a routerLink="/combination" routerLinkActive="active">
              <span class="icon">4️⃣</span> Op. Combinación
            </a>
            <a routerLink="/subjects" routerLinkActive="active">
              <span class="icon">5️⃣</span> Subjects
            </a>
          </div>

          <div class="nav-group">
            <span class="nav-group-title">Casos Reales</span>
            <a routerLink="/http-crud" routerLinkActive="active">
              <span class="icon">6️⃣</span> HTTP & CRUD
            </a>
            <a routerLink="/reactive-search" routerLinkActive="active">
              <span class="icon">7️⃣</span> Búsqueda Reactiva
            </a>
            <a routerLink="/error-handling" routerLinkActive="active">
              <span class="icon">8️⃣</span> Manejo de Errores
            </a>
            <a routerLink="/reactive-forms" routerLinkActive="active">
              <span class="icon">9️⃣</span> Formularios Reactivos
            </a>
            <a routerLink="/realtime" routerLinkActive="active">
              <span class="icon">🔟</span> Real-time & SSE
            </a>
          </div>

          <div class="nav-group">
            <span class="nav-group-title">Avanzado</span>
            <a routerLink="/state-management" routerLinkActive="active">
              <span class="icon">📦</span> State Management
            </a>
            <a routerLink="/unsubscribe" routerLinkActive="active">
              <span class="icon">🧹</span> Unsubscribe Patterns
            </a>
          </div>
        </nav>
      </aside>
      <main class="main-content">
        <router-outlet></router-outlet>
      </main>
    </div>
  `,
  styles: [`
    .app-container {
      display: flex;
      min-height: 100vh;
    }
    .sidebar {
      width: 260px;
      background: #1a1a2e;
      color: #eee;
      display: flex;
      flex-direction: column;
      position: fixed;
      top: 0;
      left: 0;
      bottom: 0;
      overflow-y: auto;
    }
    .sidebar-header {
      padding: 20px;
      border-bottom: 1px solid #333;
      text-align: center;
    }
    .sidebar-header h2 { margin: 0; font-size: 1.3rem; }
    .subtitle { font-size: 0.75rem; color: #888; }
    .sidebar-nav {
      padding: 10px 0;
      display: flex;
      flex-direction: column;
    }
    .sidebar-nav a {
      padding: 10px 20px;
      color: #ccc;
      text-decoration: none;
      font-size: 0.85rem;
      transition: all 0.2s;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .sidebar-nav a:hover { background: #16213e; color: #fff; }
    .sidebar-nav a.active {
      background: #0f3460;
      color: #e94560;
      font-weight: 600;
      border-left: 3px solid #e94560;
    }
    .nav-group { margin-top: 8px; }
    .nav-group-title {
      display: block;
      padding: 8px 20px 4px;
      font-size: 0.7rem;
      text-transform: uppercase;
      color: #666;
      letter-spacing: 1px;
    }
    .icon { font-size: 0.9rem; }
    .main-content {
      flex: 1;
      margin-left: 260px;
      padding: 30px;
      background: #f5f5f5;
      min-height: 100vh;
    }
  `]
})
export class LayoutComponent {}
