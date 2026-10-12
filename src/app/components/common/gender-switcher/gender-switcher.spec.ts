import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslocoTesting } from '../../../testing/provide-transloco-testing';

import { GenderSwitcher } from './gender-switcher';

describe('GenderSwitcher', () => {
  let component: GenderSwitcher;
  let fixture: ComponentFixture<GenderSwitcher>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GenderSwitcher],
      providers: [provideTranslocoTesting()],
    })
    .compileComponents();

    fixture = TestBed.createComponent(GenderSwitcher);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
