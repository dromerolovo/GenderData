import { Injectable, signal } from '@angular/core';
import { TOPICS, buildDefaultFilter, TopicKey } from '../../../core/ssot/topics';

export interface MapStateModel {
  activeTopicKey: TopicKey | null;
  filters: Record<TopicKey, Record<string, any>>;
}

export type DisplayView = '3d' | '2d';

@Injectable({
  providedIn: 'root',
})
export class MapState {

  private mapStateSignal = signal<MapStateModel>({
    activeTopicKey: null,
    filters: Object.fromEntries(
      (Object.keys(TOPICS) as TopicKey[]).map(key => [key, buildDefaultFilter(key)])
    ) as Record<TopicKey, Record<string, any>>,
  });


  public mapState$ = this.mapStateSignal.asReadonly();

  private selectedDepartmentSignal = signal<string | null>(null);
  public selectedDepartment$ = this.selectedDepartmentSignal.asReadonly();

  private displayViewSignal = signal<DisplayView>('2d');
  public displayView$ = this.displayViewSignal.asReadonly();

  setSelectedDepartment(department: string | null): void {
    this.selectedDepartmentSignal.set(department);
  }

  getSelectedDepartment(): string | null {
    return this.selectedDepartmentSignal();
  }

  setDisplayView(view: DisplayView): void {
    this.displayViewSignal.set(view);
  }

  setActiveTopicKey(topic: TopicKey | null) {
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
    if (!state.activeTopicKey) return {};
    return state.filters[state.activeTopicKey];
  }

  getFilter(): Record<string, any> {
    return this.getActiveFilter();
  }
}
