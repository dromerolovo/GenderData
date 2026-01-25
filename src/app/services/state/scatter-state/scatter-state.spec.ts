import { TestBed } from '@angular/core/testing';

import { ScatterState } from './scatter-state';

describe('ScatterState', () => {
  let service: ScatterState;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ScatterState);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
