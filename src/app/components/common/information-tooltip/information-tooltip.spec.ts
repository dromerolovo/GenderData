import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslocoTesting } from '../../../testing/provide-transloco-testing';

import { InformationTooltip } from './information-tooltip';

describe('InformationTooltip', () => {
  let component: InformationTooltip;
  let fixture: ComponentFixture<InformationTooltip>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InformationTooltip],
      providers: [provideTranslocoTesting()],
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
