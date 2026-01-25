import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ScatterPage } from './scatter-page';

describe('ScatterPage', () => {
  let component: ScatterPage;
  let fixture: ComponentFixture<ScatterPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ScatterPage]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ScatterPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
