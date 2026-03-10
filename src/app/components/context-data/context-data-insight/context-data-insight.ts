import { Component, Input, OnChanges } from '@angular/core';
import { DownwardsHalfClassifier } from '../../../core/services/classifier/providers/DownwardsHalfClassifier';

const NUM_CLASSES = 4;
const MAX_BAR_HEIGHT = 100;

@Component({
  selector: 'app-context-data-insight',
  imports: [],
  templateUrl: './context-data-insight.html',
  styleUrls: ['./context-data-insight.scss'],
})
export class ContextDataInsight implements OnChanges {
  @Input() dataHighlight!: Number;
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
    const classifier = new DownwardsHalfClassifier();
    const intervals = classifier.getIntervals(nums, NUM_CLASSES);

    this.barHeights = nums.map(v => {
      let classIndex = 0;
      for (let i = 0; i < intervals.length - 1; i++) {
        if (v >= intervals[i]) {
          classIndex = i;
        }
      }
      return Math.min(((classIndex + 1) / NUM_CLASSES) * MAX_BAR_HEIGHT, MAX_BAR_HEIGHT);
    });
  }
}
