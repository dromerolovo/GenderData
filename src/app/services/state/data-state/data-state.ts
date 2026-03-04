import { Injectable, signal, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import * as d3 from 'd3';
import { TOPICS, TopicKey } from '../../../core/ssot/topics';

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
      return data[filter['year']][filter['ageGroup']];
    } else if (topic === 'rape') {
      return data[filter['year']][filter['gender']][filter['metric']][filter['ageGroup']];
    } else if (topic === 'feminicide') {
      return data[filter['year']][filter['metric']];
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

  topicHasGender(topic: TopicKey): boolean {
    return 'gender' in TOPICS[topic].filters;
  }
}
