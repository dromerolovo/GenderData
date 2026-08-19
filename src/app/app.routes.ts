import { Routes } from '@angular/router';

export const routes: Routes = [
  {path: '', pathMatch: 'full', loadComponent: () => import('./components/landing/landing-page').then(m => m.LandingPage) },
  {path: 'home', loadComponent: () => import('./components/landing/landing-page').then(m => m.LandingPage) },
  {path: 'mapa-peru', loadComponent: () => import('./pages/mapa-peru/mapa-peru').then(m => m.MapaPeru) },
  {path: 'perfil-departamental', loadComponent: () => import('./pages/department-detail/department-detail').then(m => m.DepartmentDetail) },
  {path: 'comparacion', loadComponent: () => import('./pages/scatter-page/scatter-page').then(m => m.ScatterPage) },
  {path: 'metodologia', loadComponent: () => import('./pages/metodologia/metodologia').then(m => m.Metodologia) },
  {path: 'quienes-somos', loadComponent: () => import('./pages/about-us/about-us').then(m => m.AboutUs) },
  {path: 'desigualdad-genero', loadComponent: () => import('./pages/gender-inequality/gender-inequality').then(m => m.GenderInequality) },
];
