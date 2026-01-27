import { Injectable, signal, computed } from '@angular/core';
import { DataTopic } from '../../../types/GeneralTypes';
import * as d3 from 'd3';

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

@Injectable({
  providedIn: 'root',
})
export class ScatterState {
  private comparison = signal<ComparisonConfig | null>(null);

  departmentData = computed(() => {
    const comp = this.comparison();

    if (!comp) {
      return [];
    }

    return this.computeScatterData(comp.varA, comp.varB);
  });

  updateComparison(
    topicA: DataTopic | '',
    filtersA: Record<string, any>,
    topicB: DataTopic | '',
    filtersB: Record<string, any>
  ) {
    console.log("Comparison update:", topicA, filtersA, topicB, filtersB);
    if (!topicA || !topicB) {
      console.warn('Both topics must be selected');
      return;
    }

    this.comparison.set({
      varA: { topic: topicA, filters: filtersA },
      varB: { topic: topicB, filters: filtersB }
    });
  }

  private computeScatterData(varA: VariableConfig, varB: VariableConfig): DepartmentScatterPoint[] {
    // d3.json('test1.geojson').then((data: any) => {
    //   if(data) {
    //     data.features.forEach((feature: any) => {
    //       const deptName = feature.properties['NOMBDEP']
    //       if()
    //     })
    //   }
    // })
    const departments = [
      'Lima', 'Cusco', 'Arequipa', 'La Libertad', 'Piura', 'Junín',
      'Lambayeque', 'Puno', 'Cajamarca', 'Loreto', 'Ancash', 'Huánuco',
      'San Martín', 'Ica', 'Ayacucho', 'Ucayali', 'Apurímac', 'Amazonas',
      'Tacna', 'Huancavelica', 'Pasco', 'Tumbes', 'Moquegua', 'Madre de Dios', 'Callao'
    ];

    return departments.map((dept, index) => ({
      department: dept,
      x: Math.random() * 50 + 10,
      y: Math.random() * 15 + 3
    }));
  }

  // private processFilters(variable: VariableConfig, feature: any) {
  //   if(variable.topic === 'human-trafficking') {
  //     const data = feature.properties['human_trafficking'];
  //     const incidences = data[variable.filters.year]
  //   }
  // }
}
