import { Component, Input, OnChanges, inject, computed, input, signal, HostBinding } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { MapState } from '../../../services/state/map-state/map-state';
import { RegionalTopicKey } from '../../../services/state/context-data-regional/context-regional-insight-providers/context-data-regional-insight';
import { InformationTooltip } from '../../common/information-tooltip/information-tooltip';
import { InformationTooltipType } from '../../../services/information-tooltip/information-tooltip-content-builder';

const MIN_BAR_HEIGHT = 12;
const MAX_BAR_HEIGHT = 72;

@Component({
  selector: 'app-context-data-regional-insight',
  imports: [DecimalPipe, InformationTooltip],
  templateUrl: './context-data-regional-insight.html',
  styleUrl: './context-data-regional-insight.scss',
})
export class ContextDataRegionalInsight implements OnChanges {
  private mapState = inject(MapState);

  topic = input.required<RegionalTopicKey>();
  @Input() theme: 'purple' | 'pink' | 'yellow' | 'orange' = 'purple';
  @Input() label!: string;
  @Input() values!: [number, number, number, number, number];
  @Input() years!: [number, number, number, number, number];
  @Input() diffPercentage?: number;
  @Input() percentageOfTotal?: number;
  @Input() departmentRank?: number;

  selectedYear = computed(() => {
    const state = this.mapState.mapState$();
    return state.filters[this.topic()]['year'] as number;
  });

  private valuesSignal = signal<[number, number, number, number, number] | null>(null);
  hoveredIndex = signal<number | null>(null);

  selectedYearCases = computed(() => {
    const year = this.selectedYear();
    const values = this.valuesSignal();
    if (!values || !this.years) return null;
    const index = this.years.indexOf(year);
    return index === -1 ? null : values[index];
  });

  selectedGender = computed(() => {
    const gender = this.mapState.mapState$().filters[this.topic()]?.['gender'];
    return gender === 'male' ? 'hombre' : 'mujer';
  });

  isRateMetric = computed(() => {
    const metric = this.mapState.mapState$().filters[this.topic()]?.['metric'];
    return metric === 'perHundredThousand' || metric === 'perThousand';
  });

  tooltipTypeForMetric = computed((): InformationTooltipType =>
    this.isRateMetric() ? 'indicators-regional-rates' : 'indicators-regional-cases'
  );

  casesLineTipLabel = computed(() =>
    this.isRateMetric() ? 'Por cada 100,000/1,000 hab' : 'Casos'
  );

  comparisonLineTipLabel = computed(() =>
    this.isRateMetric() ? 'Versus Perú' : '% del total nacional'
  );

  rankingLineTipLabel = computed(() =>
    this.isRateMetric() ? 'Ranking nacional' : 'Ranking nacional:'
  );

  @HostBinding('attr.data-theme')
  get themeAttr() { return this.theme; }

  get barClass(): string {
    return 'bar';
  }

  barHeights: number[] = [];

  ngOnChanges(): void {
    this.valuesSignal.set(this.values ?? null);
    this.computeBarHeights();
  }

  private computeBarHeights(): void {
    if (!this.values) {
      return;
    }

    const nums = this.values.map(value => Number(value));
    const min = Math.min(...nums);
    const max = Math.max(...nums);
    const range = max - min;

    if (range === 0) {
      const fallbackHeight = max === 0 ? MIN_BAR_HEIGHT : MAX_BAR_HEIGHT;
      this.barHeights = nums.map(() => fallbackHeight);
      return;
    }

    this.barHeights = nums.map(value =>
      MIN_BAR_HEIGHT + ((value - min) / range) * (MAX_BAR_HEIGHT - MIN_BAR_HEIGHT)
    );
  }

  get metricLabel() {
    const metric = this.mapState.mapState$().filters[this.topic()]?.['metric'];
    if (metric === 'perThousand') return 'Tasa por 1,000 hab';
    if (metric === 'perHundredThousand') return 'Tasa por 100 mil hab';
    return 'Casos';
  }

  get hasDiffPercentage(): boolean {
    return this.diffPercentage !== undefined && this.diffPercentage !== null;
  }

  get isDiffPositive(): boolean {
    return (this.diffPercentage ?? 0) >= 0;
  }

  get absDiffPercentage(): number {
    return Math.abs(this.diffPercentage ?? 0);
  }

  get hasDepartmentRank(): boolean {
    return this.departmentRank !== undefined && this.departmentRank !== null;
  }

}
