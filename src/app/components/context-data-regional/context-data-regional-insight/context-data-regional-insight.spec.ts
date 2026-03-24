import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ContextDataRegionalInsight } from './context-data-regional-insight';

describe('ContextDataRegionalInsight', () => {
  let component: ContextDataRegionalInsight;
  let fixture: ComponentFixture<ContextDataRegionalInsight>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ContextDataRegionalInsight]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ContextDataRegionalInsight);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
