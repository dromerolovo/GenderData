import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ContextDataInsight } from './context-data-insight';
import { provideTranslocoTesting } from '../../../testing/provide-transloco-testing';

describe('ContextDataInsight', () => {
  let component: ContextDataInsight;
  let fixture: ComponentFixture<ContextDataInsight>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ContextDataInsight],
      providers: [provideTranslocoTesting()]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ContextDataInsight);
    component = fixture.componentInstance;
    component.insight = { primaryMetric: '10%', description: '', source: '', topic: 'human-trafficking', variant: 1 };
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
