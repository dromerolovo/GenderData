import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslocoTesting } from '../../../testing/provide-transloco-testing';

import { MapDisplayControls } from './map-display-controls';

describe('MapDisplayControls', () => {
  let component: MapDisplayControls;
  let fixture: ComponentFixture<MapDisplayControls>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MapDisplayControls],
      providers: [provideTranslocoTesting()],
    })
    .compileComponents();

    fixture = TestBed.createComponent(MapDisplayControls);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
