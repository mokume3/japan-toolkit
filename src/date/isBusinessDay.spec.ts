import { expect, test, vi } from 'vitest';
import type { CalendarDate } from '../types';
import { isBusinessDay } from './isBusinessDay';

const ymd = (year: number, month: number, day: number): CalendarDate => ({ year, month, day });

test('isBusinessDay は土日と祝日を休みにする', () => {
  expect(isBusinessDay(ymd(2026, 5, 1))).toBe(true); // 金
  expect(isBusinessDay(ymd(2026, 5, 2))).toBe(false); // 土
  expect(isBusinessDay(ymd(2026, 5, 10))).toBe(false); // 日
  expect(isBusinessDay(ymd(2026, 5, 5))).toBe(false); // こどもの日
  expect(isBusinessDay(ymd(2026, 5, 6))).toBe(false); // 振替休日
  expect(isBusinessDay(ymd(2026, 5, 7))).toBe(true);
  expect(isBusinessDay(ymd(1955, 1, 1))).toBe(false);
  expect(isBusinessDay(ymd(1969, 12, 31))).toBe(true); // 1970 年より前の曜日（水）
});

test('isBusinessDay は closedWeekdays の曜日を休みにする', () => {
  expect(isBusinessDay(ymd(2026, 5, 2), { closedWeekdays: [0] })).toBe(true);
  expect(isBusinessDay(ymd(2026, 5, 10), { closedWeekdays: [] })).toBe(true);
  expect(isBusinessDay(ymd(2026, 5, 13), { closedWeekdays: [3] })).toBe(false); // 水
  // 曜日の休みをなくしても、祝日は休み
  expect(isBusinessDay(ymd(2026, 5, 3), { closedWeekdays: [] })).toBe(false);
});

test('isBusinessDay は isClosed が true を返す日を休みに足す', () => {
  const isClosed = ({ month, day }: CalendarDate) => month === 8 && day === 13;
  expect(isBusinessDay(ymd(2026, 8, 13), { isClosed })).toBe(false);
  expect(isBusinessDay(ymd(2026, 8, 14), { isClosed })).toBe(true);
  // false を返しても、祝日と土日は営業日に戻らない
  expect(isBusinessDay(ymd(2026, 5, 5), { isClosed: () => false })).toBe(false);
  expect(isBusinessDay(ymd(2026, 5, 2), { isClosed: () => false })).toBe(false);
});

test('isBusinessDay は祝日でも曜日の休みでもない日だけを isClosed に渡す', () => {
  const isClosed = vi.fn<(date: CalendarDate) => boolean>(() => false);
  isBusinessDay(ymd(2026, 5, 2), { isClosed });
  isBusinessDay(ymd(2026, 5, 5), { isClosed });
  expect(isClosed).not.toHaveBeenCalled();
  isBusinessDay(ymd(2026, 5, 7), { isClosed });
  expect(isClosed.mock.calls).toEqual([[ymd(2026, 5, 7)]]);
});

test('isBusinessDay は省いたオプションを既定にする', () => {
  for (const options of [
    undefined,
    {},
    { closedWeekdays: undefined, isClosed: undefined },
    { closedWeekdays: null, isClosed: null },
  ]) {
    expect(isBusinessDay(ymd(2026, 5, 1), options as never)).toBe(true);
    expect(isBusinessDay(ymd(2026, 5, 2), options as never)).toBe(false);
  }
});

test('isBusinessDay は引数とオプションの型と範囲を調べる', () => {
  const date = ymd(2026, 5, 7);
  expect(() => isBusinessDay(null as never)).toThrow(TypeError);
  expect(() => isBusinessDay(ymd(2051, 1, 1))).toThrow(RangeError);
  for (const closedWeekdays of [0, '06', new Set([0, 6]), ['0'], [undefined]]) {
    expect(() => isBusinessDay(date, { closedWeekdays } as never)).toThrow(TypeError);
  }
  for (const closedWeekdays of [[7], [-1], [0.5], [Number.NaN]]) {
    expect(() => isBusinessDay(date, { closedWeekdays })).toThrow(RangeError);
  }
  expect(() => isBusinessDay(date, { isClosed: [date] } as never)).toThrow(TypeError);
  // async の関数や、値を返し忘れた関数
  for (const value of [Promise.resolve(false), undefined, 1]) {
    expect(() => isBusinessDay(date, { isClosed: () => value } as never)).toThrow(
      'japan-toolkit: isClosed must return a boolean',
    );
  }
});

test('isBusinessDay は isClosed が投げた例外をそのまま伝える', () => {
  const error = new Error('失敗');
  const isClosed = () => {
    throw error;
  };
  expect(() => isBusinessDay(ymd(2026, 5, 7), { isClosed })).toThrow(error);
});
