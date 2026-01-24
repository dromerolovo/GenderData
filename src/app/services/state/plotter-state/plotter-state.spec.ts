import { TestBed } from '@angular/core/testing';

import { PlotterState } from './plotter-state';

describe('PlotterState', () => {
  let service: PlotterState;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PlotterState);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
