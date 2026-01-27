import { Component } from '@angular/core';
import { NzGridModule } from 'ng-zorro-antd/grid';
import { ComparisonSection } from '../../components/scatter/comparison-section/comparison-section';
import { ScatterChart } from '../../components/scatter/scatter-chart/scatter-chart';
@Component({
  selector: 'app-scatter-page',
  imports: [NzGridModule, ComparisonSection, ScatterChart],
  templateUrl: './scatter-page.html',
  styleUrl: './scatter-page.scss',
})
export class ScatterPage {

}

