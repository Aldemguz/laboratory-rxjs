import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, switchMap, tap } from 'rxjs';
import { Tarea } from '../models/tarea.model';
import { TareasService } from './tareas.service';

@Injectable({ providedIn: 'root' })
export class StoreService {
  // ═══ BehaviorSubject como store central ═══
  private tareasSubject = new BehaviorSubject<Tarea[]>([]);
  private loadingSubject = new BehaviorSubject<boolean>(false);
  private filtroSubject = new BehaviorSubject<string>('todas');

  // ═══ Observables públicos (solo lectura) ═══
  readonly tareas$ = this.tareasSubject.asObservable();
  readonly loading$ = this.loadingSubject.asObservable();
  readonly filtro$ = this.filtroSubject.asObservable();

  // ═══ Selector derivado: tareas filtradas ═══
  get tareasFiltradas$(): Observable<Tarea[]> {
    return new Observable<Tarea[]>((subscriber) => {
      const sub = this.filtro$.pipe(
        switchMap((filtro) =>
          this.tareas$.pipe(
            tap((tareas) => {
              let resultado: Tarea[];
              switch (filtro) {
                case 'completadas':
                  resultado = tareas.filter((t) => t.completada);
                  break;
                case 'pendientes':
                  resultado = tareas.filter((t) => !t.completada);
                  break;
                default:
                  resultado = tareas;
              }
              subscriber.next(resultado);
            })
          )
        )
      ).subscribe();
      return () => sub.unsubscribe();
    });
  }

  get stats$(): Observable<{ total: number; completadas: number; pendientes: number }> {
    return new Observable((subscriber) => {
      const sub = this.tareas$.subscribe((tareas) => {
        subscriber.next({
          total: tareas.length,
          completadas: tareas.filter((t) => t.completada).length,
          pendientes: tareas.filter((t) => !t.completada).length,
        });
      });
      return () => sub.unsubscribe();
    });
  }

  constructor(private tareasService: TareasService) {}

  cargarTareas(): void {
    this.loadingSubject.next(true);
    this.tareasService.getAll().subscribe({
      next: (tareas) => {
        this.tareasSubject.next(tareas);
        this.loadingSubject.next(false);
      },
      error: () => this.loadingSubject.next(false),
    });
  }

  agregarTarea(titulo: string, prioridad: string): void {
    this.tareasService.create({ titulo, prioridad }).subscribe((nueva) => {
      const actual = this.tareasSubject.getValue();
      this.tareasSubject.next([...actual, nueva]);
    });
  }

  toggleTarea(id: number): void {
    const actual = this.tareasSubject.getValue();
    const tarea = actual.find((t) => t.id === id);
    if (!tarea) return;
    this.tareasService.update(id, { completada: !tarea.completada }).subscribe((updated) => {
      this.tareasSubject.next(actual.map((t) => (t.id === id ? updated : t)));
    });
  }

  eliminarTarea(id: number): void {
    this.tareasService.delete(id).subscribe(() => {
      const actual = this.tareasSubject.getValue();
      this.tareasSubject.next(actual.filter((t) => t.id !== id));
    });
  }

  setFiltro(filtro: string): void {
    this.filtroSubject.next(filtro);
  }
}
