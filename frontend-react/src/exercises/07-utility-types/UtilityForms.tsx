/**
 * ═══════════════════════════════════════════════════════════════════
 * EJERCICIO 07: Utility Types — Formularios de Creación vs Edición
 * ═══════════════════════════════════════════════════════════════════
 *
 * OBJETIVO: Usar Pick, Omit y Partial para crear tipos derivados
 * que representen formularios de creación y edición.
 *
 * INSTRUCCIONES:
 * - Reemplaza los tipos manuales con Utility Types (Omit, Pick, Partial)
 * - Corrige los handlers para usar CreateUserDTO, UpdateUserDTO
 */
import { useState } from "react";
import type { User, Product } from "../../types";

// ❌ PROBLEMA: Tipo duplicado manualmente en vez de usar Omit<User, "id">
interface CreateUserForm {
  id: number;        // ❌ No debería existir — el backend genera el id
  nombre: string;
  email: string;
  ciudad: string;
}

// ❌ PROBLEMA: Todos los campos son obligatorios (deberían ser opcionales excepto id)
interface EditUserForm {
  id: number;
  nombre: string;    // ❌ Debería ser opcional
  email: string;     // ❌ Debería ser opcional
  ciudad: string;    // ❌ Debería ser opcional
}

function CreateUserSection() {
  const [form, setForm] = useState<CreateUserForm>({ id: 0, nombre: "", email: "", ciudad: "" });
  const handleSubmit = (data: any) => { console.log("Creando:", data); };

  return (
    <div className="card">
      <h3>Crear Usuario</h3>
      <div className="ts-error">❌ El formulario incluye `id` que no debería existir.</div>
      <div className="form-group"><label>ID (no debería estar)</label>
        <input type="number" value={form.id} onChange={(e) => setForm({ ...form, id: Number(e.target.value) })} /></div>
      <div className="form-group"><label>Nombre</label>
        <input value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} /></div>
      <div className="form-group"><label>Email</label>
        <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
      <div className="form-group"><label>Ciudad</label>
        <input value={form.ciudad} onChange={(e) => setForm({ ...form, ciudad: e.target.value })} /></div>
      <button className="btn btn-primary" onClick={() => handleSubmit(form)}>Crear</button>
    </div>
  );
}

function EditUserSection() {
  const mockUser: User = { id: 1, nombre: "Linda Montoya", email: "lmontoya@test.com", ciudad: "Santander" };
  const [form, setForm] = useState<EditUserForm>({ id: mockUser.id, nombre: mockUser.nombre, email: mockUser.email, ciudad: mockUser.ciudad });
  const handleUpdate = (data: any) => { console.log("Actualizando:", data); };

  return (
    <div className="card">
      <h3>Editar Usuario (ID: {form.id})</h3>
      <div className="ts-error">❌ Todos los campos son obligatorios. Con Partial solo enviarías lo que cambió.</div>
      <div className="form-group"><label>Nombre</label>
        <input value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} /></div>
      <div className="form-group"><label>Email</label>
        <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
      <div className="form-group"><label>Ciudad</label>
        <input value={form.ciudad} onChange={(e) => setForm({ ...form, ciudad: e.target.value })} /></div>
      <button className="btn btn-primary" onClick={() => handleUpdate(form)}>Guardar</button>
    </div>
  );
}

export default function UtilityFormsExercise() {
  return (
    <div>
      <div className="page-header">
        <h2>07 · Utility Types — Formularios</h2>
        <p>Ejercicio: Reemplaza tipos manuales con <code>Omit</code>, <code>Pick</code> y <code>Partial</code>.</p>
        <span className="tag exercise">ejercicio</span>
        <span className="tag utility">Utility Types</span>
      </div>
      <div className="code-hint">
{`// PISTA:
type CreateUserDTO = Omit<User, "id">;
type UpdateUserDTO = Pick<User, "id"> & Partial<Omit<User, "id">>;`}
      </div>
      <div className="compare-grid">
        <CreateUserSection />
        <EditUserSection />
      </div>
    </div>
  );
}
