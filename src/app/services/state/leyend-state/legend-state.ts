import { Injectable, signal } from '@angular/core';
import { max } from 'd3';


export interface LegendInterval {
  min: number;
  max: number | null;
  color: number;
}

export interface LegendStateModel {
  intervals: LegendInterval[];
  dataMin: number;
  dataMax: number;
}

@Injectable({
  providedIn: 'root',
})
export class LegendState {
  private legendStateSignal = signal<LegendStateModel>({
    intervals: [],
    dataMin: 0,
    dataMax: 0,
  });

  public legendState$ = this.legendStateSignal.asReadonly();

  updateLegendState(intervals: number[], colors: number[], dataMin: number, dataMax: number) {
    const legendIntervals: LegendInterval[] = intervals.map((min, index) => ({
      min: min,
      max: index < intervals.length - 1 ? intervals[index + 1] : null,
      color: colors[index],
    }))
    this.legendStateSignal.set({ intervals: legendIntervals, dataMin, dataMax });
  }
}
