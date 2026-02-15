import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Violacion } from './violacion';

describe('Violacion', () => {
  let component: Violacion;
  let fixture: ComponentFixture<Violacion>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Violacion]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Violacion);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
