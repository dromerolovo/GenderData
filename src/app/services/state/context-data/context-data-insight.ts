import { TopicKey } from '../../../core/ssot/topics';

export interface ContextDataInsight {
  primaryMetric: string;
  description: string;
  source: string;
  topic: TopicKey;
  variant: 1 | 2 | 3;
}
