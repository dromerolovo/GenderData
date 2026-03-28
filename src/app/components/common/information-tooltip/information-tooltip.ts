import { Component, Input, ViewChild, ElementRef } from '@angular/core';
import { NgStyle } from '@angular/common';
import {
  InformationTooltipContentBuilder,
  InformationTooltipType,
  TooltipEntry,
} from '../../../services/information-tooltip/information-tooltip-content-builder';

@Component({
  selector: 'app-information-tooltip',
  imports: [NgStyle],
  templateUrl: './information-tooltip.html',
  styleUrl: './information-tooltip.scss',
})
export class InformationTooltip {
  @Input({ required: true }) tooltipType!: InformationTooltipType;
  @Input() width?: number;
  @ViewChild('icon') iconRef!: ElementRef<HTMLImageElement>;

  panelVisible = false;
  panelStyle: Record<string, string> = {};

  get entries(): TooltipEntry[] {
    return InformationTooltipContentBuilder.getContent(this.tooltipType);
  }

  onMouseEnter(): void {
    const rect = this.iconRef.nativeElement.getBoundingClientRect();
    this.panelStyle = {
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
