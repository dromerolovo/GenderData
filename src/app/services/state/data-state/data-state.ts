import { Injectable, signal, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import * as d3 from 'd3';
import {
  TOPICS,
  TopicKey,
  Filter,
  DataNode,
  DepartmentFeature,
  GeoData,
  isRateMetric,
  populationFilter,
  topicHasFilter,
} from '../../../core/ssot/topics';
import { RATE_DENOMINATOR_STRATEGIES } from './rate-denominator.strategies';

@Injectable({
  providedIn: 'root',
})
export class DataState {
  private platformId = inject(PLATFORM_ID);
  private geoDataSignal = signal<GeoData | null>(null);
  public geoData$ = this.geoDataSignal.asReadonly();

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      d3.json<GeoData>('data.geojson').then(
        (data) => { this.geoDataSignal.set(data ?? null); },
        () => { this.geoDataSignal.set(null); }
      );
    }
  }
  
  getFilteredData(feature: DepartmentFeature, topic: TopicKey, filter: Filter): number | null {
    let node: DataNode | null = feature.properties[TOPICS[topic].jsonKey][filter.year] ?? null;
    for (const level of TOPICS[topic].levels) {
      const value = filter[level];
      if (node === null || typeof node === 'number' || value === null) return null;
      node = node[value] ?? null;
    }
    return typeof node === 'number' ? node : null;
  }

  getFilteredDataSet(features: DepartmentFeature[], topic: TopicKey, filter: Filter): (number | null)[] {
    return features.map(f => this.getFilteredData(f, topic, filter));
  }

  getGenderCombinedDataSet(features: DepartmentFeature[], topic: TopicKey, filter: Filter): (number | null)[] {
    return [
      ...this.getFilteredDataSet(features, topic, { ...filter, gender: 'male' }),
      ...this.getFilteredDataSet(features, topic, { ...filter, gender: 'female' }),
    ];
  }

  getTotalPopulation(year: number): number | null {
    const geoData = this.geoDataSignal();
    if (!geoData) return null;
    return geoData.features.reduce((sum, f) => {
      return sum + (this.getFilteredData(f, 'population', populationFilter(year, 'all')) ?? 0);
    }, 0);
  }

  getDepartmentValue(department: string, topic: TopicKey, filter: Filter): number | null {
    const geoData = this.geoDataSignal();
    if (!geoData) return null;
    const feature = geoData.features.find(f => f.properties.departmentName === department);
    if (!feature) return null;
    return this.getFilteredData(feature, topic, filter);
  }

  topicHasGender(topic: TopicKey): boolean {
    return topicHasFilter(topic, 'gender');
  }

  getTotalForTopicAndYear(topic: TopicKey, year: number): number {
    const geoData = this.geoDataSignal();
    if (!geoData) return 0;
    const jsonKey = TOPICS[topic].jsonKey;
    return geoData.features.reduce((sum, f) => {
      return sum + (f.properties[jsonKey][year]?.total ?? 0);
    }, 0);
  }

  getTotalForTopicYearAndGender(topic: TopicKey, filter: Filter): number {
    const geoData = this.geoDataSignal();
    if (!geoData) return 0;
    return geoData.features.reduce((sum, f) => {
      return sum + (this.getFilteredData(f, topic, filter) ?? 0);
    }, 0);
  }

  getAverageForTopicFilter(topic: TopicKey, filter: Filter): number {
    const geoData = this.geoDataSignal();
    if (!geoData) return 0;

    const casesFilter = { ...filter, metric: 'incidences' };
    const totalCases = geoData.features.reduce((sum, f) => {
      return sum + (this.getFilteredData(f, topic, casesFilter) ?? 0);
    }, 0);

    if (!isRateMetric(filter.metric)) {
      return geoData.features.length ? totalCases / geoData.features.length : 0;
    }

    const multiplier = filter.metric === 'perThousand' ? 1_000 : 100_000;
    const strategy = RATE_DENOMINATOR_STRATEGIES[topic];
    const totalPopulation = strategy(geoData.features, filter, this);

    if (!totalPopulation) return 0;
    return (totalCases / totalPopulation) * multiplier;
  }
}
