import { Routes } from '@angular/router';

export const routes: Routes = [
  {path: '', pathMatch: 'full', redirectTo: '/mapa-peru' },
  {path: 'mapa-peru', loadComponent: () => import('./pages/mapa-peru/mapa-peru').then(m => m.MapaPeru) },
  {path: 'comparacion', loadComponent: () => import('./pages/scatter-page/scatter-page').then(m => m.ScatterPage) },
];
