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

  readonly scaleMin = computed(() => {
    const intervals = this.legendState.legendState$().intervals;
    return intervals.length ? intervals[0].min : 0;
  });

  readonly scaleMax = computed(() => {
    const intervals = this.legendState.legendState$().intervals;
    return intervals.length ? intervals[intervals.length - 1].min : 0;
  });

  readonly scaleMid = computed(() =>
    Math.round((this.scaleMin() + this.scaleMax()) / 2)
  );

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
