import { Component } from '@angular/core';
import { NzGridModule } from 'ng-zorro-antd/grid';
import { ComparisonSection } from '../../components/plotter/comparison-section/comparison-section';
@Component({
  selector: 'app-plotter-page',
  imports: [NzGridModule, ComparisonSection],
  templateUrl: './plotter-page.html',
  styleUrl: './plotter-page.scss',
})
export class PlotterPage {

}

