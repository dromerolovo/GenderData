import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GenderInequality } from './gender-inequality';

describe('GenderInequality', () => {
  let component: GenderInequality;
  let fixture: ComponentFixture<GenderInequality>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GenderInequality]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GenderInequality);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
