import { TestBed } from '@angular/core/testing';

import { GeoState } from './geo-state';

describe('GeoState', () => {
  let service: GeoState;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(GeoState);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
