import { ComponentFixture, TestBed } from '@angular/core/testing';

import { testProviders } from '@testing/test-providers';
import { MonthlySummaryChartComponent } from './monthly-summary-chart.component';

describe('MonthlySummaryChartComponent', () => {
  let component: MonthlySummaryChartComponent;
  let fixture: ComponentFixture<MonthlySummaryChartComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MonthlySummaryChartComponent],
      providers: [...testProviders],
    }).compileComponents();

    fixture = TestBed.createComponent(MonthlySummaryChartComponent);
    component = fixture.componentInstance;
    component.data = [];
    component.date = new Date();
    component.categories = [];
    fixture.detectChanges();
  });

  it('should be created', () => {
    expect(component).toBeTruthy();
  });
});
