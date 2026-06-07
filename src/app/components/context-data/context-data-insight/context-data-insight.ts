import { Component, Input } from '@angular/core';
import { ContextDataInsight as InsightData } from '../../../services/state/context-data/context-insight-providers/context-data-insight';
import { FiveYearInsight } from './five-year-insight/five-year-insight';
import { CasesPerHourInsight } from './cases-per-hour-insight/cases-per-hour-insight';

@Component({
  selector: 'app-context-data-insight',
  imports: [FiveYearInsight, CasesPerHourInsight],
  templateUrl: './context-data-insight.html',
  styleUrls: ['./context-data-insight.scss'],
})
export class ContextDataInsight {
  @Input() insight!: InsightData;
  @Input() variant: 1 | 2 | 3 = 1;
}
