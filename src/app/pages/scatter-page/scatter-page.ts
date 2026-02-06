import { Component } from '@angular/core';
import { ComparisonSection } from '../../components/scatter/comparison-section/comparison-section';
import { ScatterChart } from '../../components/scatter/scatter-chart/scatter-chart';
@Component({
  selector: 'app-scatter-page',
  imports: [ComparisonSection, ScatterChart],
  templateUrl: './scatter-page.html',
  styleUrl: './scatter-page.scss',
})
export class ScatterPage {
  sidebarOpen = true;
}

