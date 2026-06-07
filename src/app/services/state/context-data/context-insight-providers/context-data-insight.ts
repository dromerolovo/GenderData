export type FiveYearGrowthInsight = {
    type: 'five-year-growth';
    dataHighlight: string;
    description: string;
    values: [number, number, number, number, number];
    years: [number, number, number, number, number];
}

export type CasesPerHourInsight = {
    type: 'cases-per-hour';
    dataHighlight: string;
    description: string;
    values: [number, number, number, number, number];
    years: [number, number, number, number, number];
}

export type ContextDataInsight = FiveYearGrowthInsight | CasesPerHourInsight;
export type ContextDataInsightType = ContextDataInsight['type'];