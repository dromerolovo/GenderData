import { Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { ContextDataBuilder } from '../../../services/state/context-data/context-data-builder';
import { MapState } from '../../../services/state/map-state/map-state';
import { DataState } from '../../../services/state/data-state/data-state';
import { ContextDataInsight as ContextDataInsightType } from '../../../services/state/context-data/context-insight-providers/context-data-insight';
import { ContextDataInsight } from '../context-data-insight/context-data-insight';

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

  insight = signal<ContextDataInsightType[] | null>(null);

  constructor() {
    effect(() => {
      this.activeTopic();
      this.dataState.geoData$();
      untracked(() => {
        this.insight.set([
          this.contextDataBuilder.buildContextDataInsight('five-year-growth'),
          this.contextDataBuilder.buildContextDataInsight('cases-per-hour'),
          this.contextDataBuilder.buildContextDataInsight('five-year-growth'),
        ]);
      });
    });
  }
}
