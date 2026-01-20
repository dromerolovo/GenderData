import { TestBed } from '@angular/core/testing';

import { ChoroplethClassifier } from './choropleth-classifier';

describe('ChoroplethClassifier', () => {
  let service: ChoroplethClassifier;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ChoroplethClassifier);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
