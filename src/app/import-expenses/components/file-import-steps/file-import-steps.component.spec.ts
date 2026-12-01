import { ComponentFixture, TestBed } from '@angular/core/testing';

import { testProviders } from '@testing/test-providers';
import { FileImportStepsComponent } from './file-import-steps.component';

describe('FileImportStepsComponent', () => {
  let component: FileImportStepsComponent;
  let fixture: ComponentFixture<FileImportStepsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FileImportStepsComponent],
      providers: [...testProviders],
    }).compileComponents();

    fixture = TestBed.createComponent(FileImportStepsComponent);
    component = fixture.componentInstance;
    component.file = new File(['name,amount,date\nTest,10,2024-01-01'], 'expenses.csv', {
      type: 'text/csv',
    });
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
