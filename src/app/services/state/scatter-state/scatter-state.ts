import { Injectable, signal, computed, inject } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { TopicKey, Filter, DepartmentFeature, populationFilter } from '../../../core/ssot/topics';
import { DataState } from '../data-state/data-state';
import { FilterOptions } from '../filter-options/filter-options';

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
  topic: TopicKey | '';
  /** Built by the comparison UI from the options in the data. */
  filters: Filter;
}

export interface ComparisonConfig {
  varA: VariableConfig;
  varB: VariableConfig;
}

export interface ReferenceLogAdjustment {
  replacement: number;
  xReplacement: number;
  yReplacement: number;
  reference: number;
}


@Injectable({
  providedIn: 'root',
})
export class ScatterState {
  private static readonly AXIS_PADDING_FRACTION = 0.12;
  private static readonly ZERO_OFFSET_FRACTION = 0.002;

  static readonly defaultComparison: ComparisonConfig = {
    varA: { topic: '', filters: { year: 2024, gender: null, metric: null, ageGroup: null } },
    varB: { topic: '', filters: { year: 2024, gender: null, metric: null, ageGroup: null } },
  }

  private dataState = inject(DataState);
  private filterOptions = inject(FilterOptions);
  private transloco = inject(TranslocoService);
  public comparison = signal<ComparisonConfig>(ScatterState.defaultComparison);
  public hoveredDepartment = signal<string | null>(null);
  public departmentsSelected = signal<string[]>([]);
  public yearTransition = signal<{ fromYear: number; toYear: number; progress: number } | null>(null);


  static readonly emptyData: ScatterDataResult = {
    points: [],
    replacementForLogAdjustment: { replacement: 0, xReplacement: 0, yReplacement: 0, reference: 0 },
    xRange: { min: 0, max: 100 },
    yRange: { min: 0, max: 1.25 },
    xHasZero: false,
    yHasZero: false,
  };

  departmentData = computed(() => {
    const comp = this.comparison();
    const transition = this.yearTransition();

    if (!comp.varA.topic || !comp.varB.topic) {
      return ScatterState.emptyData;
    }

    if (transition) {
      const fromComp: ComparisonConfig = {
        varA: { ...comp.varA, filters: { ...comp.varA.filters, year: transition.fromYear } },
        varB: { ...comp.varB, filters: { ...comp.varB.filters, year: transition.fromYear } },
      };
      const toComp: ComparisonConfig = {
        varA: { ...comp.varA, filters: { ...comp.varA.filters, year: transition.toYear } },
        varB: { ...comp.varB, filters: { ...comp.varB.filters, year: transition.toYear } },
      };

      const fromData = this.computeScatterData(fromComp.varA, fromComp.varB);
      const toData = this.computeScatterData(toComp.varA, toComp.varB);
      const t = Math.min(1, Math.max(0, transition.progress));

      const toByDepartment = new Map(toData.points.map(point => [point.department, point]));
      const points = fromData.points.map(fromPoint => {
        const toPoint = toByDepartment.get(fromPoint.department) ?? fromPoint;
        return {
          department: fromPoint.department,
          x: fromPoint.x + (toPoint.x - fromPoint.x) * t,
          y: fromPoint.y + (toPoint.y - fromPoint.y) * t,
          population: fromPoint.population + (toPoint.population - fromPoint.population) * t,
        };
      });

      const xValues = points.map(point => point.x).filter(value => Number.isFinite(value));
      const yValues = points.map(point => point.y).filter(value => Number.isFinite(value));
      const xReplacement = fromData.replacementForLogAdjustment.xReplacement;
      const secondLowestXValue = [...new Set(xValues)]
        .filter(value => value > xReplacement)
        .sort((a, b) => a - b)[0] ?? xReplacement;

      return {
        points,
        replacementForLogAdjustment: {
          ...fromData.replacementForLogAdjustment,
          reference: secondLowestXValue,
        },
        xRange: {
          min: Math.min(fromData.xRange.min, toData.xRange.min),
          max: Math.max(fromData.xRange.max, toData.xRange.max),
        },
        yRange: {
          min: Math.min(fromData.yRange.min, toData.yRange.min),
          max: Math.max(fromData.yRange.max, toData.yRange.max),
        },
        xHasZero: fromData.xHasZero || toData.xHasZero,
        yHasZero: fromData.yHasZero || toData.yHasZero,
      };
    }

    return this.computeScatterData(comp.varA, comp.varB);
  });

  /** Null when an indicator is missing. */
  updateComparison(config: ComparisonConfig | null) {
    if (config === null) {
      alert(this.transloco.translate('comparison.bothIndicatorsRequired'));
      return;
    }
    this.comparison.set(config);
  }

  private computeScatterData(varA: VariableConfig, varB: VariableConfig): ScatterDataResult {
    const features = this.dataState.geoData$()?.features ?? [];
    const populationYear = varA.filters.year;
    const topicA = varA.topic;
    const topicB = varB.topic;
    if (!topicA || !topicB) {
      return ScatterState.emptyData;
    }
    const filterA = varA.filters;
    const filterB = varB.filters;

    // varA → X axis, varB → Y axis
    const xRange = this.computeGlobalRange(topicA, varA.filters, features);
    const yRange = this.computeGlobalRange(topicB, varB.filters, features);

    const xReplacement = this.computeZeroReplacementFromGlobalRange(xRange);
    const yReplacement = this.computeZeroReplacementFromGlobalRange(yRange);

    let xHasZero = false;
    let yHasZero = false;

    const data: DepartmentScatterPoint[] = features.map(feature => {
      // Missing values are treated as 0 (drawn at the zero replacement on the log axis).
      const rawX = this.dataState.getFilteredData(feature, topicA, filterA) ?? 0;
      const rawY = this.dataState.getFilteredData(feature, topicB, filterB) ?? 0;
      if (rawX === 0) xHasZero = true;
      if (rawY === 0) yHasZero = true;
      return {
        department: feature.properties.departmentName,
        x: rawX === 0 ? xReplacement : rawX,
        y: rawY === 0 ? yReplacement : rawY,
        population: this.dataState.getFilteredData(feature, 'population', populationFilter(populationYear, 'all')) ?? 0
      };
    });

    const secondLowestXValue = [...new Set(data.map(p => p.x))].filter(v => v > xReplacement).sort((a, b) => a - b)[0] ?? xReplacement;

    return {
      points: data,
      replacementForLogAdjustment: {
        replacement: xReplacement,
        xReplacement,
        yReplacement,
        reference: secondLowestXValue
      },
      xRange,
      yRange,
      xHasZero,
      yHasZero,
    };
  }

  private computeGlobalRange(topic: TopicKey, filters: Filter, features: DepartmentFeature[]): AxisRange {
    const years = this.filterOptions.getYears(topic);
    let globalMin = Infinity;
    let globalMax = -Infinity;

    for (const year of years) {
      const filtersForYear = { ...filters, year };
      for (const feature of features) {
        const val = this.dataState.getFilteredData(feature, topic, filtersForYear);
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
    const axisMinLog = logMin - ScatterState.AXIS_PADDING_FRACTION * logRange;
    // return Math.pow(10, axisMinLog + ScatterState.ZERO_OFFSET_FRACTION * logRange);
    return Math.pow(10, axisMinLog);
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

  setYearTransition(fromYear: number, toYear: number, progress: number): void {
    this.yearTransition.set({ fromYear, toYear, progress });
  }

  clearYearTransition(): void {
    this.yearTransition.set(null);
  }
}
