import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NzRadioModule } from 'ng-zorro-antd/radio';
import { FormsModule } from '@angular/forms';
import { LegendState } from '../../../services/state/leyend-state/legend-state';
import { MapState } from '../../../services/state/map-state/map-state';
import { TOPICS, getEffectiveOptions } from '../../../core/ssot/topics';
import { FilterDescriptor } from '../../../types/FilterTypes';

@Component({
  selector: 'app-map-density-scale',
  imports: [CommonModule, NzRadioModule, FormsModule],
  templateUrl: './map-density-scale.html',
  styleUrl: './map-density-scale.scss',
})
export class MapDensityScale {
  public legendState = inject(LegendState);
  public mapState = inject(MapState);

  private readonly isPerThousand = computed(() => {
    const metric = this.mapState.getActiveFilter()['metric'];
    return metric === 'perHundredThousand' || metric === 'perThousand';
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

  readonly metricOptions = computed(() => {
    const topic = this.mapState.mapState$().activeTopicKey;
    const filters = TOPICS[topic].filters as Record<string, FilterDescriptor<string | number>>;
    return filters['metric']?.options ?? null;
  });

  readonly currentMetric = computed(() =>
    this.mapState.getActiveFilter()['metric'] ?? null
  );


  getColorHex(color: number): string {
    return '#' + color.toString(16).padStart(6, '0');
  }

  setMetric(value: string): void {
    const topic = this.mapState.mapState$().activeTopicKey;
    this.mapState.updateFilterValue(topic, 'metric', value);

    const updatedFilter = this.mapState.getActiveFilter();
    const filters = TOPICS[topic].filters as Record<string, FilterDescriptor<string | number>>;
    for (const [fKey, descriptor] of Object.entries(filters)) {
      if (!descriptor.optionFilter) continue;
      const effective = getEffectiveOptions(topic, fKey, updatedFilter);
      const currentVal = updatedFilter[fKey];
      if (!effective.some(opt => opt.value === currentVal)) {
        this.mapState.updateFilterValue(topic, fKey, effective[0].value);
      }
    }
  }

  get metricLabel(): string {
    const options = this.metricOptions();
    const current = this.currentMetric();
    const activeTopic = this.mapState.mapState$().activeTopicKey;
    if(activeTopic === 'population') {
      return "Población";
    }
    return options?.find(opt => opt.value === current)?.label ?? 'Casos';
  }
}
