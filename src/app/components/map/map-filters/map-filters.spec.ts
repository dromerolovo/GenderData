import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MapFilters } from './map-filters';

describe('MapFilters', () => {
  let component: MapFilters;
  let fixture: ComponentFixture<MapFilters>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MapFilters]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MapFilters);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
