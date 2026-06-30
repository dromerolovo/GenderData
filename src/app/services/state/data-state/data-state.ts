import { Injectable, signal, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import * as d3 from 'd3';
import { TOPICS, TopicKey } from '../../../core/ssot/topics';
import { RATE_DENOMINATOR_STRATEGIES, defaultRateDenominator } from './rate-denominator.strategies';

@Injectable({
  providedIn: 'root',
})
export class DataState {
  private platformId = inject(PLATFORM_ID);
  private geoDataSignal = signal<any>(null);
  public geoData$ = this.geoDataSignal.asReadonly();

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      d3.json('test1.geojson').then(
        (data: any) => { this.geoDataSignal.set(data ?? null); },
        () => { this.geoDataSignal.set(null); }
      );
    }
  }

  getFilteredData(feature: any, topic: TopicKey, filter: Record<string, any>): any {
    const topicKey = TOPICS[topic].jsonKey;
    const data = feature.properties[topicKey];
    if (topic === 'human-trafficking') {
      return data[filter['year']][filter['gender']][filter['metric']][filter['ageGroup']];
    } else if (topic === 'teenage-pregnancy') {
      return data[filter['year']][filter['metric']][filter['ageGroup']];
    } else if (topic === 'rape') {
      return data[filter['year']][filter['gender']][filter['metric']][filter['ageGroup']];
    } else if (topic === 'feminicide') {
      return data[filter['year']][filter['metric']];
    } else if (topic === 'population') {
      return data[filter['year']][filter['gender']];
    }
  }

  getFilteredDataSet(features: any[], topic: TopicKey, filter: Record<string, any>): any[] {
    return features.map(f => this.getFilteredData(f, topic, filter));
  }

  getGenderCombinedDataSet(features: any[], topic: TopicKey, filter: Record<string, any>): any[] {
    const maleFilter = { ...filter, gender: 'male' };
    const femaleFilter = { ...filter, gender: 'female' };
    return [
      ...this.getFilteredDataSet(features, topic, maleFilter),
      ...this.getFilteredDataSet(features, topic, femaleFilter),
    ];
  }

  getTotalPopulation(year: number | undefined): number | null {
    const geoData = this.geoDataSignal();
    if (!geoData || year == null) return null;
    return geoData.features.reduce((sum: number, f: any) => {
      return sum + (this.getFilteredData(f, 'population', { year, gender: 'all' }) ?? 0);
    }, 0);
  }

  getDepartmentValue(department: string, topic: TopicKey, filter: Record<string, any>): number | null {
    const geoData = this.geoDataSignal();
    if (!geoData) return null;
    const feature = geoData.features.find(
      (f: any) => f.properties['departmentName'] === department
    );
    if (!feature) return null;
    return this.getFilteredData(feature, topic, filter);
  }

  topicHasGender(topic: TopicKey): boolean {
    return 'gender' in TOPICS[topic].filters;
  }

  getTotalForTopicAndYear(topic: TopicKey, year: number): number {
    const geoData = this.geoDataSignal();
    if (!geoData) return 0;
    const topicKey = TOPICS[topic].jsonKey;
    return geoData.features.reduce((sum: number, f: any) => {
      return sum + (f.properties[topicKey]?.[year]?.['total'] ?? 0);
    }, 0);
  }

  getTotalForTopicYearAndGender(topic: TopicKey, filter: Record<string, any>): number {
    const geoData = this.geoDataSignal();
    if (!geoData) return 0;
    return geoData.features.reduce((sum: number, f: any) => {
      return sum + (this.getFilteredData(f, topic, filter) ?? 0);
    }, 0);
  }

  // getAverageForTopicFilter(topic: TopicKey, filter: Record<string, any>): number {
  //   const geoData = this.geoDataSignal();
  //   if (!geoData) return 0;
  //   const values = this.getFilteredDataSet(geoData.features, topic, filter)
  //     .filter((v): v is number => v != null);
  //   if (!values.length) return 0;
  //   return values.reduce((sum: number, v: number) => sum + v, 0) / values.length;
  // }


  getAverageForTopicFilter(topic: TopicKey, filter: Record<string, any>): number {
    const geoData = this.geoDataSignal();
    if (!geoData) return 0;

    const metric = filter['metric'] as string;
    const multiplier = metric === 'perThousand' ? 1_000 : 100_000;

    const casesFilter = { ...filter, metric: 'incidences' };
    const totalCases = geoData.features.reduce((sum: number, f: any) => {
      return sum + (this.getFilteredData(f, topic, casesFilter) ?? 0);
    }, 0);

    const year = filter['year'];
    const strategy = RATE_DENOMINATOR_STRATEGIES[topic] ?? defaultRateDenominator;
    const totalPopulation = strategy(geoData.features, year, filter, this);

    if (!totalPopulation) return 0;
    return (totalCases / totalPopulation) * multiplier;
  }
}
