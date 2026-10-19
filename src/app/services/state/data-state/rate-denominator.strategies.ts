import { TopicKey, Filter, DepartmentFeature, populationFilter } from '../../../core/ssot/topics';
import { DataState } from './data-state';

/** Population a topic's rate is computed against. */
export type RateDenominatorStrategy = (features: DepartmentFeature[], filter: Filter, dataState: DataState) => number;

/** Population of the filter's gender (or everyone if the topic has no gender). */
export function defaultRateDenominator(features: DepartmentFeature[], filter: Filter, dataState: DataState): number {
  const gender = filter.gender === 'male' || filter.gender === 'female' ? filter.gender : 'all';
  return features.reduce((sum, f) => {
    return sum + (dataState.getFilteredData(f, 'population', populationFilter(filter.year, gender)) ?? 0);
  }, 0);
}

function teenagePregnancyDenominator(features: DepartmentFeature[], filter: Filter): number {
  return features.reduce((sum, f) => {
    const yearData = f.properties.teenagePregnancyData[filter.year];
    if (!yearData) return sum;
    const { until14, from15to19 } = yearData.population;
    if (filter.ageGroup === 'until14') return sum + until14;
    if (filter.ageGroup === 'from15to19') return sum + from15to19;
    return sum + until14 + from15to19;
  }, 0);
}

function femaleDenominator(features: DepartmentFeature[], filter: Filter, dataState: DataState): number {
  return features.reduce((sum, f) => {
    return sum + (dataState.getFilteredData(f, 'population', populationFilter(filter.year, 'female')) ?? 0);
  }, 0);
}

export const RATE_DENOMINATOR_STRATEGIES: Record<TopicKey, RateDenominatorStrategy> = {
  'human-trafficking': defaultRateDenominator,
  'teenage-pregnancy': teenagePregnancyDenominator,
  'rape': defaultRateDenominator,
  'feminicide': femaleDenominator,
  'population': defaultRateDenominator,
};
