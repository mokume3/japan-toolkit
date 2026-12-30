import { expect, test } from 'vitest';
import { fiscalYear } from './fiscalYear';

test.each([
  [2026, 3, 31, 2025],
  [2026, 4, 1, 2026],
  [2026, 12, 31, 2026],
  [2027, 1, 1, 2026],
  [1, 1, 1, 0],
  [9999, 12, 31, 9999],
])('fiscalYear は %i-%i-%i を %i 年度にする', (year, month, day, expected) => {
  expect(fiscalYear({ year, month, day })).toBe(expected);
});

test('fiscalYear は始まりの月から 12 か月を同じ年度にする', () => {
  for (let startMonth = 1; startMonth <= 12; startMonth++) {
    for (let i = 0; i < 12; i++) {
      const m = startMonth - 1 + i;
      const date = { year: 2025 + Math.floor(m / 12), month: (m % 12) + 1 };
      expect(
        fiscalYear(date, { startMonth }),
        `${startMonth} 月始まりの ${date.year} 年 ${date.month} 月`,
      ).toBe(2025);
    }
  }
});

test('fiscalYear は startMonth を省くと 4 月始まりにする', () => {
  const date = { year: 2026, month: 3, day: undefined };
  expect(fiscalYear(date, {})).toBe(2025);
  expect(fiscalYear(date, { startMonth: undefined })).toBe(2025);
  expect(fiscalYear(date, { startMonth: null } as never)).toBe(2025);
});

test.each([
  [null],
  [undefined],
  ['2026-03-31'],
  [{}],
  [{ year: 2026 }],
  [{ year: '2026', month: 3 }],
  [{ year: 2026, month: 3, day: '1' }],
  [{ year: 2026, month: 3, day: null }],
  [new Date(0)],
])('fiscalYear は型の違う %j のとき TypeError を投げる', (date) => {
  expect(() => fiscalYear(date as never)).toThrow(TypeError);
});

test.each([
  [{ year: 0, month: 1 }],
  [{ year: 10000, month: 1 }],
  [{ year: 2026.5, month: 1 }],
  [{ year: Number.NaN, month: 1 }],
  [{ year: 2026, month: 0 }],
  [{ year: 2026, month: 13 }],
  [{ year: 2026, month: 2, day: 29 }],
  [{ year: 1900, month: 2, day: 29 }],
  [{ year: 2026, month: 1, day: 0 }],
  [{ year: 2026, month: 1, day: 1.5 }],
])('fiscalYear は範囲の外の %j のとき RangeError を投げる', (date) => {
  expect(() => fiscalYear(date)).toThrow(RangeError);
});

test('fiscalYear は startMonth の型と範囲を調べる', () => {
  const date = { year: 2026, month: 3 };
  expect(() => fiscalYear(date, { startMonth: '4' } as never)).toThrow(TypeError);
  for (const startMonth of [0, 13, 1.5, Number.NaN]) {
    expect(() => fiscalYear(date, { startMonth })).toThrow(
      'japan-toolkit: startMonth must be an integer from 1 to 12',
    );
  }
});
