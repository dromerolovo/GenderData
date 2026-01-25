import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PlotterPage } from './plotter-page';

describe('PlotterPage', () => {
  let component: PlotterPage;
  let fixture: ComponentFixture<PlotterPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PlotterPage]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PlotterPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
