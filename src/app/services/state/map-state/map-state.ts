import { Injectable, signal } from '@angular/core';

export type DataTopic = "human-trafficking"

export interface DataFilter {}

export type HumanTraffickingFilter = 'incidences' | 'incidencesNormalized'

export interface MapStateModel {
  activeDataTopic: DataTopic | null;
  humanTraffickingFilters: HumanTraffickingFilter | null;
}

@Injectable({
  providedIn: 'root',
})
export class MapState {

  private mapStateSignal = signal<MapStateModel>({
    activeDataTopic: null,
    humanTraffickingFilters: null
  });

  public mapState$ = this.mapStateSignal.asReadonly();

  setActiveDataTopic(topic: DataTopic | null) {
    this.mapStateSignal.update((state) => ({
      ...state,
      activeDataTopic: topic,
    }));
  }

  setHumanTraffickingFilter(filter: HumanTraffickingFilter | null) {
    this.mapStateSignal.update((state) => ({
      ...state,
      humanTraffickingFilters: filter,
    }));
  }
}
