import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Feminicidio } from './feminicidio';

describe('Feminicidio', () => {
  let component: Feminicidio;
  let fixture: ComponentFixture<Feminicidio>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Feminicidio]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Feminicidio);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
