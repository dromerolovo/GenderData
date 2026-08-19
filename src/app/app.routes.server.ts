import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  {
    path: '',
    renderMode: RenderMode.Prerender
  },
  {
    path: 'home',
    renderMode: RenderMode.Prerender
  },
  {
    path: 'mapa-peru',
    renderMode: RenderMode.Prerender
  },
  {
    path: 'quienes-somos',
    renderMode: RenderMode.Prerender
  },
  {
    path: 'desigualdad-genero',
    renderMode: RenderMode.Prerender
  },
  {
    path: '**',
    renderMode: RenderMode.Prerender
  }
];
