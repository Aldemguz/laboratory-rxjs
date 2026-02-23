import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { UsuariosService } from '../../services/usuarios.service';
import { Usuario } from '../../models/usuario.model';

@Component({
  selector: 'app-http-crud',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page">
      <h1>6️⃣ HTTP & CRUD con HttpClient</h1>
      <p class="description">
        Angular's <code>HttpClient</code> retorna <strong>Observables</strong> para cada petición HTTP.
        Aquí practicamos GET, POST, PUT, DELETE contra la API real.
      </p>

      <!-- Lista de usuarios -->
      <section class="demo-section">
        <h2>GET — Listar usuarios</h2>
        <p class="concept">
          <code>this.http.get&lt;Usuario[]&gt;(url)</code> retorna un <code>Observable&lt;Usuario[]&gt;</code>.
          Se suscribe, recibe datos y completa automáticamente (cold observable).
        </p>
        <button (click)="loadUsers()">🔄 Cargar usuarios</button>
        @if (loading) {
          <span class="badge loading">Cargando...</span>
        }
        <div class="users-grid">
          @for (user of users; track user.id) {
            <div class="user-card" [class.editing]="editingId === user.id">
              @if (editingId === user.id) {
                <input [(ngModel)]="editForm.nombre" placeholder="Nombre" class="edit-input" />
                <input [(ngModel)]="editForm.email" placeholder="Email" class="edit-input" />
                <input [(ngModel)]="editForm.ciudad" placeholder="Ciudad" class="edit-input" />
                <div class="card-actions">
                  <button class="btn-save" (click)="saveEdit(user.id)">💾 Guardar</button>
                  <button class="btn-cancel" (click)="cancelEdit()">✕</button>
                </div>
              } @else {
                <strong>{{ user.nombre }}</strong>
                <span class="user-email">{{ user.email }}</span>
                <span class="user-city">📍 {{ user.ciudad }}</span>
                <div class="card-actions">
                  <button class="btn-edit" (click)="startEdit(user)">✏️</button>
                  <button class="btn-delete" (click)="deleteUser(user.id)">🗑️</button>
                </div>
              }
            </div>
          }
        </div>
      </section>

      <!-- Crear usuario -->
      <section class="demo-section">
        <h2>POST — Crear usuario</h2>
        <p class="concept">
          <code>this.http.post&lt;Usuario&gt;(url, body)</code> envía datos al servidor.
          Al suscribirnos, la petición se ejecuta y recibimos la respuesta.
        </p>
        <div class="form-row">
          <input [(ngModel)]="newUser.nombre" placeholder="Nombre" class="demo-input" />
          <input [(ngModel)]="newUser.email" placeholder="Email" class="demo-input" />
          <input [(ngModel)]="newUser.ciudad" placeholder="Ciudad" class="demo-input" />
          <button (click)="createUser()">➕ Crear</button>
        </div>
      </section>

      <!-- Log de operaciones -->
      <section class="demo-section">
        <h2>📋 Log de operaciones HTTP</h2>
        <button (click)="logs = []" class="btn-secondary">Limpiar log</button>
        <div class="log-box">
          @for (log of logs; track $index) {
            <div class="log-entry" [class]="log.type">{{ log.text }}</div>
          }
          @empty {
            <div class="log-entry info">Realiza operaciones CRUD para ver el log aquí...</div>
          }
        </div>
      </section>

      <section class="demo-section tip">
        <h2>💡 Puntos clave de HttpClient + RxJS</h2>
        <ul>
          <li><code>HttpClient</code> retorna <strong>cold observables</strong>: la petición NO se ejecuta hasta que alguien se suscribe</li>
          <li>Cada <code>.subscribe()</code> genera una nueva petición HTTP</li>
          <li>Los observables de HttpClient <strong>completan automáticamente</strong> después de la respuesta (no necesitas unsubscribe manual en la mayoría de casos)</li>
          <li>Usa <code>async</code> pipe en templates para suscripción automática y limpieza</li>
        </ul>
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
    button {
      background: #e94560; color: #fff; border: none; padding: 8px 16px;
      border-radius: 6px; cursor: pointer; font-size: 0.85rem; transition: background 0.2s;
    }
    button:hover { background: #c73550; }
    .btn-secondary { background: #546e7a; }
    .btn-edit { background: #ff9800; padding: 4px 10px; font-size: 0.8rem; }
    .btn-delete { background: #f44336; padding: 4px 10px; font-size: 0.8rem; }
    .btn-save { background: #4caf50; padding: 4px 10px; font-size: 0.8rem; }
    .btn-cancel { background: #9e9e9e; padding: 4px 10px; font-size: 0.8rem; }
    .badge { padding: 4px 10px; border-radius: 12px; font-size: 0.75rem; margin-left: 8px; }
    .badge.loading { background: #fff3e0; color: #e65100; }
    .users-grid {
      display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
      gap: 12px; margin-top: 16px;
    }
    .user-card {
      background: #f8f9fa; border: 1px solid #e0e0e0; border-radius: 8px; padding: 14px;
      display: flex; flex-direction: column; gap: 4px; transition: all 0.2s;
    }
    .user-card.editing { border-color: #e94560; background: #fff5f5; }
    .user-card strong { font-size: 0.95rem; color: #1a1a2e; }
    .user-email { font-size: 0.8rem; color: #666; }
    .user-city { font-size: 0.8rem; color: #888; }
    .card-actions { display: flex; gap: 6px; margin-top: 6px; }
    .edit-input {
      padding: 6px 8px; border: 1px solid #ddd; border-radius: 4px; font-size: 0.85rem; width: 100%;
    }
    .form-row { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
    .demo-input { padding: 8px 12px; border: 2px solid #ddd; border-radius: 6px; font-size: 0.9rem; flex: 1; min-width: 150px; }
    .demo-input:focus { border-color: #e94560; outline: none; }
    .log-box {
      background: #1a1a2e; color: #eee; padding: 12px; border-radius: 6px;
      margin-top: 12px; max-height: 200px; overflow-y: auto; font-family: monospace; font-size: 0.82rem;
    }
    .log-entry { padding: 2px 0; }
    .log-entry.next { color: #4fc3f7; }
    .log-entry.success { color: #66bb6a; }
    .log-entry.error { color: #ef5350; }
    .log-entry.info { color: #ffb74d; }
    .tip { background: #e8f5e9; border-left: 4px solid #43a047; }
    .tip h2 { color: #2e7d32; }
    .tip ul { padding-left: 20px; }
    .tip li { margin: 6px 0; font-size: 0.9rem; color: #333; }
  `]
})
export class HttpCrudComponent implements OnInit, OnDestroy {
  users: Usuario[] = [];
  loading = false;
  logs: { text: string; type: string }[] = [];

  newUser = { nombre: '', email: '', ciudad: '' };
  editingId: number | null = null;
  editForm = { nombre: '', email: '', ciudad: '' };

  private subs: Subscription[] = [];

  constructor(private usuariosService: UsuariosService) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.loading = true;
    this.logs.push({ text: `[GET] /api/users → iniciando...`, type: 'info' });
    const sub = this.usuariosService.getAll().subscribe({
      next: (users) => {
        this.users = users;
        this.loading = false;
        this.logs.push({ text: `[GET] ✅ ${users.length} usuarios recibidos`, type: 'success' });
      },
      error: (err) => {
        this.loading = false;
        this.logs.push({ text: `[GET] ❌ Error: ${err.message}`, type: 'error' });
      }
    });
    this.subs.push(sub);
  }

  createUser(): void {
    if (!this.newUser.nombre || !this.newUser.email || !this.newUser.ciudad) return;
    this.logs.push({ text: `[POST] /api/users → ${JSON.stringify(this.newUser)}`, type: 'info' });
    const sub = this.usuariosService.create(this.newUser).subscribe({
      next: (user) => {
        this.users.push(user);
        this.logs.push({ text: `[POST] ✅ Creado: ${user.nombre} (id: ${user.id})`, type: 'success' });
        this.newUser = { nombre: '', email: '', ciudad: '' };
      },
      error: (err) => this.logs.push({ text: `[POST] ❌ Error: ${err.error?.error || err.message}`, type: 'error' }),
    });
    this.subs.push(sub);
  }

  startEdit(user: Usuario): void {
    this.editingId = user.id;
    this.editForm = { nombre: user.nombre, email: user.email, ciudad: user.ciudad };
  }

  cancelEdit(): void {
    this.editingId = null;
  }

  saveEdit(id: number): void {
    this.logs.push({ text: `[PUT] /api/users/${id} → ${JSON.stringify(this.editForm)}`, type: 'info' });
    const sub = this.usuariosService.update(id, this.editForm).subscribe({
      next: (updated) => {
        const idx = this.users.findIndex(u => u.id === id);
        if (idx >= 0) this.users[idx] = updated;
        this.editingId = null;
        this.logs.push({ text: `[PUT] ✅ Actualizado: ${updated.nombre}`, type: 'success' });
      },
      error: (err) => this.logs.push({ text: `[PUT] ❌ Error: ${err.error?.error || err.message}`, type: 'error' }),
    });
    this.subs.push(sub);
  }

  deleteUser(id: number): void {
    this.logs.push({ text: `[DELETE] /api/users/${id} → eliminando...`, type: 'info' });
    const sub = this.usuariosService.delete(id).subscribe({
      next: (res) => {
        this.users = this.users.filter(u => u.id !== id);
        this.logs.push({ text: `[DELETE] ✅ ${res.mensaje}: ${res.usuario.nombre}`, type: 'success' });
      },
      error: (err) => this.logs.push({ text: `[DELETE] ❌ Error: ${err.error?.error || err.message}`, type: 'error' }),
    });
    this.subs.push(sub);
  }

  ngOnDestroy(): void {
    this.subs.forEach(s => s.unsubscribe());
  }
}
