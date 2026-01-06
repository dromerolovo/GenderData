import { TestBed } from '@angular/core/testing';

import { LeyendState } from './leyend-state';

describe('LeyendState', () => {
  let service: LeyendState;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LeyendState);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
