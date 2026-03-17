import { Injectable, signal, computed, inject } from '@angular/core';
import { TopicKey, TOPICS } from '../../../core/ssot/topics';
import { DataState } from '../data-state/data-state';

export interface AxisRange {
  min: number;
  max: number;
}

export interface ScatterDataResult {
  points: DepartmentScatterPoint[];
  replacementForLogAdjustment: ReferenceLogAdjustment;
  xRange: AxisRange;
  yRange: AxisRange;
  xHasZero: boolean;
  yHasZero: boolean;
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
  private static readonly AXIS_PADDING_FRACTION = 0.12;
  private static readonly ZERO_OFFSET_FRACTION = 0.002;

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

    const xRange = this.computeGlobalRange(varA, features);
    const yRange = this.computeGlobalRange(varB, features);

    const xReplacement = this.computeZeroReplacementFromGlobalRange(xRange);
    const yReplacement = this.computeZeroReplacementFromGlobalRange(yRange);

    let xHasZero = false;
    let yHasZero = false;

    const data: DepartmentScatterPoint[] = features.map((feature: any) => {
      const rawX = this.dataState.getFilteredData(feature, varA.topic, varA.filters) as number;
      const rawY = this.dataState.getFilteredData(feature, varB.topic, varB.filters) as number;
      if (rawX === 0) xHasZero = true;
      if (rawY === 0) yHasZero = true;
      return {
        department: feature.properties['departmentName'] as string,
        x: rawX === 0 ? xReplacement : rawX,
        y: rawY === 0 ? yReplacement : rawY,
        population: this.dataState.getFilteredData(feature, 'population', { year: populationYear, gender: 'all' }) as number
      };
    });

    const secondLowestXValue = [...new Set(data.map(p => p.x))].filter(v => v > xReplacement).sort((a, b) => a - b)[0] ?? xReplacement;

    return {
      points: data,
      replacementForLogAdjustment: {
        replacement: xReplacement,
        reference: secondLowestXValue
      },
      xRange,
      yRange,
      xHasZero,
      yHasZero,
    };
  }

  private computeGlobalRange(varConfig: VariableConfig, features: any[]): AxisRange {
    const years = (TOPICS[varConfig.topic].filters as any).year.options.map((o: any) => o.value as number);
    let globalMin = Infinity;
    let globalMax = -Infinity;

    for (const year of years) {
      const filtersForYear = { ...varConfig.filters, year };
      for (const feature of features) {
        const val = this.dataState.getFilteredData(feature, varConfig.topic, filtersForYear) as number;
        if (val != null && val > 0) {
          if (val < globalMin) globalMin = val;
          if (val > globalMax) globalMax = val;
        }
      }
    }

    if (globalMin === Infinity) return { min: 0.001, max: 1 };
    return { min: globalMin, max: globalMax };
  }

  private computeZeroReplacementFromGlobalRange(range: AxisRange): number {
    const logMin = Math.log10(Math.max(range.min, 0.001));
    const logMax = Math.log10(range.max);
    const logRange = logMax - logMin || 1;
    // Keep zero points almost on the axis start so they visually cluster near the y-axis line.
    const axisMinLog = logMin - ScatterState.AXIS_PADDING_FRACTION * logRange;
    return Math.pow(10, axisMinLog + ScatterState.ZERO_OFFSET_FRACTION * logRange);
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
