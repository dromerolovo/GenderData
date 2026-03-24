import { Component, Input, OnChanges } from '@angular/core';

const MIN_BAR_HEIGHT = 12;
const MAX_BAR_HEIGHT = 72;

@Component({
  selector: 'app-context-data-insight',
  imports: [],
  templateUrl: './context-data-insight.html',
  styleUrls: ['./context-data-insight.scss'],
})
export class ContextDataInsight implements OnChanges {
  @Input() dataHighlight!: String;
  @Input() description!: String;
  @Input() values!: [Number, Number, Number, Number, Number];
  @Input() years!: [Number, Number, Number, Number, Number];
  @Input() variant: 1 | 2 | 3 = 1;

  get labelClass(): string { return `insight-label-var${this.variant}`; }
  get cardClass(): string { return `insight-card insight-card--var${this.variant}`; }
  get barClass(): string { return `bar bar--var${this.variant}`; }
  get highlightMain(): string {
    const text = String(this.dataHighlight ?? '');
    const slashIndex = text.indexOf('/');
    return slashIndex >= 0 ? text.slice(0, slashIndex) : text;
  }

  get highlightSuffix(): string {
    const text = String(this.dataHighlight ?? '');
    const slashIndex = text.indexOf('/');
    return slashIndex >= 0 ? text.slice(slashIndex) : '';
  }

  barHeights: number[] = [];

  ngOnChanges() {
    this.computeBarHeights();
  }

  private computeBarHeights() {
    if (!this.values) return;
    const nums = this.values.map(v => Number(v));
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
