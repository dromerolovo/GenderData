import { ComponentFixture, TestBed } from '@angular/core/testing';

import { YearsFilter } from './years-filter';

describe('YearsFilter', () => {
  let component: YearsFilter;
  let fixture: ComponentFixture<YearsFilter>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [YearsFilter]
    })
    .compileComponents();

    fixture = TestBed.createComponent(YearsFilter);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
