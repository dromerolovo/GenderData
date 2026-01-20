import { Injectable } from '@angular/core';
import { DataTopic } from '../../../services/state/map-state/map-state';
import { EqualWidthClassifier } from './providers/EqualWidthClassifier';
import { Log10Classifer } from './providers/Log10Classifer';
import { IClassifierProvider } from './providers/IClassifierProvider';
import { JenksClassifier } from './providers/JenksClassifier';

@Injectable({
  providedIn: 'root',
})  
export class ChoroplethClassifier {
  private colors = [0xffffcc, 0xffeda0, 0xfed976, 0xfeb24c, 0xfd8d3c, 0xfc4e2a, 0xe31a1c, 0xb10026];
  private extrusionVals = [0.05, 0.15, 0.25, 0.4, 0.55, 0.7, 0.85, 1.0];


  private data : any[] = []

  loadData(data: any[]) {
    this.data = data;
  }

  getValuesFromExtrusion(value : number, topic: DataTopic, filter: any) : any {
    if(topic === 'human-trafficking') {
      let values = this.data.map(d => d.properties['humanTraffickingData']);
      if (filter === 'incidences') { 
        let incidences = values.map(v => v["incidences"]);
        return this.getValuesFromIncidences(value, incidences, new JenksClassifier());
      }
      if (filter === 'perThousand') {
        let incidences = values.map(v => v["perThousand"]);
        return this.getValuesFromIncidences(value, incidences, new JenksClassifier());
       }
    }
  }

  private getValuesFromIncidences(value: number, incidences: number[], strategy: IClassifierProvider) : any {
    let logIntervals = strategy.getIntervals(incidences, this.colors.length - 1);
    const scale = 5;
    for (let i = 0; i < logIntervals.length; i++) {
          if(i === logIntervals.length - 1 && value >= logIntervals[i]) {
            console.log({
              heightForExtrusion : this.extrusionVals[i] * scale,
              colorForExtrusion: this.colors[i]
            })
            return {
              heightForExtrusion : this.extrusionVals[i] * scale,
              colorForExtrusion: this.colors[i]
            }
          }
          if(value >= logIntervals[i] && value < logIntervals[i + 1]) {
            console.log(
              {
              heightForExtrusion : this.extrusionVals[i] * scale,
              colorForExtrusion: this.colors[i]
            }
            )
            return {
              heightForExtrusion : this.extrusionVals[i] * scale,
              colorForExtrusion: this.colors[i]
            }
          }
        }
  }
}
