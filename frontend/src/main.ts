/**
 * ═══════════════════════════════════════════════════════════════════
 * MAIN: Punto de entrada del laboratorio RxJS
 * ═══════════════════════════════════════════════════════════════════
 *
 * Maneja la navegación entre secciones y carga cada módulo de RxJS.
 */
import { renderObservables } from "./sections/01-observables";
import { renderSubjects } from "./sections/02-subjects";
import { renderCreation } from "./sections/03-creation-operators";
import { renderTransform } from "./sections/04-transform-operators";
import { renderFilter } from "./sections/05-filter-operators";
import { renderCombination } from "./sections/06-combination-operators";
import { renderError } from "./sections/07-error-handling";
import { renderPatterns } from "./sections/08-patterns";

// ═══ CONCEPTO: Mapa de secciones tipado ═══
const sections: Record<string, () => void> = {
  observables: renderObservables,
  subjects: renderSubjects,
  creation: renderCreation,
  transform: renderTransform,
  filter: renderFilter,
  combination: renderCombination,
  error: renderError,
  patterns: renderPatterns,
};

// ═══ Navegación ═══
const nav = document.getElementById("nav")!;

nav.addEventListener("click", (e) => {
  const target = e.target as HTMLButtonElement;
  if (!target.dataset.section) return;

  // Actualizar botón activo
  nav.querySelectorAll("button").forEach((btn) => btn.classList.remove("active"));
  target.classList.add("active");

  // Renderizar sección
  const section = target.dataset.section;
  if (sections[section]) {
    sections[section]();
  }
});

// Cargar sección inicial
renderObservables();
