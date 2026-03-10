
import { DataState } from "../../data-state/data-state";
import { MapState } from "../../map-state/map-state";
import { IContextInsightProvider } from "./i-context-insight-provider";
import { TOPICS } from "../../../../core/ssot/topics";
import { ContextDataInsight } from "./context-data-insight";



export class FiveYearInsightProvider implements IContextInsightProvider {
    constructor(private mapState: MapState, private dataState: DataState) {}

    getInsight(): ContextDataInsight {
        const filter = this.mapState.getActiveFilter();
        const topic = this.mapState.mapState$().activeTopicKey;
        const geoData = this.dataState.geoData$();

        if (!geoData) {
            return { dataHighlight: "0", description: '', values: [0, 0, 0, 0, 0], years: [0, 0, 0, 0, 0] };
        }

        const allYears = TOPICS[topic].filters.year.options.map(o => o.value as number);
        const lastFiveYears = allYears.slice(-5) as [number, number, number, number, number];

        const values = lastFiveYears.map(year => {
            const yearFilter = { ...filter, year };
            return this.dataState.getFilteredDataSet(geoData.features, topic, yearFilter)
                .reduce((sum: number, v: number) => sum + (v ?? 0), 0);
        }) as [number, number, number, number, number];

        const yr5 = values[values.length - 1];
        const yr1 = values[0];
        const growth = yr1 ? ((yr5 - yr1) / yr1) * 100 : 0;

        return {
            dataHighlight: `${growth.toFixed(2)}%`,
            description: `En lo ultimos 5 años, los casos de ${TOPICS[topic].label.toUpperCase()} crecieron en ${growth.toFixed(2)}%`,
            values,
            years: lastFiveYears,
        };
    }
}