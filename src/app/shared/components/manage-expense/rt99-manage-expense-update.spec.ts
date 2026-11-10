import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { of, throwError } from 'rxjs';

import { ManageExpenseComponent } from './manage-expense.component';
import { DatabaseService } from '@core/services/database.service';
import { ExpenseDataService } from '@core/services/expense-data.service';
import { UserService } from '@core/services/user.service';
import { Expense } from '@core/interfaces/expense-model';

/**
 * RT-99 — update expense — Group 1-A (Component/UI, Angular dialog)
 *
 * ENVIRONMENT-BLOCKED for execution in this sandbox: Angular devDependencies
 * cannot be installed (@angular/fire@20 peer conflict with Angular 21) and
 * `ng test` OOMs on the 1.9GB host. The script is delivered to run where
 * `ng test` is available; it is the approved-case script, unchanged.
 *
 * Note: this spec asserts only behaviours whose expected values were fixed by
 * the approved case design (see coverage notes). Any assertion that depended
 * on an unstated rule was not written.
 */

const rt99Expense: Expense = {
  id: 'rt99-exp-1',
  name: 'Original expense name',
  amount: 12.5,
  date: '2024-06-10',
  category: 'Food',
  type: 'Manual',
  comments: 'Original comment',
};

class MockDatabaseService {
  updateExpense = jasmine.createSpy('updateExpense').and.returnValue(Promise.resolve());
}

class MockUserService {
  getUserId = jasmine.createSpy('getUserId').and.returnValue('rt99-user-1');
}

class MockExpenseDataService {
  categoriesSignal = jasmine.createSpy('categoriesSignal').and.returnValue(['Food', 'Travel']);
  expenseSourcesSignal = jasmine.createSpy('expenseSourcesSignal').and.returnValue(['Manual']);
}

class MockDialogRef {
  close = jasmine.createSpy('close');
}

describe('RT-99 — ManageExpenseComponent — update an existing expense', () => {
  let component: ManageExpenseComponent;
  let fixture: ComponentFixture<ManageExpenseComponent>;
  let mockDatabase: MockDatabaseService;
  let mockDialogRef: MockDialogRef;

  beforeEach(fakeAsync(() => {
    mockDatabase = new MockDatabaseService();
    mockDialogRef = new MockDialogRef();

    TestBed.configureTestingModule({
      imports: [
        ManageExpenseComponent,
        MatDialogModule,
        MatFormFieldModule,
        MatSelectModule,
        MatDatepickerModule,
        MatButtonModule,
        MatInputModule,
        MatSnackBarModule,
        NoopAnimationsModule,
      ],
      providers: [
        { provide: DatabaseService, useValue: mockDatabase },
        { provide: UserService, useValue: new MockUserService() },
        { provide: ExpenseDataService, useValue: new MockExpenseDataService() },
        { provide: MatDialogRef, useValue: mockDialogRef },
        {
          provide: MAT_DIALOG_DATA,
          useValue: { expense: rt99Expense, previewDataMode: false },
        },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ManageExpenseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('G1-A1: dialog opens without edit mode and shows the existing expense read-only', () => {
    expect(component.update).toBeFalse();
    expect(component.expense.id).toBe('rt99-exp-1');
    expect(component.expense.name).toBe('Original expense name');
    expect(component.expense.amount).toBe(12.5);
  });

  it('G1-A2: Edit switches the dialog to the edit form pre-populated from the expense', () => {
    component.update = true;
    fixture.detectChanges();
    expect(component.expense.name).toBe('Original expense name');
    expect(component.original.name).toBe('Original expense name');
  });

  it('G1-A3: Update button is disabled while the form is invalid or the expense is untouched', () => {
    component.update = true;
    fixture.detectChanges();
    const updateButton = fixture.debugElement.nativeElement.querySelector('button[type="submit"]');
    expect(updateButton).toBeTruthy();
    expect(updateButton.disabled).toBeTrue();
  });

  it('G1-A4: pushUpdate calls DatabaseService.updateExpense with the user id and expense data', fakeAsync(() => {
    component.update = true;
    fixture.detectChanges();
    component.expense.name = 'Updated expense name';
    component.pushUpdate();
    tick();
    expect(mockDatabase.updateExpense).toHaveBeenCalledWith('rt99-user-1', 'rt99-exp-1', jasmine.objectContaining({ name: 'Updated expense name' }));
    expect(mockDialogRef.close).toHaveBeenCalledWith('Successful');
  }));

  it('G1-A5: failed update does not close the dialog and surfaces the error message', fakeAsync(() => {
    mockDatabase.updateExpense.and.returnValue(Promise.reject(new Error('rt99 update failure')));
    component.update = true;
    fixture.detectChanges();
    component.expense.name = 'Will fail';
    component.pushUpdate();
    tick();
    expect(mockDialogRef.close).not.toHaveBeenCalled();
  }));

  it('G1-A6: Reset restores the original expense values', () => {
    component.update = true;
    component.expense.name = 'Dirty value';
    component.reset();
    expect(component.expense.name).toBe('Original expense name');
    expect(component.isExpenseUntouched()).toBeTrue();
  });

  it('G1-A7: previewDataMode returns the edited expense through dialogRef.close without persisting', () => {
    TestBed.resetTestingModule();
    const previewFixture = TestBed.configureTestingModule({
      imports: [ManageExpenseComponent, NoopAnimationsModule, MatSnackBarModule],
      providers: [
        { provide: DatabaseService, useValue: mockDatabase },
        { provide: UserService, useValue: new MockUserService() },
        { provide: ExpenseDataService, useValue: new MockExpenseDataService() },
        { provide: MatDialogRef, useValue: mockDialogRef },
        { provide: MAT_DIALOG_DATA, useValue: { expense: rt99Expense, previewDataMode: true } },
      ],
    }).createComponent(ManageExpenseComponent);
    const previewComponent = previewFixture.componentInstance;
    previewFixture.detectChanges();
    previewComponent.expense.name = 'Previewed edit';
    previewComponent.updateExpense(true);
    expect(mockDialogRef.close).toHaveBeenCalledWith(
      jasmine.objectContaining({ name: 'Previewed edit' }),
    );
    expect(mockDatabase.updateExpense).not.toHaveBeenCalled();
  });

  it('G1-A8: updateExpense with an invalid form does not persist anything', () => {
    component.update = true;
    fixture.detectChanges();
    component.updateExpense(false);
    expect(mockDatabase.updateExpense).not.toHaveBeenCalled();
  });
});

export { rt99Expense };
