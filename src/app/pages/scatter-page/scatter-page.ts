import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ComparisonSection } from '../../components/scatter/comparison-section/comparison-section';
import { ScatterChart } from '../../components/scatter/scatter-chart/scatter-chart';
import { YearsSlider } from '../../components/scatter/years-slider/years-slider';
import { DataState } from '../../services/state/data-state/data-state';
import { MapState } from '../../services/state/map-state/map-state';

@Component({
  selector: 'app-scatter-page',
  imports: [CommonModule, ComparisonSection, ScatterChart, YearsSlider],
  templateUrl: './scatter-page.html',
  styleUrl: './scatter-page.scss',
})
export class ScatterPage {
  sidebarOpen = true;

  private dataState = inject(DataState);
  private mapState = inject(MapState);

  get totalPopulation(): number | null {
    const year = this.mapState.getActiveFilter()['year'];
    return this.dataState.getTotalPopulation(year);
  }
}

