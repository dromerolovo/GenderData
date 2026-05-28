import { ContextDataRegionalInsight } from './context-data-regional-insight';

export interface IContextRegionalInsightProvider {
  getInsight(): ContextDataRegionalInsight;
}
