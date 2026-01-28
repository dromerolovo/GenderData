import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  {
    path: '',
    renderMode: RenderMode.Client
  },
  {
    path: 'mapa-peru/:topic',
    renderMode: RenderMode.Prerender,
    async getPrerenderParams() {
      return [
        { topic: 'trafico-personas' },
        { topic: 'embarazo-adolescente' }
      ];
    }
  },
  {
    path: '**',
    renderMode: RenderMode.Prerender
  }
];
