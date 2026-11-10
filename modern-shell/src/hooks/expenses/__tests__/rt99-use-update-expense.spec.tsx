/**
 * RT-99 — update expense — Group 3 (Integration)
 *
 * useUpdateExpense mutation: dialog-level onSubmit payload flows through the
 * mutation to api/expenses.updateExpense with the authenticated user id and
 * the expense id, and the expenses list query is invalidated on success.
 */
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactNode } from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useUpdateExpense } from '../useUpdateExpense';
import { expenseKeys } from '../queryKeys';

const rt99UserId = 'rt99-user-1';

vi.mock('../../../contexts/AuthContext', () => ({
  useAuth: () => ({ user: { uid: rt99UserId } }),
}));

vi.mock('../../../api/expenses', () => ({
  updateExpense: vi.fn(),
}));

import { updateExpense } from '../../../api/expenses';

const rt99Payload = {
  expenseId: 'rt99-exp-1',
  expense: {
    name: 'Updated description',
    date: '2024-07-01',
    category: 'Travel',
    type: 'Manual',
    amount: 99.99,
    comments: 'Updated comment',
  },
};

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return {
    queryClient,
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    ),
  };
}

describe('RT-99 — useUpdateExpense integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('G3-R1: flows the update payload to updateExpense with the authenticated user id', async () => {
    const { queryClient, wrapper } = createWrapper();
    vi.mocked(updateExpense).mockResolvedValue(undefined);

    const { result } = renderHook(() => useUpdateExpense(), { wrapper });

    result.current.mutate(rt99Payload);

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(updateExpense).toHaveBeenCalledTimes(1);
    expect(updateExpense).toHaveBeenCalledWith(
      rt99UserId,
      'rt99-exp-1',
      rt99Payload.expense,
    );
    queryClient.clear();
  });

  it('G3-R2: invalidates the user’s expenses list query after a successful update', async () => {
    const { queryClient, wrapper } = createWrapper();
    vi.mocked(updateExpense).mockResolvedValue(undefined);
    const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries');

    const { result } = renderHook(() => useUpdateExpense(), { wrapper });

    result.current.mutate(rt99Payload);

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: expenseKeys.list(rt99UserId),
    });
    queryClient.clear();
  });

  it('G3-R3: exposes the error when the persistence layer fails, without invalidating the list', async () => {
    const { queryClient, wrapper } = createWrapper();
    vi.mocked(updateExpense).mockRejectedValue(new Error('rt99 persistence failure'));
    const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries');

    const { result } = renderHook(() => useUpdateExpense(), { wrapper });

    result.current.mutate(rt99Payload);

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toBeInstanceOf(Error);
    expect(invalidateSpy).not.toHaveBeenCalled();
    queryClient.clear();
  });
});
