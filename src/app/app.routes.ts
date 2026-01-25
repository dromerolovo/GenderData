import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: '/mapa-peru/trafico-personas' },
  { path: 'mapa-peru', loadChildren: () => import('./pages/mapa-peru/mapa-peru.routes').then(m => m.MAPA_PERU_ROUTES) },
  { path: 'welcome', loadChildren: () => import('./pages/welcome/welcome.routes').then(m => m.WELCOME_ROUTES) },
  { path: 'themes', loadChildren: () => import('./pages/themes/themes.routes').then(m => m.THEMES_ROUTES) },
  { path: 'comparacion', loadComponent: () => import('./pages/scatter-page/scatter-page').then(m => m.ScatterPage) }
];
