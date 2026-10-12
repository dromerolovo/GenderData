import { TopicKey } from '../../../../core/ssot/topics';

export type RegionalTopicKey = Exclude<TopicKey, 'population'>;

export type ContextDataRegionalInsight = {
  topic: RegionalTopicKey;
  values: [number, number, number, number, number];
  years: [number, number, number, number, number];
  selectedGender: 'hombre' | 'mujer';
  /** Null for topics without an age group. */
  selectedAgeGroup: string | null;
  ageGroupOptions: string[];
  modeOnlyWoman: boolean;
  diffPercentage?: number;
  percentageOfTotal?: number;
  departmentRank?: number;
};
