import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ContextDataRegionalArea } from './context-data-regional-area';

describe('ContextDataRegionalArea', () => {
  let component: ContextDataRegionalArea;
  let fixture: ComponentFixture<ContextDataRegionalArea>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ContextDataRegionalArea]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ContextDataRegionalArea);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
