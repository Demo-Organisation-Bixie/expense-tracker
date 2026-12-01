import { ComponentFixture, TestBed } from '@angular/core/testing';

import { testProviders } from '@testing/test-providers';
import { NumberCardsComponent } from './number-cards.component';

describe('NumberCardsComponent', () => {
  let component: NumberCardsComponent;
  let fixture: ComponentFixture<NumberCardsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NumberCardsComponent],
      providers: [...testProviders],
    }).compileComponents();

    fixture = TestBed.createComponent(NumberCardsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
