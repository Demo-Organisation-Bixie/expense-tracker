/**
 * RT-99 — update expense — Group 2 (Unit, data layer)
 *
 * ExpenseRepository.update: validates input, persists to the user's expense
 * node, returns the updated DTO with the same expenseId.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ExpenseRepository } from '../repositories/expense.repository';

const mockUpdate = vi.fn();
const mockRef = vi.fn();

vi.mock('firebase/database', () => ({
  ref: (...args: unknown[]) => mockRef(...args),
  update: (...args: unknown[]) => mockUpdate(...args),
}));

vi.mock('../../config/firebase', () => ({
  database: 'mock-database',
}));

describe('RT-99 — ExpenseRepository.update', () => {
  let repository: ExpenseRepository;

  beforeEach(() => {
    vi.clearAllMocks();
    repository = new ExpenseRepository();
    mockRef.mockReturnValue('mock-ref');
  });

  it('G2-R5: validates and persists the updated expense, returning the DTO with the same id', async () => {
    mockUpdate.mockResolvedValue(undefined);

    const result = await repository.update('rt99-user', 'rt99-exp-1', {
      name: 'Updated description',
      date: '2024-07-01',
      category: 'Travel',
      type: 'Manual',
      amount: 99.99,
      comments: 'Updated comment',
    });

    expect(mockRef).toHaveBeenCalledWith('mock-database', 'users/rt99-user/expenses/rt99-exp-1');
    expect(mockUpdate).toHaveBeenCalledWith('mock-ref', {
      name: 'Updated description',
      date: '2024-07-01',
      category: 'Travel',
      type: 'Manual',
      amount: 99.99,
      comments: 'Updated comment',
    });
    expect(result).toEqual({
      id: 'rt99-exp-1',
      name: 'Updated description',
      date: '2024-07-01',
      category: 'Travel',
      type: 'Manual',
      amount: 99.99,
      comments: 'Updated comment',
    });
  });

});
