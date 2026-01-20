import { TestBed } from '@angular/core/testing';

import { LegendState } from './legend-state';

describe('LeyendState', () => {
  let service: LegendState;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LegendState);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
