import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Observable, Subscription, of } from 'rxjs';
import { debounceTime, switchMap, map, tap, first, distinctUntilChanged } from 'rxjs/operators';
import { UsuariosService } from '../../services/usuarios.service';

@Component({
  selector: 'app-reactive-forms',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="page">
      <h1>9️⃣ Formularios Reactivos</h1>
      <p class="description">
        Angular Reactive Forms usa <strong>Observables internamente</strong>. Cada <code>FormControl</code>
        expone <code>valueChanges</code> y <code>statusChanges</code> como Observables, lo que permite
        validaciones async, transformaciones y reacciones en tiempo real.
      </p>

      <section class="demo-section highlight">
        <h2>Formulario de registro con RxJS</h2>
        <form [formGroup]="registerForm" (ngSubmit)="onSubmit()" class="register-form">
          <!-- Nombre -->
          <div class="form-field">
            <label>Nombre</label>
            <input formControlName="nombre" placeholder="Tu nombre completo" />
            @if (registerForm.get('nombre')?.touched && registerForm.get('nombre')?.errors) {
              <span class="field-error">
                @if (registerForm.get('nombre')?.errors?.['required']) { Nombre es requerido }
                @if (registerForm.get('nombre')?.errors?.['minlength']) { Mínimo 3 caracteres }
              </span>
            }
          </div>

          <!-- Email con validación async -->
          <div class="form-field">
            <label>Email <small>(validación async contra el servidor)</small></label>
            <input formControlName="email" placeholder="tu@email.com" />
            @if (registerForm.get('email')?.pending) {
              <span class="field-pending">⏳ Verificando disponibilidad...</span>
            }
            @if (registerForm.get('email')?.touched && registerForm.get('email')?.errors) {
              <span class="field-error">
                @if (registerForm.get('email')?.errors?.['required']) { Email es requerido }
                @if (registerForm.get('email')?.errors?.['email']) { Email inválido }
                @if (registerForm.get('email')?.errors?.['emailTaken']) { ⚠️ Este email ya está en uso }
              </span>
            }
            @if (registerForm.get('email')?.valid && registerForm.get('email')?.value) {
              <span class="field-valid">✅ Email disponible</span>
            }
          </div>

          <!-- Ciudad -->
          <div class="form-field">
            <label>Ciudad</label>
            <input formControlName="ciudad" placeholder="Tu ciudad" />
            @if (registerForm.get('ciudad')?.touched && registerForm.get('ciudad')?.errors?.['required']) {
              <span class="field-error">Ciudad es requerida</span>
            }
          </div>

          <!-- Password + Confirm -->
          <div class="form-row">
            <div class="form-field">
              <label>Contraseña</label>
              <input formControlName="password" type="password" placeholder="Min 6 caracteres" />
              @if (registerForm.get('password')?.touched && registerForm.get('password')?.errors?.['minlength']) {
                <span class="field-error">Mínimo 6 caracteres</span>
              }
            </div>
            <div class="form-field">
              <label>Confirmar contraseña</label>
              <input formControlName="confirmPassword" type="password" placeholder="Repite contraseña" />
              @if (registerForm.errors?.['passwordMismatch'] && registerForm.get('confirmPassword')?.touched) {
                <span class="field-error">Las contraseñas no coinciden</span>
              }
            </div>
          </div>

          <button type="submit" [disabled]="registerForm.invalid || registerForm.pending">
            {{ registerForm.pending ? '⏳ Validando...' : '📤 Registrar' }}
          </button>
        </form>
      </section>

      <!-- Log de valueChanges -->
      <section class="demo-section">
        <h2>📋 valueChanges en tiempo real</h2>
        <p class="concept">
          <code>form.valueChanges</code> emite un Observable con todos los valores del formulario cada vez que cambian.
        </p>
        <div class="log-box">
          @for (log of logs; track $index) {
            <div class="log-entry" [class]="log.type">{{ log.text }}</div>
          }
        </div>
      </section>

      <section class="demo-section tip">
        <h2>💡 Conceptos RxJS en Reactive Forms</h2>
        <ul>
          <li><code>valueChanges</code> — Observable que emite cada cambio del form/control</li>
          <li><code>statusChanges</code> — Observable de estado: VALID, INVALID, PENDING</li>
          <li><strong>AsyncValidator</strong> — Retorna Observable&lt;ValidationErrors | null&gt; para validar contra servidor</li>
          <li><strong>Cross-field validation</strong> — Validar relaciones entre campos (ej: password === confirmPassword)</li>
          <li><code>debounceTime</code> en valueChanges evita validar en cada keystroke</li>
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
    .demo-section.highlight { border-left: 4px solid #e94560; }
    .demo-section h2 { color: #0f3460; font-size: 1.1rem; margin-top: 0; }
    .concept { color: #666; font-size: 0.9rem; margin-bottom: 12px; }
    code { background: #263238; color: #80cbc4; padding: 2px 6px; border-radius: 4px; font-size: 0.85rem; }
    .register-form { display: flex; flex-direction: column; gap: 16px; }
    .form-field { display: flex; flex-direction: column; gap: 4px; }
    .form-field label { font-weight: 600; font-size: 0.9rem; color: #333; }
    .form-field label small { font-weight: 400; color: #888; }
    .form-field input {
      padding: 10px 14px; border: 2px solid #e0e0e0; border-radius: 6px;
      font-size: 0.95rem; outline: none; transition: border-color 0.2s;
    }
    .form-field input:focus { border-color: #e94560; }
    .form-field input.ng-invalid.ng-touched { border-color: #f44336; }
    .form-field input.ng-valid.ng-touched { border-color: #4caf50; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .field-error { color: #f44336; font-size: 0.8rem; }
    .field-pending { color: #ff9800; font-size: 0.8rem; }
    .field-valid { color: #4caf50; font-size: 0.8rem; }
    button {
      background: #e94560; color: #fff; border: none; padding: 12px 24px;
      border-radius: 6px; cursor: pointer; font-size: 1rem; transition: background 0.2s; align-self: flex-start;
    }
    button:hover { background: #c73550; }
    button:disabled { background: #999; cursor: not-allowed; }
    .log-box {
      background: #1a1a2e; color: #eee; padding: 12px; border-radius: 6px;
      margin-top: 12px; max-height: 200px; overflow-y: auto; font-family: monospace; font-size: 0.82rem;
    }
    .log-entry { padding: 2px 0; }
    .log-entry.next { color: #4fc3f7; }
    .log-entry.info { color: #ffb74d; }
    .log-entry.success { color: #66bb6a; }
    .tip { background: #e8f5e9; border-left: 4px solid #43a047; }
    .tip h2 { color: #2e7d32; }
    .tip ul { padding-left: 20px; }
    .tip li { margin: 6px 0; font-size: 0.9rem; color: #333; }
  `]
})
export class ReactiveFormsComponent implements OnInit, OnDestroy {
  registerForm!: FormGroup;
  logs: { text: string; type: string }[] = [];
  private subs: Subscription[] = [];

  constructor(
    private fb: FormBuilder,
    private usuariosService: UsuariosService
  ) {}

  ngOnInit(): void {
    this.registerForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email], [this.emailAsyncValidator.bind(this)]],
      ciudad: ['', Validators.required],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required],
    }, { validators: this.passwordMatchValidator });

    // Observar valueChanges del formulario completo
    const sub = this.registerForm.valueChanges.pipe(
      debounceTime(400)
    ).subscribe(values => {
      const filled = Object.entries(values)
        .filter(([_, v]) => v)
        .map(([k, _]) => k);
      this.logs.push({
        text: `[valueChanges] Campos con valor: ${filled.join(', ') || 'ninguno'}`,
        type: 'next'
      });
    });
    this.subs.push(sub);

    // Observar statusChanges
    const statusSub = this.registerForm.statusChanges.pipe(
      distinctUntilChanged()
    ).subscribe(status => {
      this.logs.push({ text: `[statusChanges] Estado: ${status}`, type: 'info' });
    });
    this.subs.push(statusSub);
  }

  // Validador async que consulta al servidor
  emailAsyncValidator(control: AbstractControl): Observable<ValidationErrors | null> {
    if (!control.value) return of(null);
    return of(control.value).pipe(
      debounceTime(500),
      switchMap(email => this.usuariosService.validateEmail(email)),
      map(res => {
        this.logs.push({
          text: `[asyncValidator] Email "${control.value}" → ${res.disponible ? 'disponible ✅' : 'ocupado ❌'}`,
          type: res.disponible ? 'success' : 'info'
        });
        return res.disponible ? null : { emailTaken: true };
      }),
      first()
    );
  }

  // Validador cross-field
  passwordMatchValidator(group: AbstractControl): ValidationErrors | null {
    const pass = group.get('password')?.value;
    const confirm = group.get('confirmPassword')?.value;
    return pass === confirm ? null : { passwordMismatch: true };
  }

  onSubmit(): void {
    if (this.registerForm.valid) {
      this.logs.push({ text: `[submit] ✅ Formulario válido: ${JSON.stringify(this.registerForm.value)}`, type: 'success' });
    }
  }

  ngOnDestroy(): void {
    this.subs.forEach(s => s.unsubscribe());
  }
}
