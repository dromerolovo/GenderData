import { Injectable, computed, inject, signal } from '@angular/core';
import { TOPIC_KEYS, TopicKey, FilterKey, Filter, FilterValue } from '../../../core/ssot/topics';
import { FilterOptions } from '../filter-options/filter-options';

export interface MapStateModel {
  activeTopicKey: TopicKey | null;
  /** Every topic's filter. Null until data.geojson is loaded, because the defaults come from the data. */
  filters: Record<TopicKey, Filter> | null;
}

export type DisplayView = '3d' | '2d';

@Injectable({
  providedIn: 'root',
})
export class MapState {
  private filterOptions = inject(FilterOptions);

  private activeTopicKeySignal = signal<TopicKey | null>(null);
  /** Filters the user changed. Every other topic uses its default filter. */
  private changedFiltersSignal = signal<ReadonlyMap<TopicKey, Filter>>(new Map());

  private filtersSignal = computed((): Record<TopicKey, Filter> | null => {
    if (!this.filterOptions.isReady()) return null;
    const changed = this.changedFiltersSignal();
    const filters = {} as Record<TopicKey, Filter>;
    for (const topic of TOPIC_KEYS) {
      filters[topic] = changed.get(topic) ?? this.filterOptions.buildDefaultFilter(topic);
    }
    return filters;
  });

  public mapState$ = computed((): MapStateModel => ({
    activeTopicKey: this.activeTopicKeySignal(),
    filters: this.filtersSignal(),
  }));

  /** True once the filters exist. Components that read filters are only rendered after this. */
  public isReady = computed(() => this.filtersSignal() !== null);

  private selectedDepartmentSignal = signal<string | null>(null);
  public selectedDepartment$ = this.selectedDepartmentSignal.asReadonly();

  private displayViewSignal = signal<DisplayView>('2d');
  public displayView$ = this.displayViewSignal.asReadonly();

  setSelectedDepartment(department: string | null): void {
    this.selectedDepartmentSignal.set(department);
  }

  getSelectedDepartment(): string | null {
    return this.selectedDepartmentSignal();
  }

  setDisplayView(view: DisplayView): void {
    this.displayViewSignal.set(view);
  }

  setActiveTopicKey(topic: TopicKey | null) {
    this.activeTopicKeySignal.set(topic);
  }

  /** Replaces a topic's whole filter. Can be called before the data is loaded. */
  setFilter(topic: TopicKey, filter: Filter) {
    this.changedFiltersSignal.update(changed => new Map(changed).set(topic, filter));
  }

  /** Puts a topic's filter back to its default (latest year, default of every level). */
  resetFilter(topic: TopicKey) {
    this.changedFiltersSignal.update(changed => {
      const next = new Map(changed);
      next.delete(topic);
      return next;
    });
  }

  /**
   * Sets one filter value and re-checks the filters below it (e.g. ageGroup → 'all' for rates).
   * Values that aren't one of the topic's options are ignored (with a warning).
   */
  updateFilterValue(topic: TopicKey, key: FilterKey | 'year', value: FilterValue) {
    const current = this.getTopicFilter(topic);
    let next: Filter;
    if (key === 'year') {
      if (typeof value !== 'number') return this.warnInvalid(topic, key, value);
      next = { ...current, year: value };
    } else {
      if (typeof value !== 'string' || !this.filterOptions.getOptions(topic, key, current).includes(value)) {
        return this.warnInvalid(topic, key, value);
      }
      next = { ...current, [key]: value };
    }
    this.setFilter(topic, this.filterOptions.normalize(topic, next));
  }

  /** One topic's filter. Only call once `isReady()` is true. */
  getTopicFilter(topic: TopicKey): Filter {
    const filters = this.filtersSignal();
    if (filters === null) {
      throw new Error('[MapState] Filters read before data.geojson was loaded');
    }
    return filters[topic];
  }

  /** The active topic's filter, or the population filter when no topic is active (the base map). */
  getActiveFilter(): Filter {
    return this.getTopicFilter(this.activeTopicKeySignal() ?? 'population');
  }

  private warnInvalid(topic: TopicKey, key: string, value: FilterValue): void {
    console.warn(`[MapState] Ignored invalid filter value: ${topic}.${key} = ${value}`);
  }
}
