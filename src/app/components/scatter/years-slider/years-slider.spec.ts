import { ComponentFixture, TestBed } from '@angular/core/testing';

import { YearsSlider } from './years-slider';

describe('YearsSlider', () => {
  let component: YearsSlider;
  let fixture: ComponentFixture<YearsSlider>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [YearsSlider]
    })
    .compileComponents();

    fixture = TestBed.createComponent(YearsSlider);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
