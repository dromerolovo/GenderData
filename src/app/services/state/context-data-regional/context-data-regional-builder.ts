import { Injectable, inject } from '@angular/core';
import { DataState } from '../data-state/data-state';
import { FilterOptions } from '../filter-options/filter-options';
import { MapState } from '../map-state/map-state';
import { DepartmentRankingCacheService } from './department-ranking-cache.service';
import { ContextDataRegionalInsight, RegionalTopicKey } from './context-regional-insight-providers/context-data-regional-insight';
import { DepartmentTopicInsightProvider } from './context-regional-insight-providers/context-data-regional-insight-providers';

@Injectable({
  providedIn: 'root',
})
export class ContextDataRegionalBuilder {
  private mapState = inject(MapState);
  private dataState = inject(DataState);
  private filterOptions = inject(FilterOptions);
  private rankingCache = inject(DepartmentRankingCacheService);

  buildContextDataRegionalInsight(topic: RegionalTopicKey): ContextDataRegionalInsight {
    const provider = new DepartmentTopicInsightProvider(this.mapState, this.dataState, this.filterOptions, this.rankingCache, topic);
    return provider.getInsight();
  }
}
