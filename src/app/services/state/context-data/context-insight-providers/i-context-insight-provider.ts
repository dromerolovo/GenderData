import { ContextDataInsight } from "./context-data-insight";


export interface IContextInsightProvider {
    getInsight: () => ContextDataInsight;
}

