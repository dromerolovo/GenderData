import { Routes } from '@angular/router';

export const MAPA_PERU_ROUTES: Routes = [
  {
    path: 'trafico-personas',
    loadComponent: () => import('./trafico-personas/trafico-personas').then(m => m.TraficoPersonasComponent)
  },
  {
    path: 'feminicidios',
    loadComponent: () => import('./feminicidios/feminicidios').then(m => m.FeminicidiosComponent)
  },
  {
    path: 'violencia',
    loadComponent: () => import('./violencia/violencia').then(m => m.ViolenciaComponent)
  }
];
