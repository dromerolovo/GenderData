import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DepartmentsFilter } from './departments-filter';
import { provideTranslocoTesting } from '../../../testing/provide-transloco-testing';

describe('DepartmentsFilter', () => {
  let component: DepartmentsFilter;
  let fixture: ComponentFixture<DepartmentsFilter>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DepartmentsFilter],
      providers: [provideTranslocoTesting()]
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
