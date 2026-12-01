import { ComponentFixture, TestBed } from '@angular/core/testing';

import { testProviders } from '@testing/test-providers';
import { CategorySummaryChartComponent } from './category-summary-chart.component';

describe('CategorySummaryChartComponent', () => {
  let component: CategorySummaryChartComponent;
  let fixture: ComponentFixture<CategorySummaryChartComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CategorySummaryChartComponent],
      providers: [...testProviders],
    }).compileComponents();

    fixture = TestBed.createComponent(CategorySummaryChartComponent);
    component = fixture.componentInstance;
    component.data = [];
    component.date = new Date();
    component.categories = [];
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
