
export type Gender = 'male' | 'female';
export type Metric = 'incidences' | 'perThousand';
export type HumanTraffickingAgeGroup = 'all' | 'until12' | 'from12to17' | 'from18to29' | 'from30to59';
export type HumanTraffickingYear = 2023 | 2024;

export type TeenagePregnancyAgeGroup = 'until15' | 'from16to19';
export type TeenagePregnancyYear = 2019 | 2020 | 2021 | 2022 | 2023;

export type HumanTraffickingFilter = {
  year: HumanTraffickingYear;
  gender: Gender;
  metric: Metric;
  ageGroup: HumanTraffickingAgeGroup;
}

export type TeenagePregnancyFilter = {
  year: TeenagePregnancyYear;
  ageGroup: TeenagePregnancyAgeGroup;
}

export type Option<T extends string | number> = {
  label: string;
  value: T;
};

export type FilterDescriptor<T extends string | number> = {
  key: string;
  label: string;
  options: readonly Option<T>[];
};

export type TopicDefinition<Filters extends Record<string, any>> = {
  label: string;
  routeSlug: string;
  jsonKey: string;
  filters: {
    [K in keyof Filters]: FilterDescriptor<Filters[K]>;
  };
};
