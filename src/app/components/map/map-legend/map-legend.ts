import { CommonModule } from '@angular/common';
import { Component, HostListener, inject, OnInit } from '@angular/core';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { LegendState } from '../../../services/state/leyend-state/legend-state';

@Component({
  selector: 'app-map-legend',
  imports: [CommonModule, NzCardModule, NzIconModule],
  templateUrl: './map-legend.html',
  styleUrls: ['./map-legend.scss'],
})
export class MapLegend implements OnInit {
    private static readonly COLLAPSE_BREAKPOINT = 1400;
    public legendState = inject(LegendState)
    legendVisible = window.innerWidth >= MapLegend.COLLAPSE_BREAKPOINT;

    ngOnInit(): void {
      this.legendVisible = window.innerWidth >= MapLegend.COLLAPSE_BREAKPOINT;
    }

    @HostListener('window:resize')
    onResize(): void {
      this.legendVisible = window.innerWidth >= MapLegend.COLLAPSE_BREAKPOINT;
    }

    toggleLegend(): void {
      this.legendVisible = !this.legendVisible;
    }

    getColorHex(color: number): string {
      return '#' + color.toString(16).padStart(6, '0');
  }
}
