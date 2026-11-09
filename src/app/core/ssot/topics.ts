import type { Feature, FeatureCollection, Geometry } from 'geojson';

// ---- Topics: the structure of each topic's data ----

export type TopicKey = 'human-trafficking' | 'teenage-pregnancy' | 'rape' | 'feminicide' | 'population';

export type FilterKey = 'gender' | 'metric' | 'ageGroup';

export type TopicJsonKey = 'humanTraffickingData' | 'teenagePregnancyData' | 'rapeData' | 'feminicideData' | 'populationData';

export interface TopicDefinition {
  jsonKey: TopicJsonKey;
  /** Nesting order below the year, e.g. data[year][gender][metric][ageGroup]. The data path to reach the final value. */
  levels: FilterKey[];
}

export const TOPICS: Record<TopicKey, TopicDefinition> = {
  'human-trafficking': { jsonKey: 'humanTraffickingData', levels: ['gender', 'metric', 'ageGroup'] },
  'teenage-pregnancy': { jsonKey: 'teenagePregnancyData', levels: ['metric', 'ageGroup'] },
  'rape': { jsonKey: 'rapeData', levels: ['gender', 'metric', 'ageGroup'] },
  'feminicide': { jsonKey: 'feminicideData', levels: ['metric'] },
  'population': { jsonKey: 'populationData', levels: ['gender'] },
};

export const TOPIC_KEYS = Object.keys(TOPICS) as TopicKey[];

/** Topics shown as indicators. `population` is only used as the base map and rate denominator. */
export const INDICATOR_TOPIC_KEYS = TOPIC_KEYS.filter(topic => topic !== 'population');

export function topicHasFilter(topic: TopicKey, key: FilterKey): boolean {
  return TOPICS[topic].levels.includes(key);
}

// ---- Filters ----

export type FilterValue = string | number;

/** The selected value of every filter. A filter the topic doesn't have is `null`. */
export interface Filter {
  year: number;
  gender: string | null;
  metric: string | null;
  ageGroup: string | null;
}

export function populationFilter(year: number, gender: 'all' | 'male' | 'female'): Filter {
  return { year, gender, metric: null, ageGroup: null };
}

export function isRateMetric(metric: string | null): boolean {
  return metric === 'perThousand' || metric === 'perHundredThousand';
}

/** One level of a topic's data: option value → next level, or the number at the last level. */
export type DataNode = number | { [key: string]: DataNode };

/** One year of a topic. Besides its levels, every year has a `total`. */
export interface TopicYearData {
  total: number;
  [key: string]: DataNode;
}

export interface TopicData {
  [year: string]: TopicYearData;
}

export interface TeenagePregnancyYearData extends TopicYearData {
  population: { until14: number; from15to19: number };
}

export interface DepartmentProperties {
  departmentName: string;
  humanTraffickingData: TopicData;
  teenagePregnancyData: { [year: string]: TeenagePregnancyYearData };
  rapeData: TopicData;
  feminicideData: TopicData;
  populationData: TopicData;
}

export type DepartmentFeature = Feature<Geometry, DepartmentProperties>;
export type GeoData = FeatureCollection<Geometry, DepartmentProperties>;

// ---- Translation keys ----

export function getTopicLabelKey(topic: TopicKey): string {
  return `topics.${topic}.label`;
}

export function getFilterLabelKey(filterKey: string): string {
  return `filters.${filterKey}.label`;
}

export function getOptionLabelKey(filterKey: string, value: FilterValue): string {
  return `filters.${filterKey}.options.${value}`;
}

export function getAgeGroupOptionLabelKey(topic: TopicKey | '', value: FilterValue): string {
  if (topic === 'teenage-pregnancy' && value === 'all') {
    return 'filters.ageGroup.options.allTeenagePregnancy';
  }
  return getOptionLabelKey('ageGroup', value);
}

export type RatePopulation = 'male' | 'female' | 'girlsAndAdolescents';

const RATE_POPULATION_KEY_SUFFIX: Record<RatePopulation, string> = {
  male: 'Male',
  female: 'Female',
  girlsAndAdolescents: 'GirlsAndAdolescents',
};

export function getRatePopulation(topic: TopicKey, filter: Filter): RatePopulation {
  if (topic === 'teenage-pregnancy') return 'girlsAndAdolescents';
  if (!topicHasFilter(topic, 'gender')) return 'female';
  return filter.gender === 'male' ? 'male' : 'female';
}

export function getRatePopulationLabelKey(population: RatePopulation): string {
  return `common.${population === 'male' ? 'men' : population === 'female' ? 'women' : 'girlsAndAdolescents'}`;
}

export function getMetricOptionLabelKey(topic: TopicKey, value: FilterValue, filter: Filter): string {
  if (value === 'perHundredThousand' || value === 'perThousand') {
    const population = getRatePopulation(topic, filter);
    return `filters.metric.options.${value}${RATE_POPULATION_KEY_SUFFIX[population]}`;
  }
  return getOptionLabelKey('metric', value);
}
