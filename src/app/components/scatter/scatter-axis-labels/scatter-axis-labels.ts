import { Component, inject } from '@angular/core';
import { TOPICS, TopicKey, getTopicLabelKey, getOptionLabelKey } from '../../../core/ssot/topics';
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
    const topicConfig = variable.topic ? (TOPICS as Record<string, typeof TOPICS[TopicKey]>)[variable.topic] : undefined;
    const topicLabel = variable.topic ? this.transloco.translate(getTopicLabelKey(variable.topic as TopicKey)) : this.transloco.translate(fallbackKey);
    const metricValue = variable.filters?.['metric'];

    if (metricValue === undefined || metricValue === null || !topicConfig) {
      return {
        primary: topicLabel,
        secondary: '',
      };
    }

    const rawMetricLabel = this.transloco.translate(getOptionLabelKey('metric', metricValue as string | number));

    return {
      primary: topicLabel,
      secondary: this.abbreviateMetricLabel(rawMetricLabel, metricValue as string),
    };
  }

  private abbreviateMetricLabel(metricLabel: string, metricValue: string): string {
    let perUnit: number;
    if (metricValue === 'perHundredThousand') {
      perUnit = 100_000;
    } else if (metricValue === 'perThousand') {
      perUnit = 1_000;
    } else {
      return metricLabel;
    }

    const thousands = perUnit / 1000;
    const abbreviated = Number.isInteger(thousands)
      ? String(thousands)
      : thousands.toLocaleString(this.transloco.getActiveLang() === 'en' ? 'en-US' : 'es-PE', { maximumFractionDigits: 1 });

    const inhabitants = this.transloco.translate('common.inhabitants');
    return `${abbreviated}k ${inhabitants}`;
  }
}
