import { Option, TopicShape, FilterDescriptor } from '../../types/FilterTypes';

export const TOPICS = {
  'human-trafficking': {
    label: 'Trata de Personas',
    routeSlug: 'trafico-personas',
    jsonKey: 'humanTraffickingData',
    slogan1: 'personas son traficadas',
    filters: {
      year: {
        key: 'year',
        label: 'Año',
        options: [
          { label: '2020', value: 2020 },
          { label: '2021', value: 2021 },
          { label: '2022', value: 2022 },
          { label: '2023', value: 2023 },
          { label: '2024', value: 2024 },
          
          
          
        ],
      },
      gender: {
        key: 'gender',
        label: 'Género',
        options: [
          { label: 'Mujer', value: 'female' },
          { label: 'Hombre', value: 'male' },
          
        ],
      },
      metric: {
        key: 'metric',
        label: 'Métrica',
        options: [
          { label: 'Casos', value: 'incidences' },
          { label: 'Tasa, por cada 100,000 hab', value: 'perHundredThousand' },
        ],
      },
      ageGroup: {
        key: 'ageGroup',
        label: 'Grupo de Edad',
        options: [
          { label: '0-17 años', value: 'until17' },
          { label: '18-29 años', value: 'from18to29' },
          { label: '30-59 años', value: 'from30to59' },
          { label: '60 + años', value: 'from60plus' },
          { label: 'Todas las edades', value: 'all' },
        ],
        optionFilter: {
          dependsOnKey: 'metric',
          allowedValues: { perHundredThousand: ['all'] }
        }
      },
    },
  },
  'teenage-pregnancy': {
    label: 'Embarazo Adolescente',
    routeSlug: 'embarazo-adolescente',
    jsonKey: 'teenagePregnancyData',
    slogan1: 'embarazos adolescentes se reportan',
    filters: {
      year: {
        key: 'year',
        label: 'Año',
        options: [
          { label: '2019', value: 2019 },
          { label: '2020', value: 2020 },
          { label: '2021', value: 2021 },
          { label: '2022', value: 2022 },
          { label: '2023', value: 2023 },
          { label: '2024', value: 2024 },
          { label: '2025', value: 2025 },
        ],
      },
      metric: {
        key: 'metric',
        label: 'Métrica',
        options: [
          { label: 'Casos', value: 'incidences' },
          { label: 'Tasa, por cada 1,000 hab', value: 'perThousand' },
        ],
      },
      ageGroup: {
        key: 'ageGroup',
        label: 'Grupo de Edad',
        options: [
          { label: '10-14 años', value: 'until14' },
          { label: '15-19 años', value: 'from15to19' },
          { label: 'Todas las edades', value: 'all' }
        ],
      },
    },
  },
  'rape': {
    label: 'Violación Sexual',
    routeSlug: 'violacion',
    jsonKey: 'rapeData',
    slogan1: 'personas son violadas',
    filters: {
      year: {
        key: 'year',
        label: 'Año',
        options: [
          { label: '2019', value: 2019 },
          { label: '2020', value: 2020 },
          { label: '2021', value: 2021 },
          { label: '2022', value: 2022 },
          { label: '2023', value: 2023 },
          { label: '2024', value: 2024 },
        ]
      },
      gender: {
        key: 'gender',
        label: 'Género',
        options: [
          {label: 'Mujer', value: 'female'},
          {label: 'Hombre', value: 'male'}
          
        ]
      },
      metric: {
        key: 'metric',
        label: 'Métrica',
        options: [
          { label: 'Casos', value: 'incidences' },
          { label: 'Tasa, por cada 100,000 hab', value: 'perHundredThousand' },
        ],
      },
      ageGroup: {
        key: 'ageGroup',
        label: 'Grupo de Edad',
        options: [
          {label: '0-17 años', value: 'lessThan17'},
          { label: '18-59 años', value: 'from18to59' },
          { label: '60 + años', value: 'moreThan60'},
          {label: 'Todas las edades', value: 'all'},
        ],
        optionFilter: {
          dependsOnKey: 'metric',
          allowedValues: { perHundredThousand: ['all'] }
        }
      }
    }
  },
  'feminicide': {
    label: 'Feminicidio',
    routeSlug: 'feminicidio',
    jsonKey: 'feminicideData',
    slogan1: 'feminicidios se producen',
    filters: {
      year: {
        key: 'year',
        label: 'Año',
        options: [
          { label: '2015', value: 2015 },
          { label: '2016', value: 2016 },
          { label: '2017', value: 2017 },
          { label: '2018', value: 2018 },
          { label: '2019', value: 2019 },
          { label: '2020', value: 2020 },
          { label: '2021', value: 2021 },
          { label: '2022', value: 2022 },
          { label: '2023', value: 2023 },
          { label: '2024', value: 2024 },
        ]
      },
      metric: {
        key: 'metric',
        label: 'Métrica',
        options: [
          { label: 'Casos', value: 'incidences' },
          { label: 'Tasa, por cada 100,000 hab', value: 'perHundredThousand' },
        ],
      },
    }
  },
  'population': {
    label: 'Población',
    routeSlug: 'poblacion',
    jsonKey: 'populationData',
    slogan1: '',
    filters: {
      year: {
        key: 'year',
        label: 'Año',
        options: [
          { label: '2015', value: 2015 },
          { label: '2016', value: 2016 },
          { label: '2017', value: 2017 },
          { label: '2018', value: 2018 },
          { label: '2019', value: 2019 },
          { label: '2020', value: 2020 },
          { label: '2021', value: 2021 },
          { label: '2022', value: 2022 },
          { label: '2023', value: 2023 },
          { label: '2024', value: 2024 },
        ]
      },
      gender: {
        key: 'gender',
        label: 'Género',
        options: [
          { label: 'Hombre', value: 'male' },
          { label: 'Mujer', value: 'female' },
          { label: 'Todos', value: 'all'}, 
        ],
      }
    }
  }
} as const satisfies Record<string, TopicShape>;

