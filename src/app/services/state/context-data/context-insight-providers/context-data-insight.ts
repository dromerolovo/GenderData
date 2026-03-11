export type ContextDataInsight = {
    dataHighlight: string;
    description: string;
    values: [number, number, number, number, number];
    years: [number, number, number, number, number];
}


export type ContextDataInsightType = 'five-year-growth' | 'cases-per-hour';