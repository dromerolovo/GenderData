import { Injectable, signal } from '@angular/core';

export type DataTopic = "human-trafficking"

export const dataTopicMapping = {
  'human-trafficking': 'HumanTraffickingData',
}

export interface DataFilter {}

export type HumanTraffickingFilter = 'incidences' | 'incidencesNormalized'

export interface MapStateModel {
  activeDataTopic: DataTopic;
  humanTraffickingFilters: HumanTraffickingFilter;
}

@Injectable({
  providedIn: 'root',
})
export class MapState {

  private mapStateSignal = signal<MapStateModel>({
    activeDataTopic: "human-trafficking",
    humanTraffickingFilters: "incidences"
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
      humanTraffickingFilters: filter,
    }));
  }
}
