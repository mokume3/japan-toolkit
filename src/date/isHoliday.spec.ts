import { expect, test } from 'vitest';
import { isHoliday } from './isHoliday';

test('isHoliday は祝日と休日で true、ほかの日で false を返す', () => {
  expect(isHoliday({ year: 2026, month: 1, day: 1 })).toBe(true);
  expect(isHoliday({ year: 2026, month: 9, day: 22 })).toBe(true);
  expect(isHoliday({ year: 2026, month: 1, day: 2 })).toBe(false);
  // 土曜・日曜だけでは祝日にならない
  expect(isHoliday({ year: 2026, month: 1, day: 3 })).toBe(false);
  expect(isHoliday({ year: 2026, month: 1, day: 4 })).toBe(false);
});

test('isHoliday は引数の型と範囲を調べる', () => {
  expect(() => isHoliday(undefined as never)).toThrow(TypeError);
  expect(() => isHoliday({ year: 2051, month: 1, day: 1 })).toThrow(RangeError);
});
