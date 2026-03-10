import { Component, Input, OnChanges } from '@angular/core';

const MIN_BAR_HEIGHT = 60;
const MAX_BAR_HEIGHT = 100;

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

    this.barHeights = nums.map(v =>
      range > 0
        ? MIN_BAR_HEIGHT + ((v - min) / range) * (MAX_BAR_HEIGHT - MIN_BAR_HEIGHT)
        : MAX_BAR_HEIGHT
    );
  }
}
