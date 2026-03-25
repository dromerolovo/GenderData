import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ComparisonSection } from '../../components/scatter/comparison-section/comparison-section';
import { ScatterChart } from '../../components/scatter/scatter-chart/scatter-chart';
import { YearsSlider } from '../../components/scatter/years-slider/years-slider';
import { DepartmentsFilter } from '../../components/scatter/departments-filter/departments-filter';
import { ScatterAxisLabels } from '../../components/scatter/scatter-axis-labels/scatter-axis-labels';
import { DataState } from '../../services/state/data-state/data-state';
import { MapState } from '../../services/state/map-state/map-state';
import { ScatterState } from '../../services/state/scatter-state/scatter-state';

@Component({
  selector: 'app-scatter-page',
  imports: [CommonModule, ComparisonSection, ScatterChart, YearsSlider, DepartmentsFilter, ScatterAxisLabels],
  templateUrl: './scatter-page.html',
  styleUrl: './scatter-page.scss',
})
export class ScatterPage {
  sidebarOpen = true;

  private dataState = inject(DataState);
  private mapState = inject(MapState);
  private scatterState = inject(ScatterState);

  get totalPopulation(): number | null {
    const year = this.mapState.getActiveFilter()['year'];
    return this.dataState.getTotalPopulation(year);
  }

  get currentScatterYear(): number {
    return this.scatterState.comparison().varA.filters['year'] ?? 2024;
  }

  onYearChange(year: number): void {
    const current = this.scatterState.comparison();
    this.scatterState.comparison.set({
      varA: { ...current.varA, filters: { ...current.varA.filters, year } },
      varB: { ...current.varB, filters: { ...current.varB.filters, year } },
    });
  }
}

