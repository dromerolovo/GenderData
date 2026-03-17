import { Injectable, signal, computed, inject } from '@angular/core';
import { TopicKey } from '../../../core/ssot/topics';
import { DataState } from '../data-state/data-state';

export interface ScatterDataResult {
  points: DepartmentScatterPoint[];
  replacementForLogAdjustment: ReferenceLogAdjustment;
}

export interface DepartmentScatterPoint {
  department: string;
  x: number;
  y: number;
  population: number;
}

export interface VariableConfig {
  topic: TopicKey;
  filters: Record<string, any>;
}

export interface ComparisonConfig {
  varA: VariableConfig;
  varB: VariableConfig;
}

export interface ReferenceLogAdjustment {
  replacement: number;
  reference: number;
}


@Injectable({
  providedIn: 'root',
})
export class ScatterState {

    static readonly defaultComparison = {
    varA: {
      topic: 'human-trafficking' as TopicKey,                                                                                                                                  
      filters: {
        year: 2023,  
        gender: 'female',
        metric: 'perHundredThousand',
        ageGroup: 'all'
      }
    },
    varB: {
      topic: 'teenage-pregnancy' as TopicKey,
      filters: {
        year: 2023,
        ageGroup: 'until14'
      }
    }
  }

  private dataState = inject(DataState);
  public comparison = signal<ComparisonConfig>(ScatterState.defaultComparison);
  public hoveredDepartment = signal<string | null>(null);
  public departmentsSelected = signal<string[]>([]);


  departmentData = computed(() => {
    const comp = this.comparison();

    if (!comp) {
      console.error('Comparison configuration is not set.');
    }

    return this.computeScatterData(comp.varA, comp.varB);
  });

  updateComparison(
    topicA: TopicKey | null,
    filtersA: Record<string, any>,
    topicB: TopicKey | null,
    filtersB: Record<string, any>
  ) {
    if (!topicA || !topicB) {
      alert('Las dos temáticas deben estar seleccionadas!');
      return;
    }

    this.comparison.set({
      varA: { topic: topicA, filters: filtersA },
      varB: { topic: topicB, filters: filtersB }
    });
  }

  private computeScatterData(varA: VariableConfig, varB: VariableConfig): ScatterDataResult {
    const features = this.dataState.geoData$()?.features ?? [];
    const populationYear = varA.filters['year'] ?? varB.filters['year'] ?? 2023;
    const data: DepartmentScatterPoint[] = features.map((feature: any) => ({
      department: feature.properties['departmentName'] as string,
      x: this.dataState.getFilteredData(feature, varA.topic, varA.filters) as number,
      y: this.dataState.getFilteredData(feature, varB.topic, varB.filters) as number,
      population: this.dataState.getFilteredData(feature, 'population', { year: populationYear, gender: 'all' }) as number
    }));

    const xReplacement = this.computeZeroReplacement(data.map(p => p.x));
    const yReplacement = this.computeZeroReplacement(data.map(p => p.y));

    const adjustData = data.map(p => ({
      ...p,
      x: p.x === 0 ? xReplacement : p.x,
      y: p.y === 0 ? yReplacement : p.y,
    }));

    const secondLowestXValue = [...new Set(data.map(p => p.x))].filter(v => v > 0).sort((a, b) => a - b)[0] ?? xReplacement;

    return {
      points: adjustData,
      replacementForLogAdjustment: {
        replacement: xReplacement,
        reference: secondLowestXValue
      }
    };
  }

  private computeZeroReplacement(values: number[]): number {
    const positiveValues = [...new Set(values)].filter(v => v > 0).sort((a, b) => a - b);
    if (positiveValues.length === 0) return 0.001;
    const lowest = positiveValues[0];
    return lowest > 0.99 ? 0.09 : lowest / 2;
  }

  public setDepartmentsSelected(departments: string[]) {
    this.departmentsSelected.set(departments);
  }
}
