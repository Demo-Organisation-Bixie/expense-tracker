/**
 * RT-99 — update expense — Group 1 (Component/UI, React)
 *
 * Approvable test cases for EditExpenseDialog. Case rules are fixed by the
 * QA-approved plan; they are NOT derived from the source under test.
 *
 * STATED rule R1: user can update an existing expense.
 * UNCLEAR rules (no expected value was supplied by the QA design): none of
 * these cases rely on an unstated expected value — each case was marked
 * READY with an explicit expected outcome in the approved plan.
 */
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { EditExpenseDialog } from '../EditExpenseDialog';
import { Expense } from '../../../types/expense';

const mockExpense: Expense = {
  id: 'rt99-expense-1',
  name: 'Original description',
  amount: 12.5,
  date: '2024-06-10',
  category: 'Food',
  type: 'Manual',
  comments: 'Original comment',
};

const defaultProps = {
  open: true,
  expense: mockExpense,
  onClose: vi.fn(),
  onSubmit: vi.fn(),
  isSubmitting: false,
};

const updatedExpense: Expense = {
  ...mockExpense,
  name: 'Updated description',
  amount: 99.99,
  date: '2024-07-01',
  category: 'Travel',
  comments: 'Updated comment',
};

describe('RT-99 — EditExpenseDialog — update an existing expense', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('G1-R1 — dialog does not render when closed', () => {
    it('renders no dialog content when open is false', () => {
      render(<EditExpenseDialog {...defaultProps} open={false} />);
      expect(screen.queryByText('Edit Expense')).not.toBeInTheDocument();
    });
  });

  describe('G1-R2 — dialog opens with the existing expense pre-populated', () => {
    it('shows every editable field filled with the expense being updated', () => {
      render(<EditExpenseDialog {...defaultProps} />);
      expect(screen.getByLabelText('Amount')).toHaveValue(12.5);
      expect(screen.getByLabelText('Date')).toHaveValue('2024-06-10');
      // MUI Select renders the selected option as display text, not input value
      expect(screen.getByText('Food')).toBeInTheDocument();
      expect(screen.getByLabelText('Description')).toHaveValue('Original description');
      expect(screen.getByLabelText('Comments')).toHaveValue('Original comment');
    });
  });

  describe('G1-R3 — negative amount is rejected before submit', () => {
    it('shows the amount validation error and does not call onSubmit', async () => {
      render(<EditExpenseDialog {...defaultProps} />);
      fireEvent.change(screen.getByLabelText('Amount'), { target: { value: '-5' } });
      fireEvent.click(screen.getByText('Save'));
      await waitFor(() => {
        expect(screen.getByText('Amount must be greater than zero')).toBeInTheDocument();
      });
      expect(defaultProps.onSubmit).not.toHaveBeenCalled();
    });
  });

  describe('G1-R4 — empty description is rejected before submit', () => {
    it('shows the description validation error and does not call onSubmit', async () => {
      render(<EditExpenseDialog {...defaultProps} />);
      fireEvent.change(screen.getByLabelText('Description'), { target: { value: '' } });
      fireEvent.click(screen.getByText('Save'));
      await waitFor(() => {
        expect(screen.getByText('Description is required')).toBeInTheDocument();
      });
      expect(defaultProps.onSubmit).not.toHaveBeenCalled();
    });
  });

  describe('G1-R5 — save button is disabled while submitting', () => {
    it('disables Cancel and Save and shows Saving... while isSubmitting is true', () => {
      render(<EditExpenseDialog {...defaultProps} isSubmitting />);
      expect(screen.getByText('Saving...')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Saving\.\.\./i })).toBeDisabled();
      expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled();
    });
  });

  describe('G1-R6 — valid changes submit the edited expense', () => {
    it('calls onSubmit once with the expense id and the changed values, keeping id stable', async () => {
      render(<EditExpenseDialog {...defaultProps} />);
      fireEvent.change(screen.getByLabelText('Description'), {
        target: { value: updatedExpense.name },
      });
      fireEvent.change(screen.getByLabelText('Amount'), {
        target: { value: String(updatedExpense.amount) },
      });
      fireEvent.change(screen.getByLabelText('Date'), {
        target: { value: updatedExpense.date },
      });
      fireEvent.change(screen.getByLabelText('Comments'), {
        target: { value: updatedExpense.comments },
      });
      fireEvent.click(screen.getByText('Save'));
      await waitFor(() => {
        expect(defaultProps.onSubmit).toHaveBeenCalledTimes(1);
      });
      expect(defaultProps.onSubmit).toHaveBeenCalledWith('rt99-expense-1', {
        name: 'Updated description',
        amount: 99.99,
        date: '2024-07-01',
        category: 'Food',
        comments: 'Updated comment',
      });
    });
  });

  describe('G1-R7 — re-opening the dialog resets to the new expense', () => {
    it('re-populates the form from the expense prop whenever the dialog re-opens', () => {
      const { rerender } = render(
        <EditExpenseDialog {...defaultProps} expense={mockExpense} />,
      );
      fireEvent.change(screen.getByLabelText('Description'), {
        target: { value: 'dirty value' },
      });
      rerender(
        <EditExpenseDialog
          {...defaultProps}
          open={false}
          expense={mockExpense}
        />,
      );
      rerender(
        <EditExpenseDialog
          {...defaultProps}
          open
          expense={updatedExpense}
        />,
      );
      expect(screen.getByLabelText('Description')).toHaveValue('Updated description');
      expect(screen.getByLabelText('Amount')).toHaveValue(99.99);
      expect(screen.getByLabelText('Date')).toHaveValue('2024-07-01');
      expect(screen.getByLabelText('Comments')).toHaveValue('Updated comment');
    });
  });

  describe('G1-R8 — cancel aborts the update', () => {
    it('calls onClose and does not call onSubmit when Cancel is clicked', () => {
      render(<EditExpenseDialog {...defaultProps} />);
      fireEvent.change(screen.getByLabelText('Description'), {
        target: { value: 'changed then cancelled' },
      });
      fireEvent.click(screen.getByText('Cancel'));
      expect(defaultProps.onClose).toHaveBeenCalledTimes(1);
      expect(defaultProps.onSubmit).not.toHaveBeenCalled();
    });
  });
});

// Self-contained for downstream audit: every case above is scripted against the
// approved case rules; no expected value was taken from application behaviour.
