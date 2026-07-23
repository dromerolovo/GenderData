import { Injectable, inject } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { MapState } from '../map-state/map-state';
import { ContextDataInsight } from './context-data-insight';
import insightsDataEs from './context-data-insights.es.json';
import insightsDataEn from './context-data-insights.en.json';

@Injectable({
  providedIn: 'root',
})
export class ContextDataBuilder {
  private mapState = inject(MapState);
  private transloco = inject(TranslocoService);

  getInsights(): ContextDataInsight[] {
    const topic = this.mapState.mapState$().activeTopicKey;
    if (!topic) return [];

    const insightsData = this.transloco.getActiveLang() === 'en' ? insightsDataEn : insightsDataEs;
    return (insightsData as ContextDataInsight[]).filter(insight => insight.topic === topic);
  }
}
