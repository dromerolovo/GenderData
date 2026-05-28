
export type Option<T extends string | number> = {
  label: string;
  value: T;
};

export type OptionFilter = {
  dependsOnKey: string;
  allowedValues: Record<string, (string | number)[]>;
};

export type FilterDescriptor<T extends string | number> = {
  key: string;
  label: string;
  options: readonly Option<T>[];
  optionFilter?: OptionFilter;
};  

export type TopicShape = {
  label: string;
  routeSlug: string;
  jsonKey: string;
  slogan1: string;
  filters: Record<string, FilterDescriptor<string | number>>;
};

