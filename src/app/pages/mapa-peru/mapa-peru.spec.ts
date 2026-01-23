import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MapaPeru } from './mapa-peru';

describe('MapaPeru', () => {
  let component: MapaPeru;
  let fixture: ComponentFixture<MapaPeru>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MapaPeru]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MapaPeru);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
