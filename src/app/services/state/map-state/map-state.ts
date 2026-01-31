import { Injectable, signal } from '@angular/core';
import { DataTopic } from '../../../types/GeneralTypes';
import { HumanTraffickingFilter, TeenagePregnancyFilter } from '../../../types/FilterTypes';

export const dataFilterLabelMapping = {
  'incidences': 'Incidencias',
  'perThousand': 'por cada 1,000 habitantes',
}

//@TODO: Refactor dataTopicMapping, just include the map to value in the geojson, skip this mapping
export const dataTopicMapping = {
  'human-trafficking': 'humanTraffickingData',
  'teenage-pregnancy': 'teenagePregnancyData',
}


export interface MapStateModel {
  activeDataTopic: DataTopic;
  humanTraffickingFilter: HumanTraffickingFilter;
  teenagePregnancyFilter?: TeenagePregnancyFilter;
}

@Injectable({
  providedIn: 'root',
})
export class MapState {

  private mapStateSignal = signal<MapStateModel>({
    activeDataTopic: "human-trafficking",
    humanTraffickingFilter: { year: 2024, gender: 'female', metric: 'incidences', ageGroup: 'all' },
    teenagePregnancyFilter: { year: 2023, ageGroup: 'until15' },
  });

  public mapState$ = this.mapStateSignal.asReadonly();

  setActiveDataTopic(topic: DataTopic) {
    this.mapStateSignal.update((state) => ({
      ...state,
      activeDataTopic: topic,
    }));
  }

  setHumanTraffickingFilter(filter: HumanTraffickingFilter) {
    this.mapStateSignal.update((state) => ({
      ...state,
      humanTraffickingFilter: filter,
    }));
  }

  setTeenagePregnancyFilter(filter: TeenagePregnancyFilter) {
    this.mapStateSignal.update((state) => ({
      ...state,
      teenagePregnancyFilter: filter,
    }));
  }

  getFilter(): HumanTraffickingFilter | TeenagePregnancyFilter  {
    const state = this.mapStateSignal();

    //@TODO: Add else if more filters are included.
    if(state.activeDataTopic == 'human-trafficking') {
      return state.humanTraffickingFilter;
    } else {
      return state.teenagePregnancyFilter!;
    }
  }

  getFilteredData(feature: any): any {
    const state = this.mapStateSignal();
    const topicKey = dataTopicMapping[state.activeDataTopic];
    const data = feature.properties[topicKey];
    if(state.activeDataTopic == 'human-trafficking') {
      const filter = state.humanTraffickingFilter;
      return data[filter.year][filter.gender][filter.metric][filter.ageGroup];
    } else if(state.activeDataTopic == 'teenage-pregnancy') {
      const filter = state.teenagePregnancyFilter!;
      return data[filter.year][filter.ageGroup];
    }
  }

  static getFilteredDataStatic(feature: any, DataTopic: DataTopic, filter: HumanTraffickingFilter | TeenagePregnancyFilter): any {
    const topicKey = dataTopicMapping[DataTopic];
    const data = feature.properties[topicKey];
    if(DataTopic == 'human-trafficking') {
      const htFilter = filter as HumanTraffickingFilter;
      return data[htFilter.year][htFilter.gender][htFilter.metric][htFilter.ageGroup];
    } else if(DataTopic == 'teenage-pregnancy') {
      const tpFilter = filter as TeenagePregnancyFilter;
      return data[tpFilter.year][tpFilter.ageGroup];
    }
  }

  getFilteredDataSet(features : any) : any {
    const output = features.map((feature: any) => {
      return this.getFilteredData(feature);
    })
    return output;
  }
}
