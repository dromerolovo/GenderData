import { Component, inject } from '@angular/core';
import { getTopicLabelKey, getMetricOptionLabelKey, getRatePopulation, getRatePopulationLabelKey, RatePopulation } from '../../../core/ssot/topics';
import { ScatterState, VariableConfig } from '../../../services/state/scatter-state/scatter-state';
import { TranslocoService } from '@jsverse/transloco';

@Component({
  selector: 'app-scatter-axis-labels',
  standalone: true,
  imports: [],
  templateUrl: './scatter-axis-labels.html',
  styleUrl: './scatter-axis-labels.scss',
})
export class ScatterAxisLabels {
  private scatterState = inject(ScatterState);
  private transloco = inject(TranslocoService);

  get xLabel(): { primary: string; secondary: string } {
    const comparison = this.scatterState.comparison();
    return this.buildAxisLabelParts(comparison.varA, 'comparison.indicator1');
  }

  get yLabel(): { primary: string; secondary: string } {
    const comparison = this.scatterState.comparison();
    return this.buildAxisLabelParts(comparison.varB, 'comparison.indicator2');
  }

  private buildAxisLabelParts(variable: VariableConfig, fallbackKey: string): { primary: string; secondary: string } {
    const topic = variable.topic;
    const topicLabel = topic ? this.transloco.translate(getTopicLabelKey(topic)) : this.transloco.translate(fallbackKey);
    const metricValue = variable.filters.metric;

    if (metricValue === null || !topic) {
      return {
        primary: topicLabel,
        secondary: '',
      };
    }

    const rawMetricLabel = this.transloco.translate(getMetricOptionLabelKey(topic, metricValue, variable.filters));
    const population = getRatePopulation(topic, variable.filters);

    return {
      primary: topicLabel,
      secondary: this.abbreviateMetricLabel(rawMetricLabel, metricValue, population),
    };
  }

  private abbreviateMetricLabel(metricLabel: string, metricValue: string, population: RatePopulation): string {
    let perUnit: number;
    if (metricValue === 'perHundredThousand') {
      perUnit = 100_000;
    } else if (metricValue === 'perThousand') {
      perUnit = 1_000;
    } else {
      return metricLabel;
    }

    const isEnglish = this.transloco.getActiveLang() === 'en';
    const thousands = perUnit / 1000;
    const abbreviated = Number.isInteger(thousands)
      ? String(thousands)
      : thousands.toLocaleString(isEnglish ? 'en-US' : 'es-PE', { maximumFractionDigits: 1 });

    const unit = this.transloco.translate(getRatePopulationLabelKey(population));
    return isEnglish ? `${abbreviated}k ${unit}` : `${abbreviated} mil ${unit}`;
  }
}
