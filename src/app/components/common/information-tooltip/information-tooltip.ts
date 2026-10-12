import { Component, Input, ViewChild, ElementRef, inject } from '@angular/core';
import { NgStyle } from '@angular/common';
import { TranslocoPipe } from '@jsverse/transloco';
import {
  InformationTooltipContentBuilder,
  InformationTooltipType,
  TooltipEntry,
} from '../../../services/information-tooltip/information-tooltip-content-builder';

@Component({
  selector: 'app-information-tooltip',
  imports: [NgStyle, TranslocoPipe],
  templateUrl: './information-tooltip.html',
  styleUrl: './information-tooltip.scss',
})
export class InformationTooltip {
  private contentBuilder = inject(InformationTooltipContentBuilder);

  @Input({ required: true }) tooltipType!: InformationTooltipType;
  @Input() filterKey?: string | null;
  @Input() width?: number;
  @Input() direction: 'right' | 'left' = 'right';
  @ViewChild('icon') iconRef!: ElementRef<HTMLImageElement>;

  panelVisible = false;
  panelStyle: Record<string, string> = {};

  get entries(): TooltipEntry[] {
    const all = this.contentBuilder.getContent(this.tooltipType);
    if (!this.filterKey) return all;
    return all.filter(e => e.key === this.filterKey);
  }

  get hasEntries(): boolean {
    return this.entries.length > 0;
  }

  onMouseEnter(): void {
    const rect = this.iconRef.nativeElement.getBoundingClientRect();
    const w = this.width ?? 280;
    this.panelStyle = this.direction === 'left'
      ? {
          top: `${rect.top + rect.height / 2}px`,
          left: `${rect.left - w - 8}px`,
          transform: 'translateY(-50%)',
          width: `${w}px`,
          maxWidth: `${w}px`,
        }
      : {
          top: `${rect.top + rect.height / 2}px`,
          left: `${rect.right + 8}px`,
          transform: 'translateY(-50%)',
          ...(this.width ? { width: `${this.width}px`, maxWidth: `${this.width}px` } : {}),
        };
    this.panelVisible = true;
  }

  onMouseLeave(): void {
    this.panelVisible = false;
  }
}
