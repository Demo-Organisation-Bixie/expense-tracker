/**
 * RT-99 — update expense — Group 2 (Unit, data layer)
 *
 * updateExpense API wrapper: writes the edited fields to the user's expense
 * node in Firebase Realtime Database, via a mocked firebase/database module.
 * Synthetic data only; no live database is touched.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { updateExpense } from '../expenses';

const mockUpdate = vi.fn();
const mockRef = vi.fn();

vi.mock('firebase/database', () => ({
  ref: (...args: unknown[]) => mockRef(...args),
  update: (...args: unknown[]) => mockUpdate(...args),
}));

vi.mock('../../config/firebase', () => ({
  database: 'mock-database',
}));

describe('RT-99 — api/expenses.updateExpense', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockRef.mockReturnValue('mock-expense-ref');
  });

  it('G2-R1: writes the updated expense to the user’s expense node', async () => {
    mockUpdate.mockResolvedValue(undefined);

    await updateExpense('rt99-user', 'rt99-exp-1', {
      name: 'Updated description',
      date: '2024-07-01',
      category: 'Travel',
      type: 'Manual',
      amount: 99.99,
      comments: 'Updated comment',
    });

    expect(mockRef).toHaveBeenCalledWith('mock-database', 'users/rt99-user/expenses/rt99-exp-1');
    expect(mockUpdate).toHaveBeenCalledWith('mock-expense-ref', {
      name: 'Updated description',
      date: '2024-07-01',
      category: 'Travel',
      type: 'Manual',
      amount: 99.99,
      comments: 'Updated comment',
    });
  });

  it('G2-R2: writes only the provided fields to the expense node', async () => {
    mockUpdate.mockResolvedValue(undefined);

    await updateExpense('rt99-user', 'rt99-exp-2', {
      name: 'Only name changed',
      date: '2024-06-10',
      category: 'Food',
      type: 'Manual',
      amount: 12.5,
    });

    expect(mockUpdate).toHaveBeenCalledWith(
      'mock-expense-ref',
      expect.not.objectContaining({ comments: expect.anything() }),
    );
  });

  it('G2-R3: resolves with no value after a successful write', async () => {
    mockUpdate.mockResolvedValue(undefined);
    const result = await updateExpense('rt99-user', 'rt99-exp-1', {
      name: 'x',
      date: '2024-07-01',
      category: 'Food',
      type: 'Manual',
      amount: 1,
    });
    expect(result).toBeUndefined();
  });

  it('G2-R4: rejects when the underlying update fails', async () => {
    mockUpdate.mockRejectedValue(new Error('rt99 simulated write failure'));
    await expect(
      updateExpense('rt99-user', 'rt99-exp-1', {
        name: 'x',
        date: '2024-07-01',
        category: 'Food',
        type: 'Manual',
        amount: 1,
      }),
    ).rejects.toThrow('rt99 simulated write failure');
  });
});
