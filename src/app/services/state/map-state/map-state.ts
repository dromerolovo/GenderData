import { Injectable, signal } from '@angular/core';
import { TOPICS, buildDefaultFilter, TopicKey, HumanTraffickingFilter, TeenagePregnancyFilter, RapeFilter, FeminicideFilter } from '../../../core/ssot/topics';

export interface MapStateModel {
  activeTopicKey: TopicKey;
  filters: Record<TopicKey, Record<string, any>>;
}

export type DisplayView = '3d' | '2d';

@Injectable({
  providedIn: 'root',
})
export class MapState {

  private mapStateSignal = signal<MapStateModel>({
    activeTopicKey: "human-trafficking",
    filters: Object.fromEntries(
      (Object.keys(TOPICS) as TopicKey[]).map(key => [key, buildDefaultFilter(key)])
    ) as Record<TopicKey, Record<string, any>>,
  });


  public mapState$ = this.mapStateSignal.asReadonly();

  private displayViewSignal = signal<DisplayView>('2d');
  public displayView$ = this.displayViewSignal.asReadonly();

  setDisplayView(view: DisplayView): void {
    this.displayViewSignal.set(view);
  }

  setActiveTopicKey(topic: TopicKey) {
    this.mapStateSignal.update((state) => ({
      ...state,
      activeTopicKey: topic,
    }));
  }

  setFilter(topic: TopicKey, filter: Record<string, any>) {
    this.mapStateSignal.update((state) => ({
      ...state,
      filters: {
        ...state.filters,
        [topic]: filter,
      },
    }));
  }

  updateFilterValue(topic: TopicKey, key: string, value: any) {
    this.mapStateSignal.update((state) => ({
      ...state,
      filters: {
        ...state.filters,
        [topic]: {
          ...state.filters[topic],
          [key]: value,
        },
      },
    }));
  }

  getActiveFilter(): Record<string, any> {
    const state = this.mapStateSignal();
    return state.filters[state.activeTopicKey];
  }

  getFilter(): Record<string, any> {
    return this.getActiveFilter();
  }

  getFilteredData(feature: any): any {
    const state = this.mapStateSignal();
    const topicKey = TOPICS[state.activeTopicKey].jsonKey;
    const data = feature.properties[topicKey];
    if(state.activeTopicKey == 'human-trafficking') {
      const filter = state.filters['human-trafficking'] as HumanTraffickingFilter;
      return data[filter.year][filter.gender][filter.metric][filter.ageGroup];
    } else if(state.activeTopicKey == 'teenage-pregnancy') {
      const filter = state.filters['teenage-pregnancy'] as TeenagePregnancyFilter;
      return data[filter.year][filter.ageGroup];
    } else if(state.activeTopicKey == 'rape') {
      const filter = state.filters['rape'] as RapeFilter;
      return data[filter.year][filter.gender][filter.metric][filter.ageGroup];
    } else if(state.activeTopicKey == 'feminicide') {
      const filter = state.filters['feminicide'] as FeminicideFilter;
      return data[filter.year][filter.metric];
    }
  }

  static getFilteredDataStatic(feature: any, topic: TopicKey, filter: HumanTraffickingFilter | TeenagePregnancyFilter): any {
    const topicKey = TOPICS[topic].jsonKey;
    const data = feature.properties[topicKey];
    if(topic == 'human-trafficking') {
      const htFilter = filter as HumanTraffickingFilter;
      return data[htFilter.year][htFilter.gender][htFilter.metric][htFilter.ageGroup];
    } else if(topic == 'teenage-pregnancy') {
      const tpFilter = filter as TeenagePregnancyFilter;
      return data[tpFilter.year][tpFilter.ageGroup];
    } else if(topic == 'rape') {
      const rFilter = filter as RapeFilter;
      return data[rFilter.year][rFilter.gender][rFilter.metric][rFilter.ageGroup]
    } else if (topic == 'feminicide') {
      const fFilter = filter as FeminicideFilter;
      return data[fFilter.year][fFilter.metric];
    }
  }

  getFilteredDataSet(features : any) : any {
    const output = features.map((feature: any) => {
      return this.getFilteredData(feature);
    })
    return output;
  }
}
