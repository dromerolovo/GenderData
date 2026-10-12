import { Component, computed, inject, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NzRadioModule } from 'ng-zorro-antd/radio';
import { FormsModule } from '@angular/forms';
import { LegendState } from '../../../services/state/leyend-state/legend-state';
import { MapState } from '../../../services/state/map-state/map-state';
import { getTopicLabelKey, getMetricOptionLabelKey, isRateMetric } from '../../../core/ssot/topics';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';

@Component({
  selector: 'app-map-density-scale',
  imports: [CommonModule, NzRadioModule, FormsModule, TranslocoPipe],
  templateUrl: './map-density-scale.html',
  styleUrl: './map-density-scale.scss',
})
export class MapDensityScale {
  @Input() forceEmptyState = false;

  public legendState = inject(LegendState);
  public mapState = inject(MapState);
  private transloco = inject(TranslocoService);

  readonly emptyStateColors = ['#FAF5FF', '#E8CEFD', '#D09DFB', '#B96CF9', '#A23BF7', '#8B0AF5', '#520693', '#1C0231'];

  private readonly isPerThousand = computed(() => {
    return isRateMetric(this.mapState.getActiveFilter().metric);
  });

  private formatScale(val: number): string {
    return this.isPerThousand()
      ? val.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
      : Math.round(val).toLocaleString('en-US');
  }

  readonly scaleMin = computed(() => this.formatScale(this.legendState.legendState$().dataMin));

  readonly scaleMax = computed(() => this.formatScale(this.legendState.legendState$().dataMax));

  readonly scaleMid = computed(() => {
    const mid = (this.legendState.legendState$().dataMin + this.legendState.legendState$().dataMax) / 2;
    return this.formatScale(mid);
  });

  getColorHex(color: number): string {
    return '#' + color.toString(16).padStart(6, '0');
  }

  get metricLabel(): string {
    const activeTopic = this.mapState.mapState$().activeTopicKey;
    if (!activeTopic || activeTopic === 'population') {
      return this.transloco.translate(getTopicLabelKey('population'));
    }
    const filter = this.mapState.getActiveFilter();
    if (filter.metric === null || filter.metric === 'incidences') {
      return this.transloco.translate('map.scale.casesByDepartment');
    }
    return this.transloco.translate(getMetricOptionLabelKey(activeTopic, filter.metric, filter));
  }
}
