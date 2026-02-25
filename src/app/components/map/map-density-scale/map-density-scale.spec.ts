import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MapDensityScale } from './map-density-scale';

describe('MapDensityScale', () => {
  let component: MapDensityScale;
  let fixture: ComponentFixture<MapDensityScale>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MapDensityScale]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MapDensityScale);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
