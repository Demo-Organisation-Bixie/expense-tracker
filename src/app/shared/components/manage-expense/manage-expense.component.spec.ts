import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';

import { testProviders } from '@testing/test-providers';
import { ManageExpenseData } from '../../interfaces/manage-expense-data';
import { ManageExpenseComponent } from './manage-expense.component';

describe('ManageExpenseComponent', () => {
  let component: ManageExpenseComponent;
  let fixture: ComponentFixture<ManageExpenseComponent>;

  const dialogData: ManageExpenseData = {
    expense: {
      id: 'exp-001',
      name: 'Test Expense',
      date: '2024-01-15',
      category: 'Food',
      type: 'expense',
      amount: 42.5,
    },
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ManageExpenseComponent],
      providers: [...testProviders, { provide: MAT_DIALOG_DATA, useValue: dialogData }],
    }).compileComponents();

    fixture = TestBed.createComponent(ManageExpenseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should be created', () => {
    expect(component).toBeTruthy();
  });
});
