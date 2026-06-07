import { Component, Input, OnChanges } from '@angular/core';
import { CasesPerHourInsight as CasesPerHourInsightData } from '../../../../services/state/context-data/context-insight-providers/context-data-insight';

const MIN_BAR_HEIGHT = 12;
const MAX_BAR_HEIGHT = 72;

@Component({
  selector: 'app-cases-per-hour-insight',
  imports: [],
  templateUrl: './cases-per-hour-insight.html',
  styleUrls: ['./cases-per-hour-insight.scss'],
})
export class CasesPerHourInsight implements OnChanges {
  @Input() insight!: CasesPerHourInsightData;
  @Input() variant: 1 | 2 | 3 = 1;

  get labelClass(): string { return `insight-label-var${this.variant}`; }
  get cardClass(): string { return `insight-card insight-card--var${this.variant}`; }
  get barClass(): string { return `bar bar--var${this.variant}`; }

  get highlightMain(): string {
    const text = String(this.insight.dataHighlight ?? '');
    const slashIndex = text.indexOf('/');
    return slashIndex >= 0 ? text.slice(0, slashIndex) : text;
  }

  get highlightSuffix(): string {
    const text = String(this.insight.dataHighlight ?? '');
    const slashIndex = text.indexOf('/');
    return slashIndex >= 0 ? text.slice(slashIndex) : '';
  }

  barHeights: number[] = [];

  ngOnChanges() {
    this.computeBarHeights();
  }

  private computeBarHeights() {
    if (!this.insight?.values) return;
    const nums = this.insight.values.map(v => Number(v));
    const min = Math.min(...nums);
    const max = Math.max(...nums);
    const range = max - min;

    if (range === 0) {
      const fallbackHeight = max === 0 ? MIN_BAR_HEIGHT : MAX_BAR_HEIGHT;
      this.barHeights = nums.map(() => fallbackHeight);
      return;
    }

    this.barHeights = nums.map(v =>
      MIN_BAR_HEIGHT + ((v - min) / range) * (MAX_BAR_HEIGHT - MIN_BAR_HEIGHT)
    );
  }
}
