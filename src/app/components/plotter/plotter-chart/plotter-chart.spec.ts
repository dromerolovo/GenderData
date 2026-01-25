import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PlotterChart } from './plotter-chart';

describe('PlotterChart', () => {
  let component: PlotterChart;
  let fixture: ComponentFixture<PlotterChart>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PlotterChart]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PlotterChart);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
