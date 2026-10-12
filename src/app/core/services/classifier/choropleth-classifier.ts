import { Injectable } from '@angular/core';
import { TopicKey, Filter } from '../../ssot/topics';
import { EqualWidthClassifier } from './providers/EqualWidthClassifier';
import { Log10Classifer } from './providers/Log10Classifer';
import { IClassifierProvider } from './providers/IClassifierProvider';
import { JenksClassifier } from './providers/JenksClassifier';
import { DownwardsHalfClassifier } from './providers/DownwardsHalfClassifier';

export type ExtrusionValues = { heightForExtrusion: number; colorForExtrusion: number };

@Injectable({
  providedIn: 'root',
})  
export class ChoroplethClassifier {
  private colors = [0xFEF1F4, 0xFAD1DB, 0xF5A3B7, 0xF07593, 0xEB476F, 0xE6194B, 0xB8143C, 0x8A0F2D];
  private extrusionVals = [0.05, 0.15, 0.25, 0.4, 0.55, 0.7, 0.85, 1.0];

  private intervals: number[] = [];
  private incidences : number[] = []

  getColors() : number[] {
    return this.colors;
  }

  getExtrusionVals() : number[] {
    return this.extrusionVals;
  }

  getIntervals() : number[] {
    return this.intervals;
  }

  loadData(incidences: number[], topic: TopicKey, filter: Filter) {
    this.incidences = incidences;

    if(incidences.every(v => v === 0)) {
      this.intervals = [0];
      return;
    }

    if(topic === 'human-trafficking') {
      if (filter.metric === 'incidences') {
        this.intervals = this.computeIntervals(incidences, new Log10Classifer(), true);
        return;
      } else {
        this.intervals = this.computeIntervals(incidences, new DownwardsHalfClassifier());
      }
    }

    if (topic == 'teenage-pregnancy') {
      if (filter.metric === 'perHundredThousand') {
        this.intervals = this.computeIntervals(incidences, new JenksClassifier());
        return;
      }
      this.intervals = this.computeIntervals(incidences, new JenksClassifier(), true);
    }

    if (topic == 'rape') {
      if (filter.metric === 'perHundredThousand') {
        this.intervals = this.computeIntervals(incidences, new JenksClassifier());
        return;
      }
      this.intervals = this.computeIntervals(incidences, new JenksClassifier(), true);
    }

    if (topic == 'feminicide') {
      if (filter.metric === 'perHundredThousand') {
        this.intervals = this.computeIntervals(incidences, new JenksClassifier());
        return;
      }
      this.intervals = this.computeIntervals(incidences, new JenksClassifier(), true);
    }

    if (topic == 'population') {
      this.intervals = this.computeIntervals(incidences, new Log10Classifer(), true);
      return;
    }
  }

  getValuesFromExtrusion(value : number) : ExtrusionValues {
    return this.getValuesFromIncidences(value);
  }

  private computeIntervals(incidences: number[], strategy: IClassifierProvider, asIntegers: boolean = false) : number[] {
    const intervals = strategy.getIntervals(incidences, this.colors.length);

    if(asIntegers) {
      const fixedIntervals = intervals.map((val) => Math.floor(val));
      return fixedIntervals;
    }

    const fixedIntervals = intervals.map((val) => Math.round(val * 100000) / 100000);
    return fixedIntervals;
  }

  private getValuesFromIncidences(value: number) : ExtrusionValues {

    const scale = 5;
    for (let i = 0; i < this.intervals.length; i++) {
          if(i === this.intervals.length - 1 && value >= this.intervals[i]) {
            return {
              heightForExtrusion : this.extrusionVals[i] * scale,
              colorForExtrusion: this.colors[i]
            }
          }
          if(value >= this.intervals[i] && value < this.intervals[i + 1]) {
            return {
              heightForExtrusion : this.extrusionVals[i] * scale,
              colorForExtrusion: this.colors[i]
            }
          }
        }
    
    return {
      heightForExtrusion : this.extrusionVals[0] * scale,
      colorForExtrusion: this.colors[0]
    }
  }
}
