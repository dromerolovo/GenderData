import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { NzCardModule } from 'ng-zorro-antd/card';
import { LegendState } from '../../../services/state/leyend-state/legend-state';

@Component({
  selector: 'app-map-legend',
  imports: [CommonModule, NzCardModule],
  templateUrl: './map-legend.html',
  styleUrls: ['./map-legend.scss'],
})
export class MapLegend {
    public legendState = inject(LegendState)

    getColorHex(color: number): string {
      return '#' + color.toString(16).padStart(6, '0');
  }
}
