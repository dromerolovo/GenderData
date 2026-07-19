import { Component, computed, inject } from '@angular/core';
import { ContextDataBuilder } from '../../../services/state/context-data/context-data-builder';
import { MapState } from '../../../services/state/map-state/map-state';
import { ContextDataInsight } from '../context-data-insight/context-data-insight';
import { TOPICS } from '../../../core/ssot/topics';

@Component({
  selector: 'app-context-data-area',
  imports: [ContextDataInsight],
  templateUrl: './context-data-area.html',
  styleUrl: './context-data-area.scss',
})
export class ContextDataArea {
  private contextDataBuilder = inject(ContextDataBuilder);
  private mapState = inject(MapState);

  private activeTopic = computed(() => this.mapState.mapState$().activeTopicKey);

  activeTopicLabel = computed(() => {
    const topic = this.activeTopic();
    return topic ? TOPICS[topic].label : 'Perú';
  });

  insights = computed(() => {
    this.activeTopic();
    return this.contextDataBuilder.getInsights();
  });
}
