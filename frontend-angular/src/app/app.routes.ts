import { Routes } from '@angular/router';
import { LayoutComponent } from './layout/layout.component';

export const routes: Routes = [
  {
    path: '',
    component: LayoutComponent,
    children: [
      { path: '', loadComponent: () => import('./pages/home/home.component').then(m => m.HomeComponent) },
      { path: 'observables', loadComponent: () => import('./pages/observables/observables.component').then(m => m.ObservablesComponent) },
      { path: 'operators-transform', loadComponent: () => import('./pages/operators-transform/operators-transform.component').then(m => m.OperatorsTransformComponent) },
      { path: 'operators-filter', loadComponent: () => import('./pages/operators-filter/operators-filter.component').then(m => m.OperatorsFilterComponent) },
      { path: 'combination', loadComponent: () => import('./pages/combination/combination.component').then(m => m.CombinationComponent) },
      { path: 'subjects', loadComponent: () => import('./pages/subjects/subjects.component').then(m => m.SubjectsComponent) },
      { path: 'http-crud', loadComponent: () => import('./pages/http-crud/http-crud.component').then(m => m.HttpCrudComponent) },
      { path: 'reactive-search', loadComponent: () => import('./pages/reactive-search/reactive-search.component').then(m => m.ReactiveSearchComponent) },
      { path: 'error-handling', loadComponent: () => import('./pages/error-handling/error-handling.component').then(m => m.ErrorHandlingComponent) },
      { path: 'reactive-forms', loadComponent: () => import('./pages/reactive-forms/reactive-forms.component').then(m => m.ReactiveFormsComponent) },
      { path: 'realtime', loadComponent: () => import('./pages/realtime/realtime.component').then(m => m.RealtimeComponent) },
      { path: 'state-management', loadComponent: () => import('./pages/state-management/state-management.component').then(m => m.StateManagementComponent) },
      { path: 'unsubscribe', loadComponent: () => import('./pages/unsubscribe/unsubscribe.component').then(m => m.UnsubscribeComponent) },
      { path: '**', redirectTo: '' },
    ]
  }
];
