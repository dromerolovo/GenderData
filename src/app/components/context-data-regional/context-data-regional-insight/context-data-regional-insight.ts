import { Component, Input, OnChanges, inject, computed, input, signal, HostBinding } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { MapState } from '../../../services/state/map-state/map-state';
import { RegionalTopicKey } from '../../../services/state/context-data-regional/context-regional-insight-providers/context-data-regional-insight';
import { InformationTooltip } from '../../common/information-tooltip/information-tooltip';
import { InformationTooltipType } from '../../../services/information-tooltip/information-tooltip-content-builder';
import { getMetricOptionLabelKey, getTopicLabelKey } from '../../../core/ssot/topics';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';

const MIN_BAR_HEIGHT = 12;
const MAX_BAR_HEIGHT = 72;

@Component({
  selector: 'app-context-data-regional-insight',
  imports: [DecimalPipe, InformationTooltip, TranslocoPipe],
  templateUrl: './context-data-regional-insight.html',
  styleUrl: './context-data-regional-insight.scss',
})
export class ContextDataRegionalInsight implements OnChanges {
  private mapState = inject(MapState);
  private transloco = inject(TranslocoService);

  topic = input.required<RegionalTopicKey>();
  @Input() theme: 'purple' | 'pink' | 'yellow' | 'orange' = 'purple';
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

  get label(): string {
    return this.transloco.translate(getTopicLabelKey(this.topic()));
  }

  get casesLineTipKey(): string {
    return this.isRateMetric() ? 'rate' : 'cases';
  }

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
    const topic = this.topic();
    const filters = this.mapState.mapState$().filters[topic] ?? {};
    const metric = filters['metric'];
    if (metric === 'perThousand' || metric === 'perHundredThousand') {
      // Same helper the map filters use, so the label follows the gender
      // switcher ("...women" / "...men") instead of staying neutral.
      return this.transloco.translate(getMetricOptionLabelKey(topic, metric, filters));
    }
    return this.transloco.translate('map.tooltip.cases');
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

  /** "8º" in Spanish, "8th" in English — the English suffix depends on the number. */
  get departmentRankLabel(): string {
    const rank = this.departmentRank;
    if (rank === undefined || rank === null) return '';
    if (this.transloco.getActiveLang() !== 'en') return `${rank}º`;

    const lastTwo = rank % 100;
    const lastOne = rank % 10;
    // 11th, 12th and 13th break the 1st/2nd/3rd pattern.
    const suffix =
      lastTwo >= 11 && lastTwo <= 13 ? 'th'
      : lastOne === 1 ? 'st'
      : lastOne === 2 ? 'nd'
      : lastOne === 3 ? 'rd'
      : 'th';

    return `${rank}${suffix}`;
  }

}
