import { ComponentFixture, TestBed } from '@angular/core/testing';

import { testProviders } from '@testing/test-providers';
import { LogExpenseComponent } from './log-expense.component';

describe('LogExpenseComponent', () => {
  let component: LogExpenseComponent;
  let fixture: ComponentFixture<LogExpenseComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LogExpenseComponent],
      providers: [...testProviders],
    }).compileComponents();

    fixture = TestBed.createComponent(LogExpenseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should be created', () => {
    expect(component).toBeTruthy();
  });
});
