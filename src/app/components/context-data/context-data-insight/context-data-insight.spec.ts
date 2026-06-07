import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ContextDataInsight } from './context-data-insight';

describe('ContextDataInsight', () => {
  let component: ContextDataInsight;
  let fixture: ComponentFixture<ContextDataInsight>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ContextDataInsight]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ContextDataInsight);
    component = fixture.componentInstance;
    component.insight = { type: 'five-year-growth', dataHighlight: '10%', description: '', values: [1, 2, 3, 4, 5], years: [2019, 2020, 2021, 2022, 2023] };
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
