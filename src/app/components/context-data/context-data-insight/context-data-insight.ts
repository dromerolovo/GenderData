import { Component, Input } from '@angular/core';
import { ContextDataInsight as InsightData } from '../../../services/state/context-data/context-data-insight';
import { TranslocoPipe } from '@jsverse/transloco';

@Component({
  selector: 'app-context-data-insight',
  imports: [TranslocoPipe],
  templateUrl: './context-data-insight.html',
  styleUrls: ['./context-data-insight.scss'],
})
export class ContextDataInsight {
  @Input() insight!: InsightData;

  get cardClass(): string { return `insight-card insight-card--var${this.insight.variant}`; }
  get metricClass(): string { return `insight-metric insight-metric--var${this.insight.variant}`; }
  get dividerClass(): string { return `insight-divider insight-divider--var${this.insight.variant}`; }
}
