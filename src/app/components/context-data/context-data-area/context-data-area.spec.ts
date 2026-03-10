import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ContextDataArea } from './context-data-area';

describe('ContextDataArea', () => {
  let component: ContextDataArea;
  let fixture: ComponentFixture<ContextDataArea>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ContextDataArea]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ContextDataArea);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
