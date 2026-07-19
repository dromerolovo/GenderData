import { Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { ContextDataBuilder } from '../../../services/state/context-data/context-data-builder';
import { MapState } from '../../../services/state/map-state/map-state';
import { DataState } from '../../../services/state/data-state/data-state';
import { ContextDataInsight as ContextDataInsightType } from '../../../services/state/context-data/context-insight-providers/context-data-insight';
import { ContextDataInsight } from '../context-data-insight/context-data-insight';
import { TOPICS } from '../../../core/ssot/topics';

type InsightEntry = { data: ContextDataInsightType; variant: 1 | 2 | 3 };

@Component({
  selector: 'app-context-data-area',
  imports: [ContextDataInsight],
  templateUrl: './context-data-area.html',
  styleUrl: './context-data-area.scss',
})
export class ContextDataArea {
  private contextDataBuilder = inject(ContextDataBuilder);
  private mapState = inject(MapState);
  private dataState = inject(DataState);

  private activeTopic = computed(() => this.mapState.mapState$().activeTopicKey);

  activeTopicLabel = computed(() => {
    const topic = this.activeTopic();
    return topic ? TOPICS[topic].label : 'Perú';
  });

  insights = signal<InsightEntry[] | null>(null);

  constructor() {
    effect(() => {
      this.activeTopic();
      this.dataState.geoData$();
      untracked(() => {
        this.insights.set([
          { data: this.contextDataBuilder.buildContextDataInsight('five-year-growth'), variant: 1 },
          { data: this.contextDataBuilder.buildContextDataInsight('cases-per-hour'), variant: 2 },
          { data: this.contextDataBuilder.buildContextDataInsight('five-year-growth'), variant: 3 },
        ]);
      });
    });
  }
}
