/**
 * Helpers para renderizar las secciones del laboratorio RxJS.
 * Proporciona funciones utilitarias para crear UI y manejar output.
 */
import { Subscription } from "rxjs";

// Almacena suscripciones activas para limpiarlas al cambiar de sección
let activeSubscriptions: Subscription[] = [];

/** Limpia todas las suscripciones activas */
export function cleanupSubscriptions(): void {
  activeSubscriptions.forEach((sub) => sub.unsubscribe());
  activeSubscriptions = [];
}

/** Registra una suscripción para limpieza automática */
export function trackSub(sub: Subscription): Subscription {
  activeSubscriptions.push(sub);
  return sub;
}

/** Renderiza HTML en el contenedor principal */
export function renderMain(html: string): void {
  cleanupSubscriptions();
  const main = document.getElementById("main")!;
  main.innerHTML = html;
}

/** Agrega una línea al output con clase CSS */
export function addLine(
  outputId: string,
  text: string,
  type: "next" | "error" | "complete" | "info" = "next"
): void {
  const output = document.getElementById(outputId);
  if (!output) return;
  const line = document.createElement("div");
  line.className = `line ${type}`;
  line.textContent = `${timestamp()} ${text}`;
  output.appendChild(line);
  output.scrollTop = output.scrollHeight;
}

/** Limpia un output */
export function clearOutput(outputId: string): void {
  const el = document.getElementById(outputId);
  if (el) el.innerHTML = "";
}

/** Timestamp para los logs */
function timestamp(): string {
  const now = new Date();
  return `[${now.toLocaleTimeString("es", { hour12: false })}.${String(now.getMilliseconds()).padStart(3, "0")}]`;
}

/** Genera HTML para una tarjeta de concepto */
export function card(title: string, content: string): string {
  return `<div class="card"><h2>${title}</h2>${content}</div>`;
}

/** Genera HTML para un bloque de concepto explicativo */
export function concept(text: string, isKeyPoint = false): string {
  return `<div class="concept ${isKeyPoint ? "key-point" : ""}">${text}</div>`;
}

/** Tipo para los detalles del panel de implementación */
interface CodeDetail {
  tag: "declaracion" | "entrada" | "salida" | "suscripcion" | "clave" | "teardown";
  label: string;
  text: string;
}

const TAG_LABELS: Record<string, string> = {
  declaracion: "Declaración",
  entrada: "Entrada",
  salida: "Salida",
  suscripcion: "Suscripción",
  clave: "Punto Clave",
  teardown: "Teardown / Limpieza",
};

/** Genera HTML para un panel de implementación con código y detalles */
export function codePanel(id: string, code: string, details: CodeDetail[]): string {
  const detailsHtml = details
    .map(
      (d) => `
      <div class="detail-section">
        <div class="detail-tag tag-${d.tag}">${TAG_LABELS[d.tag] || d.label}</div>
        <div class="detail-text">${d.text}</div>
      </div>`
    )
    .join("");

  return `
    <button class="btn btn-code" data-toggle-code="${id}">📄 Ver Implementación</button>
    <div class="code-panel" id="code-${id}">
      <div class="code-panel-header">⚡ Implementación</div>
      <div class="code-panel-body">
        <div class="code-panel-left"><pre>${escapeHtml(code.trim())}</pre></div>
        <div class="code-panel-right">${detailsHtml}</div>
      </div>
    </div>`;
}

/** Escape HTML para mostrar código de forma segura */
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/** Configura los toggles de paneles de código. Llamar DESPUÉS de renderMain. */
export function setupCodeToggles(): void {
  document.querySelectorAll<HTMLButtonElement>("[data-toggle-code]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.toggleCode!;
      const panel = document.getElementById(`code-${id}`);
      if (!panel) return;
      const isOpen = panel.classList.toggle("open");
      btn.classList.toggle("active", isOpen);
      btn.textContent = isOpen ? "✕ Cerrar Código" : "📄 Ver Implementación";
    });
  });
}
