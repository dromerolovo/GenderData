import { DataState } from "../../data-state/data-state";
import { MapState } from "../../map-state/map-state";
import { IContextInsightProvider } from "./i-context-insight-provider";
import { TOPICS } from "../../../../core/ssot/topics";
import { ContextDataInsight } from "./context-data-insight";



export class FiveYearInsightProvider implements IContextInsightProvider {
    constructor(private mapState: MapState, private dataState: DataState) {}

    getInsight(): ContextDataInsight {
        const topic = this.mapState.mapState$().activeTopicKey;
        const geoData = this.dataState.geoData$();

        if (!geoData) {
            return { dataHighlight: "0", description: '', values: [0, 0, 0, 0, 0], years: [0, 0, 0, 0, 0] };
        }

        const allYears = TOPICS[topic].filters.year.options.map(o => o.value as number).sort((a, b) => a - b);
        const lastFiveYears = allYears.slice(-5) as [number, number, number, number, number];

        const topicFilters = TOPICS[topic].filters as Record<string, { options: readonly { value: any }[] }>;
        const baseFilter: Record<string, any> = {};
        for (const [key, descriptor] of Object.entries(topicFilters)) {
            if (key === 'year' || key === 'gender') continue;
            const allOption = descriptor.options.find(o => o.value === 'all');
            const incidencesOption = descriptor.options.find(o => o.value === 'incidences');
            baseFilter[key] = incidencesOption?.value ?? allOption?.value ?? descriptor.options[0].value;
        }

        const genderOptions = (topicFilters['gender']?.options ?? []) as readonly { value: any }[];
        const hasAllGender = genderOptions.some(o => o.value === 'all');
        const hasGender = genderOptions.length > 0;

        const values = lastFiveYears.map(year => {
            if (!hasGender) {
                return this.dataState.getFilteredDataSet(geoData.features, topic, { ...baseFilter, year })
                    .reduce((sum: number, v: number) => sum + (v ?? 0), 0);
            }
            if (hasAllGender) {
                return this.dataState.getFilteredDataSet(geoData.features, topic, { ...baseFilter, year, gender: 'all' })
                    .reduce((sum: number, v: number) => sum + (v ?? 0), 0);
            }
            return this.dataState.getGenderCombinedDataSet(geoData.features, topic, { ...baseFilter, year })
                .reduce((sum: number, v: number) => sum + (v ?? 0), 0);
        }) as [number, number, number, number, number];

        const yr5 = values[values.length - 1];
        const yr1 = values[0];
        const growth = yr1 ? ((yr5 - yr1) / yr1) * 100 : 0;

        const growthDescription = growth >= 0 ? 'crecieron' : 'disminuyeron';

        return {
            dataHighlight: `${Math.abs(Math.round(growth))}`,
            description: `En los ultimos 5 años, los casos de ${TOPICS[topic].label.toLocaleLowerCase()} ${growthDescription} en ${Math.abs(Math.round(growth))}%`,
            values,
            years: lastFiveYears,
        };
    }
}