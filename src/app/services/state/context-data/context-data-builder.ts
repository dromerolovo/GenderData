import { Injectable, inject } from '@angular/core';
import { MapState } from '../map-state/map-state';
import { ContextDataInsight } from './context-data-insight';
import insightsData from './context-data-insights.json';

@Injectable({
  providedIn: 'root',
})
export class ContextDataBuilder {
  private mapState = inject(MapState);

  getInsights(): ContextDataInsight[] {
    const topic = this.mapState.mapState$().activeTopicKey;
    if (!topic) return [];

    return (insightsData as ContextDataInsight[]).filter(insight => insight.topic === topic);
  }
}
