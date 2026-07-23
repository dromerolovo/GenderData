import { provideTransloco } from '@jsverse/transloco';
import { TranslocoInlineLoader } from '../i18n/transloco-inline.loader';

export function provideTranslocoTesting() {
  return provideTransloco({
    config: {
      availableLangs: ['es', 'en'],
      defaultLang: 'es',
      reRenderOnLangChange: true,
      prodMode: true,
    },
    loader: TranslocoInlineLoader,
  });
}
