import tooltipContent from './information-tooltip-content.json';

export type InformationTooltipType = keyof typeof tooltipContent;

export interface TooltipEntry {
  label: string;
  content: string;
}

export class InformationTooltipContentBuilder {
  static getContent(type: InformationTooltipType): TooltipEntry[] {
    return tooltipContent[type];
  }
}
