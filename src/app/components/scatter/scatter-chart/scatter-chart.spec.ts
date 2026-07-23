import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ScatterChart } from './scatter-chart';
import { provideTranslocoTesting } from '../../../testing/provide-transloco-testing';

describe('ScatterChart', () => {
  let component: ScatterChart;
  let fixture: ComponentFixture<ScatterChart>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ScatterChart],
      providers: [provideTranslocoTesting()]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ScatterChart);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
