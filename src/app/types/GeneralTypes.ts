export const DATA_TOPICS = ['human-trafficking', 'teenage-pregnancy'] as const;
export type DataTopic = typeof DATA_TOPICS[number];

export const GENDERS = ['male', 'female'] as const;
export type Gender = typeof GENDERS[number];

export const METRICS = ['incidences', 'perThousand'] as const;
export type Metric = typeof METRICS[number];

export const HUMAN_TRAFFICKING_AGE_GROUPS = ['until12', 'from12to17', 'from18to29', 'from30to59', 'all'] as const;
export type HumanTraffickingAgeGroup = typeof HUMAN_TRAFFICKING_AGE_GROUPS[number];

export const HUMAN_TRAFFICKING_YEARS = [2023, 2024] as const;
export type HumanTraffickingYear = typeof HUMAN_TRAFFICKING_YEARS[number];

export const TEENAGE_PREGNANCY_AGE_GROUPS = ['until15', 'from16to19'] as const;
export type TeenagePregnancyAgeGroup = typeof TEENAGE_PREGNANCY_AGE_GROUPS[number];

export const TEENAGE_PREGNANCY_YEARS = [2019, 2020, 2021, 2022, 2023] as const;
export type TeenagePregnancyYear = typeof TEENAGE_PREGNANCY_YEARS[number];