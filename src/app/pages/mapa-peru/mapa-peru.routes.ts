import { Routes } from '@angular/router';

export const MAPA_PERU_ROUTES: Routes = [
  {
    path: 'trafico-personas',
    loadComponent: () => import('./trafico-personas/trafico-personas').then(m => m.TraficoPersonasComponent)
  },
  {
    path: 'embarazo-adolescente',
    loadComponent: () => import('./embarazo-adolescente/embarazo-adolescente').then(m => m.EmbarazoAdolescenteComponent)
  }
];
