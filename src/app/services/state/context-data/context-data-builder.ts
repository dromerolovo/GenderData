import { Injectable, signal, inject, PLATFORM_ID } from '@angular/core';
import { MapState } from '../map-state/map-state';
import { DataState } from '../data-state/data-state';
import { ContextDataInsight, ContextDataInsightType } from './context-insight-providers/context-data-insight';
import { CasesPerDayInsightProvider, FiveYearInsightProvider } from './context-insight-providers/context-data-insight-providers';


@Injectable({
  providedIn: 'root',
})
export class ContextDataBuilder {
    private mapState = inject(MapState);
    private dataState = inject(DataState);

    buildContextDataInsight(type: ContextDataInsightType): ContextDataInsight {
        switch (type) {
            case 'five-year-growth':
                {
                    const provider = new FiveYearInsightProvider(this.mapState, this.dataState);
                    return provider.getInsight();
                }

            case 'cases-per-hour':
                {
                    const provider = new CasesPerDayInsightProvider(this.mapState, this.dataState);
                    return provider.getInsight();
                }

            default:
                throw new Error(`Unsupported context data insight type: ${type}`);
        }
    }
}