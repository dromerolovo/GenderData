import { Injectable, inject } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import tooltipContentEs from './information-tooltip-content.es.json';
import tooltipContentEn from './information-tooltip-content.en.json';

export type InformationTooltipType = keyof typeof tooltipContentEs;

export interface TooltipEntry {
  key: string;
  label: string;
  content: string;
}

@Injectable({ providedIn: 'root' })
export class InformationTooltipContentBuilder {
  private transloco = inject(TranslocoService);

  getContent(type: InformationTooltipType): TooltipEntry[] {
    const tooltipContent = this.transloco.getActiveLang() === 'en' ? tooltipContentEn : tooltipContentEs;
    return tooltipContent[type];
  }
}
