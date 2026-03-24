import { Injectable, inject } from '@angular/core';
import { DataState } from '../data-state/data-state';
import { MapState } from '../map-state/map-state';
import { ContextDataRegionalInsight, RegionalTopicKey } from './context-regional-insight-providers/context-data-regional-insight';
import { DepartmentTopicInsightProvider } from './context-regional-insight-providers/context-data-regional-insight-providers';

@Injectable({
  providedIn: 'root',
})
export class ContextDataRegionalBuilder {
  private mapState = inject(MapState);
  private dataState = inject(DataState);

  buildContextDataRegionalInsight(topic: RegionalTopicKey): ContextDataRegionalInsight {
    const provider = new DepartmentTopicInsightProvider(this.mapState, this.dataState, topic);
    return provider.getInsight();
  }
}
