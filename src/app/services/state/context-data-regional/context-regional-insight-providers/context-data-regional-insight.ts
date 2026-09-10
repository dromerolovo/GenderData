import { TopicKey } from '../../../../core/ssot/topics';

export type RegionalTopicKey = Exclude<TopicKey, 'population'>;

export type ContextDataRegionalInsight = {
  topic: RegionalTopicKey;
  label: string;
  values: [number, number, number, number, number];
  years: [number, number, number, number, number];
  selectedGender: 'hombre' | 'mujer';
  selectedAgeGroup?: string | number;
  modeOnlyWoman: boolean;
  diffPercentage?: number;
  percentageOfTotal?: number;
  departmentRank?: number;
};
