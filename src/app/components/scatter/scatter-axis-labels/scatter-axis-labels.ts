import { Component, inject } from '@angular/core';
import { TOPICS, TopicKey } from '../../../core/ssot/topics';
import { ScatterState, VariableConfig } from '../../../services/state/scatter-state/scatter-state';

@Component({
  selector: 'app-scatter-axis-labels',
  standalone: true,
  imports: [],
  templateUrl: './scatter-axis-labels.html',
  styleUrl: './scatter-axis-labels.scss',
})
export class ScatterAxisLabels {
  private scatterState = inject(ScatterState);

  get xLabel(): { primary: string; secondary: string } {
    const comparison = this.scatterState.comparison();
    return this.buildAxisLabelParts(comparison.varA, 'Indicador 1');
  }

  get yLabel(): { primary: string; secondary: string } {
    const comparison = this.scatterState.comparison();
    return this.buildAxisLabelParts(comparison.varB, 'Indicador 2');
  }

  private buildAxisLabelParts(variable: VariableConfig, fallbackPrimary: string): { primary: string; secondary: string } {
    const topicConfig = variable.topic ? (TOPICS as Record<string, typeof TOPICS[TopicKey]>)[variable.topic] : undefined;
    const topicLabel = topicConfig?.label ?? fallbackPrimary;
    const metricValue = variable.filters?.['metric'];

    if (metricValue === undefined || metricValue === null || !topicConfig) {
      return {
        primary: topicLabel,
        secondary: '',
      };
    }

    const metricOptions = (
      topicConfig.filters as Record<string, { options?: ReadonlyArray<{ label: string; value: unknown }> }>
    )['metric']?.options;

    const rawMetricLabel = metricOptions?.find((option) => option.value === metricValue)?.label ?? String(metricValue);

    return {
      primary: topicLabel,
      secondary: this.abbreviateMetricLabel(rawMetricLabel),
    };
  }

  private abbreviateMetricLabel(metricLabel: string): string {
    const normalized = metricLabel.trim();
    const match = normalized.match(/^(Por cada)\s+([\d,\.]+)\s*hab\.?$/i);

    if (!match) {
      return metricLabel;
    }

    const rawNumber = match[2].replace(/,/g, '');
    const numericValue = Number(rawNumber);

    if (!Number.isFinite(numericValue) || numericValue < 1000) {
      return metricLabel;
    }

    const thousands = numericValue / 1000;
    const abbreviated = Number.isInteger(thousands)
      ? String(thousands)
      : thousands.toLocaleString('es-PE', { maximumFractionDigits: 1 });

    return `${abbreviated}mil hab`;
  }
}
