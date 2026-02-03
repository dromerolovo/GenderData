import { Injectable, signal, computed, inject, PLATFORM_ID } from '@angular/core';
import { DataTopic } from '../../../types/GeneralTypes';
import * as d3 from 'd3';
import { MapState } from '../map-state/map-state';
import { HumanTraffickingFilter, TeenagePregnancyFilter } from '../../../types/FilterTypes';
import { isPlatformBrowser } from '@angular/common';
import { Data } from '@angular/router';

export interface ScatterDataResult {
  points: DepartmentScatterPoint[];
  replacementForLogAdjustment: ReferenceLogAdjustment;
}

export interface DepartmentScatterPoint {
  department: string;
  x: number;
  y: number;
}

export interface VariableConfig {
  topic: DataTopic;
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
      topic: 'human-trafficking' as DataTopic,                                                                                                                                  
      filters: {
        year: 2023,  
        gender: 'female',
        metric: 'incidences',
        ageGroup: 'all'
      }
    },
    varB: {
      topic: 'teenage-pregnancy' as DataTopic,
      filters: {
        year: 2023,
        ageGroup: 'until15'
      }
    }
  }

  public comparison = signal<ComparisonConfig>(ScatterState.defaultComparison);
  private geoFeatures = signal<any[]>([]);
  private platformId = inject(PLATFORM_ID);
  public hoveredDepartment = signal<string | null>(null);
  public departmentsSelected = signal<string[]>([]);

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      d3.json('test1.geojson').then((data: any) => {
        if (data) {
          this.geoFeatures.set(data.features);
        }
      });
    }
  }


  departmentData = computed(() => {
    const comp = this.comparison();

    if (!comp) {
      console.error('Comparison configuration is not set.');
    }

    return this.computeScatterData(comp.varA, comp.varB);
  });

  updateComparison(
    topicA: DataTopic | null,
    filtersA: Record<string, any>,
    topicB: DataTopic | null,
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
    const data =  this.geoFeatures().map(feature => ({
      department: feature.properties['departmentName'],
      x: MapState.getFilteredDataStatic(feature, varA.topic, this.castFilter(varA)),
      y: MapState.getFilteredDataStatic(feature, varB.topic, this.castFilter(varB))
    }))
    
    const secondLowestXValue = [...new Set(data.map(p => p.x))].sort((a, b) => a - b)[1];
    let replacement = 0;

    if(secondLowestXValue > 0.99) {
      replacement = 0.09;
    } else {
      replacement = secondLowestXValue / 2;
    }

    const adjustData = data.map(scatterPoint => {
      if(scatterPoint.x === 0) {
        return {
          ...scatterPoint,
          x: replacement
        }
      }
      return scatterPoint;
    })

    return {
      points: adjustData,
      replacementForLogAdjustment: {
        replacement: replacement,
        reference: secondLowestXValue
      }
    };
  }

  private castFilter(variable: VariableConfig): HumanTraffickingFilter | TeenagePregnancyFilter {
    if (variable.topic === 'human-trafficking') {
      return variable.filters as HumanTraffickingFilter;
    }
    return variable.filters as TeenagePregnancyFilter;
  }

  public setDepartmentsSelected(departments: string[]) {
    this.departmentsSelected.set(departments);
  }
}
