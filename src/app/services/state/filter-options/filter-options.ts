import { Injectable, computed, inject } from '@angular/core';
import { DataState } from '../data-state/data-state';
import { TOPICS, TopicKey, FilterKey, Filter, DataNode, DepartmentFeature } from '../../../core/ssot/topics';

/** Keys that sit next to filter options in data.geojson but aren't options. */
const NON_OPTION_KEYS = ['total', 'population'];

/** Default of each filter when it's one of the options; otherwise the first option in the data is used. */
const PREFERRED_DEFAULTS: Record<FilterKey, string> = {
  gender: 'female',
  metric: 'incidences',
  ageGroup: 'all',
};


@Injectable({
  providedIn: 'root',
})
export class FilterOptions {
  private dataState = inject(DataState);

  readonly isReady = computed(() => this.dataState.geoData$() !== null);

  getYears(topic: TopicKey): number[] {
    const years = new Set<number>();
    for (const feature of this.features()) {
      for (const year of Object.keys(feature.properties[TOPICS[topic].jsonKey])) {
        years.add(Number(year));
      }
    }
    return [...years].sort((a, b) => a - b);
  }

  getLatestYear(topic: TopicKey): number {
    const years = this.getYears(topic);
    if (years.length === 0) {
      throw new Error(`[FilterOptions] No years for ${topic} (${TOPICS[topic].jsonKey}) in data.geojson`);
    }
    return years[years.length - 1];
  }

  getAllYears(topics: TopicKey[]): number[] {
    const years = new Set(topics.flatMap(topic => this.getYears(topic)));
    return [...years].sort((a, b) => a - b);
  }

  getCommonYears(topics: TopicKey[]): number[] {
    return this.getAllYears(topics).filter(year => topics.every(topic => this.topicHasYear(topic, year)));
  }

  topicHasYear(topic: TopicKey, year: number): boolean {
    return this.getYears(topic).includes(year);
  }

  getOptions(topic: TopicKey, key: FilterKey, filter: Filter): string[] {
    const levels = TOPICS[topic].levels;
    const depth = levels.indexOf(key);
    if (depth === -1) return [];

    const options: string[] = [];
    for (const feature of this.features()) {
      let node: DataNode | null = feature.properties[TOPICS[topic].jsonKey][filter.year] ?? null;
      for (const level of levels.slice(0, depth)) {
        const value = filter[level];
        node = node !== null && typeof node !== 'number' && value !== null ? node[value] ?? null : null;
      }
      if (node === null || typeof node === 'number') continue;

      for (const option of Object.keys(node)) {
        if (!NON_OPTION_KEYS.includes(option) && !options.includes(option)) {
          options.push(option);
        }
      }
    }
    return options;
  }

  buildDefaultFilter(topic: TopicKey): Filter {
    return this.normalize(topic, {
      year: this.getLatestYear(topic),
      gender: null,
      metric: null,
      ageGroup: null,
    });
  }

  /**
   * Makes every level valid, top to bottom: a value that is one of its options is kept, otherwise the
   * default is used. Filters the topic doesn't have become null. The year is kept as is.
   */
  normalize(topic: TopicKey, filter: Filter): Filter {
    const result: Filter = { year: filter.year, gender: null, metric: null, ageGroup: null };
    for (const level of TOPICS[topic].levels) {
      const options = this.getOptions(topic, level, result);
      const current = filter[level];
      if (options.length === 0) {
        // No data for this year: nothing to check against, so keep the selection.
        result[level] = current ?? PREFERRED_DEFAULTS[level];
      } else {
        result[level] = current !== null && options.includes(current) ? current : this.pickDefault(level, options);
      }
    }
    return result;
  }

  private pickDefault(level: FilterKey, options: string[]): string {
    return options.includes(PREFERRED_DEFAULTS[level]) ? PREFERRED_DEFAULTS[level] : options[0];
  }

  private features(): DepartmentFeature[] {
    return this.dataState.geoData$()?.features ?? [];
  }
}
