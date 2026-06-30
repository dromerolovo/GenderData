import { TopicKey } from '../../../core/ssot/topics';
import { DataState } from './data-state';

export type RateDenominatorStrategy = (
  features: any[],
  year: number,
  filter: Record<string, any>,
  dataState: DataState
) => number;

export function defaultRateDenominator(
  features: any[],
  year: number,
  filter: Record<string, any>,
  dataState: DataState
): number {
  const gender = filter['gender'] ?? 'all';
  return features.reduce((sum: number, f: any) => {
    return sum + (dataState.getFilteredData(f, 'population', { year, gender }) ?? 0);
  }, 0);
}

export const RATE_DENOMINATOR_STRATEGIES: Partial<Record<TopicKey, RateDenominatorStrategy>> = {
  'teenage-pregnancy': (features, year, filter) => {
    const ageGroup = filter['ageGroup'];
    return features.reduce((sum: number, f: any) => {
      const population = f.properties['teenagePregnancyData']?.[year]?.population;
      if (!population) return sum;
      const value = ageGroup === 'all' ? population.until14 + population.from15to19 : population[ageGroup];
      return sum + (value ?? 0);
    }, 0);
  },

  'feminicide': (features, year, _filter, dataState) => {
    return features.reduce((sum: number, f: any) => {
      return sum + (dataState.getFilteredData(f, 'population', { year, gender: 'female' }) ?? 0);
    }, 0);
  },
};
