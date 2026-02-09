
export type Option<T extends string | number> = {
  label: string;
  value: T;
};

export type FilterDescriptor<T extends string | number> = {
  key: string;
  label: string;
  options: readonly Option<T>[];
};

export type TopicShape = {
  label: string;
  routeSlug: string;
  jsonKey: string;
  filters: Record<string, FilterDescriptor<string | number>>;
};
