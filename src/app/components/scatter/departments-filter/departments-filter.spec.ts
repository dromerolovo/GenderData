import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DepartmentsFilter } from './departments-filter';

describe('DepartmentsFilter', () => {
  let component: DepartmentsFilter;
  let fixture: ComponentFixture<DepartmentsFilter>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DepartmentsFilter]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DepartmentsFilter);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
