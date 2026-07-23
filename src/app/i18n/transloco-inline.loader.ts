import { Injectable } from '@angular/core';
import { Translation, TranslocoLoader } from '@jsverse/transloco';

@Injectable({ providedIn: 'root' })
export class TranslocoInlineLoader implements TranslocoLoader {
  getTranslation(lang: string): Promise<Translation> {
    switch (lang) {
      case 'en':
        return import('./en.json').then((m) => m.default);
      case 'es':
      default:
        return import('./es.json').then((m) => m.default);
    }
  }
}
