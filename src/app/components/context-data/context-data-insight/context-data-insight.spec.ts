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
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