export type TopicKey = keyof typeof TOPICS;

type OptionValues<F> = F extends { options: readonly { value: infer V }[] } ? V : never;

export type TopicFilterState<T extends TopicKey> = {
  [K in keyof typeof TOPICS[T]['filters']]: OptionValues<typeof TOPICS[T]['filters'][K]>;
};

export type HumanTraffickingFilter = TopicFilterState<'human-trafficking'>;
export type TeenagePregnancyFilter = TopicFilterState<'teenage-pregnancy'>;
export type RapeFilter = TopicFilterState<'rape'>;
export type FeminicideFilter = TopicFilterState<'feminicide'>;
export type PopulationFilter = TopicFilterState<'population'>;

export function getFilterOptions(topic: TopicKey, filterKey: string) {
  const filters = TOPICS[topic].filters as Record<string, { options: readonly { label: string; value: any }[] }>;
  return filters[filterKey]?.options ?? [];
}

export function getTopicLabel(topic: TopicKey): string {
  return TOPICS[topic].label;
}

export function getAllYears(): number[] {
  const years = new Set<number>();
  for (const topic of Object.values(TOPICS)) {
    for (const opt of topic.filters.year.options) {
      years.add(opt.value);
    }
  }
  return [...years].sort((a, b) => a - b);
}

export function topicHasYear(topic: TopicKey, year: number): boolean {
  return TOPICS[topic].filters.year.options.some(opt => opt.value === year);
}


export function buildDefaultFilter(topic: TopicKey): Record<string, any> {
  return Object.fromEntries(
    Object.entries(TOPICS[topic].filters).map(([key, descriptor]) => {
      const options = descriptor.options;
      const defaultValue = key === 'year' ? options[options.length - 1].value : options[0].value;
      return [key, defaultValue];
    })
  );
}

export function getTopicBySlug(slug: string): TopicKey | undefined {
  return (Object.keys(TOPICS) as TopicKey[]).find(key => TOPICS[key].routeSlug === slug);
}

export function getTopicLabelKey(topic: TopicKey): string {
  return `topics.${topic}.label`;
}

export function getFilterLabelKey(filterKey: string): string {
  return `filters.${filterKey}.label`;
}

export function getOptionLabelKey(filterKey: string, value: string | number): string {
  return `filters.${filterKey}.options.${value}`;
}

export function getAgeGroupOptionLabelKey(topic: TopicKey | '', value: string | number): string {
  if (topic === 'teenage-pregnancy' && value === 'all') {
    return 'filters.ageGroup.options.allTeenagePregnancy';
  }
  return getOptionLabelKey('ageGroup', value);
}

export function getMetricGender(
  topic: TopicKey,
  filterState: Record<string, any>
): 'male' | 'female' {
  const filters = TOPICS[topic].filters as Record<string, FilterDescriptor<string | number>>;
  // Topics without a gender filter (teenage pregnancy, feminicide) are implicitly about women.
  if (!filters['gender']) return 'female';
  return filterState['gender'] === 'male' ? 'male' : 'female';
}

export function getMetricOptionLabelKey(
  topic: TopicKey,
  value: string | number,
  filterState: Record<string, any>
): string {
  if (value === 'perHundredThousand' || value === 'perThousand') {
    const gender = getMetricGender(topic, filterState);
    return gender === 'male'
      ? `filters.metric.options.${value}Male`
      : `filters.metric.options.${value}Female`;
  }
  return getOptionLabelKey('metric', value);
}

export function getEffectiveOptions(
  topic: TopicKey,
  filterKey: string,
  currentFilter: Record<string, any>
): readonly Option<string | number>[] {
  const filters = TOPICS[topic].filters as Record<string, FilterDescriptor<string | number>>;
  const filter = filters[filterKey];
  const constraint = filter.optionFilter;
  if (!constraint) return filter.options;

  const depValue = currentFilter[constraint.dependsOnKey];
  const allowed = constraint.allowedValues[depValue];
  if (!allowed) return filter.options;

  return filter.options.filter(opt => allowed.includes(opt.value as string | number));
}
