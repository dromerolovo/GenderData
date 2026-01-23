import { Routes } from '@angular/router';

export const MAPA_PERU_ROUTES: Routes = [
  {
    path: ':topic',
    loadComponent: () => import('./mapa-peru').then(m => m.MapaPeru)
  },
  {
    path: '',
    redirectTo: 'trafico-personas',
    pathMatch: 'full'
  }
];