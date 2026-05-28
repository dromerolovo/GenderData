import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InformationTooltip } from './information-tooltip';

describe('InformationTooltip', () => {
  let component: InformationTooltip;
  let fixture: ComponentFixture<InformationTooltip>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InformationTooltip]
    })
    .compileComponents();

    fixture = TestBed.createComponent(InformationTooltip);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
