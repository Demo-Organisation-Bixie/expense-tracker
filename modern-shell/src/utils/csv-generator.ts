import type { Expense } from '@/types/expense';

const CSV_HEADERS = ['Name', 'Amount', 'Date', 'Category', 'Type', 'Comments'] as const;

function escapeCsvField(value: string): string {
  if (value.includes(',') || value.includes('"') || value.includes('\n') || value.includes('\r')) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function formatDate(date: Date | string | null | undefined): string {
  if (!date) return '';

  if (typeof date === 'string') {
    const parsed = new Date(date);
    if (!isNaN(parsed.getTime())) {
      // ISO calendar dates (e.g. `2024-01-05` or `2024-07-04T15:30:00Z`) are
      // anchored to UTC, so format the UTC calendar date to keep the output
      // independent of the machine's local timezone. Non-ISO strings fall back
      // to local formatting via the Date branch below.
      const isIsoDate = /^\d{4}-\d{2}-\d{2}/.test(date.trim());
      return formatDateValue(parsed, isIsoDate ? 'UTC' : undefined);
    }
    return date;
  }

  return formatDateValue(date);
}

function formatDateValue(date: Date, timeZone?: string): string {
  const opts: Intl.DateTimeFormatOptions = { year: 'numeric', month: '2-digit', day: '2-digit' };
  if (timeZone) {
    opts.timeZone = timeZone;
  }
  const parts = new Intl.DateTimeFormat('en-US', opts).formatToParts(date);
  const get = (type: string): string => parts.find((p) => p.type === type)?.value ?? '';
  return `${get('month')}-${get('day')}-${get('year')}`;
}

function formatAmount(amount: number | string | null | undefined): string {
  if (amount === null || amount === undefined) return '';
  return String(amount);
}

export function generateCsvString(data: Expense[]): string {
  if (!data || data.length === 0) return '';

  const headerRow = CSV_HEADERS.map(escapeCsvField).join(',');

  const dataRows = data.map((expense) => {
    const row = [
      escapeCsvField(expense.name ?? ''),
      escapeCsvField(formatAmount(expense.amount)),
      escapeCsvField(formatDate(expense.date)),
      escapeCsvField(expense.category ?? ''),
      escapeCsvField(expense.type ?? ''),
      escapeCsvField(expense.comments ?? ''),
    ];
    return row.join(',');
  });

  return [headerRow, ...dataRows].join('\r\n');
}
