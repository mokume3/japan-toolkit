import { expect, test } from 'vitest';
import { fromDays, toDays } from '../../test/helpers/civil-age';
import type { CalendarDate } from '../types';
import { countBusinessDays } from './countBusinessDays';
import { isBusinessDay } from './isBusinessDay';

const ymd = (year: number, month: number, day: number): CalendarDate => ({ year, month, day });

test('countBusinessDays は両端の日を含めて数える', () => {
  expect(countBusinessDays(ymd(2026, 5, 1), ymd(2026, 5, 31))).toBe(18);
  expect(countBusinessDays(ymd(2026, 5, 1), ymd(2026, 5, 31), { closedWeekdays: [0] })).toBe(23);
  expect(countBusinessDays(ymd(2026, 5, 1), ymd(2026, 5, 1))).toBe(1);
  expect(countBusinessDays(ymd(2026, 5, 1), ymd(2026, 5, 7))).toBe(2);
  expect(countBusinessDays(ymd(2026, 5, 2), ymd(2026, 5, 6))).toBe(0);
});

test('countBusinessDays は isClosed の休みを除く', () => {
  const isClosed = ({ month, day }: CalendarDate) => month === 8 && day >= 12 && day <= 14;
  expect(countBusinessDays(ymd(2026, 8, 1), ymd(2026, 8, 31), { isClosed })).toBe(17);
});

test('countBusinessDays は、すべての日を調べて数えた結果と一致する', () => {
  let want = 0;
  for (let d = toDays(1955, 1, 1); d <= toDays(2050, 12, 31); d++) {
    if (isBusinessDay(fromDays(d))) want++;
  }
  expect(countBusinessDays(ymd(1955, 1, 1), ymd(2050, 12, 31))).toBe(want);
});

test('countBusinessDays は end が start より前のとき RangeError を投げる', () => {
  expect(() => countBusinessDays(ymd(2026, 5, 2), ymd(2026, 5, 1))).toThrow(
    new RangeError('japan-toolkit: end must not be before start.'),
  );
});

test('countBusinessDays は引数の型と範囲を調べる', () => {
  const date = ymd(2026, 5, 1);
  expect(() => countBusinessDays(null as never, date)).toThrow('start must be an object');
  expect(() => countBusinessDays(date, undefined as never)).toThrow('end must be an object');
  expect(() => countBusinessDays(date, ymd(2051, 1, 1))).toThrow(
    new RangeError('japan-toolkit: end.year must be an integer from 1955 to 2050 but got 2051.'),
  );
  expect(() => countBusinessDays(date, date, { isClosed: 1 } as never)).toThrow(TypeError);
});
