import { Injectable, signal } from '@angular/core';

export type MapDataTopic = 'human-trafficking';

export interface MapStateModel {
  activeDataTopic: MapDataTopic | null;
}

export interface HumanTraffickingFilters {
  gender: "male" | "female",
  ageRange: number
}

@Injectable({
  providedIn: 'root',
})
export class MapState {

  private mapStateSignal = signal<MapStateModel>({
    activeDataTopic: null,
  });

  public mapState$ = this.mapStateSignal.asReadonly();

  setActiveDataTopic(topic: MapDataTopic | null) {
    this.mapStateSignal.update((state) => ({
      ...state,
      activeDataTopic: topic,
    }));
  }
}
