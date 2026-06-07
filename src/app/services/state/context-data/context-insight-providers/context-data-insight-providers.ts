import { DataState } from "../../data-state/data-state";
import { MapState } from "../../map-state/map-state";
import { IContextInsightProvider } from "./i-context-insight-provider";
import { TOPICS } from "../../../../core/ssot/topics";
import { FiveYearGrowthInsight, CasesPerHourInsight } from "./context-data-insight";



export class FiveYearInsightProvider implements IContextInsightProvider {
    constructor(private mapState: MapState, private dataState: DataState) {}

    getInsight(): FiveYearGrowthInsight {
        const topic = this.mapState.mapState$().activeTopicKey;
        const geoData = this.dataState.geoData$();

        if (!geoData || !topic) {
            return { type: 'five-year-growth', dataHighlight: "0", description: '', values: [0, 0, 0, 0, 0], years: [0, 0, 0, 0, 0] };
        }

        const allYears = TOPICS[topic].filters.year.options.map(o => o.value as number).sort((a, b) => a - b);
        const lastFiveYears = allYears.slice(-5) as [number, number, number, number, number];

        const values = lastFiveYears.map(year =>
            this.dataState.getTotalForTopicAndYear(topic, year)
        ) as [number, number, number, number, number];

        const yr5 = values[values.length - 1];
        const yr1 = values[0];
        const growth = yr1 ? ((yr5 - yr1) / yr1) * 100 : 0;
        const growthDescription = growth >= 0 ? 'crecieron' : 'disminuyeron';

        return {
            type: 'five-year-growth',
            dataHighlight: `${Math.abs(Math.round(growth))}%`,
            description: `En los ultimos 5 años, los casos de ${TOPICS[topic].label.toLocaleLowerCase()} ${growthDescription} ${Math.abs(Math.round(growth))}%`,
            values,
            years: lastFiveYears,
        };
    }
}

export class CasesPerDayInsightProvider implements IContextInsightProvider {
    constructor(private mapState: MapState, private dataState: DataState) {}

    getInsight(): CasesPerHourInsight {
        const topic = this.mapState.mapState$().activeTopicKey;
        const geoData = this.dataState.geoData$();

        if (!geoData || !topic) {
            return { type: 'cases-per-hour', dataHighlight: "0", description: '', values: [0, 0, 0, 0, 0], years: [0, 0, 0, 0, 0] };
        }

        const allYears = TOPICS[topic].filters.year.options.map(o => o.value as number).sort((a, b) => a - b);
        const lastFiveYears = allYears.slice(-5) as [number, number, number, number, number];

        const values = lastFiveYears.map(year =>
            this.dataState.getTotalForTopicAndYear(topic, year)
        ) as [number, number, number, number, number];

        const lastYearValue = values[values.length - 1];
        const casesPerDay = lastYearValue / 365;

        return {
            type: 'cases-per-hour',
            dataHighlight: `${Math.ceil(casesPerDay)}/día`,
            description: `En Perú, cada 24 horas ${Math.ceil(casesPerDay)} ${TOPICS[topic].slogan1}`,
            values: values,
            years: lastFiveYears,
        };
    }
}