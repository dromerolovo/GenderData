import { Injectable, signal } from '@angular/core';

export type DataTopic = "human-trafficking" | "teenage-pregnancy";

export const dataFilterLabelMapping = {
  'incidences': 'Incidencias',
  'perThousand': 'por cada 1,000 habitantes',
}

//@TODO: Refactor dataTopicMapping, just include the map to value in the geojson, skip this mapping
export const dataTopicMapping = {
  'human-trafficking': 'humanTraffickingData',
  'teenage-pregnancy': 'teenagePregnancyData',
}

export interface DataFilter {}
export type Gender = 'male' | 'female'
export type Metric = 'incidences' | 'perThousand'

export type HumanTraffickingAgeGroup = 'until12' | 'from12to17' | 'from18to29' | 'from30to59' | 'all'
export type HumanTraffickingYear = 2023 | 2024



export type HumanTraffickingFilter = {
  year: HumanTraffickingYear;
  gender: Gender
  metric: Metric;
  ageGroup: HumanTraffickingAgeGroup;
}

export type TeenagePregnacyAgeGroup = 'until15' | 'from16to19';

export type TeenagePregnancyFilter = {
  year: number;
  ageGroup: TeenagePregnacyAgeGroup;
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

  //@TODO: The initial state of the map should be empty, and the map should render without any extrusion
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

  getFilteredDataSet(features : any) : any {
    const output = features.map((feature: any) => {
      return this.getFilteredData(feature);
    })
    return output;
  }
}
