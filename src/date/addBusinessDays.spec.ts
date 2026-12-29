import { expect, test } from 'vitest';
import { fromDays, toDays } from '../../test/helpers/civil-age';
import type { BusinessDayOptions, CalendarDate } from '../types';
import { addBusinessDays } from './addBusinessDays';
import { isBusinessDay } from './isBusinessDay';

const ymd = (year: number, month: number, day: number): CalendarDate => ({ year, month, day });
const newYear = ({ month, day }: CalendarDate) =>
  (month === 12 && day >= 29) || (month === 1 && day <= 3);

test('addBusinessDays は次の日から営業日を数える', () => {
  expect(addBusinessDays(ymd(2026, 5, 1), 3)).toStrictEqual(ymd(2026, 5, 11));
  expect(addBusinessDays(ymd(2026, 5, 7), -1)).toStrictEqual(ymd(2026, 5, 1));
  // 休みの日から
  expect(addBusinessDays(ymd(2026, 5, 2), 1)).toStrictEqual(ymd(2026, 5, 7));
  expect(addBusinessDays(ymd(2026, 5, 6), -1)).toStrictEqual(ymd(2026, 5, 1));
  expect(addBusinessDays(ymd(2026, 12, 28), 1, { isClosed: newYear })).toStrictEqual(
    ymd(2027, 1, 4),
  );
});

test('addBusinessDays は 0 日のとき、休みの日でも同じ日を新しいオブジェクトで返す', () => {
  const date = ymd(2026, 5, 3);
  for (const days of [0, -0]) {
    const got = addBusinessDays(date, days);
    expect(got).toStrictEqual(date);
    expect(got).not.toBe(date);
  }
});

test('addBusinessDays は、すべての日を並べて数えた結果と一致する', () => {
  const optionsList: BusinessDayOptions[] = [
    {},
    { closedWeekdays: [0] },
    { closedWeekdays: [], isClosed: newYear },
    { closedWeekdays: [2, 3], isClosed: newYear },
  ];
  const wrong: string[] = [];
  for (const options of optionsList) {
    const open: number[] = [];
    for (let d = toDays(2017, 1, 1); d <= toDays(2023, 12, 31); d++) {
      if (isBusinessDay(fromDays(d), options)) open.push(d);
    }
    for (let d = toDays(2019, 1, 1); d <= toDays(2021, 12, 31); d += 3) {
      const after = open.findIndex((x) => x > d);
      const before = open[after - 1] === d ? after - 2 : after - 1;
      for (const n of [1, 2, 5, 20, 250]) {
        for (const [days, want] of [
          [n, open[after + n - 1]],
          [-n, open[before - n + 1]],
        ]) {
          const got = addBusinessDays(fromDays(d), days, options);
          if (toDays(got.year, got.month, got.day) !== want) wrong.push(`${d} ${days}`);
        }
      }
    }
  }
  expect(wrong).toEqual([]);
});

test('addBusinessDays は isClosed が日付を書き換えても影響を受けない', () => {
  const isClosed = (date: CalendarDate) => {
    date.year = 1;
    return false;
  };
  expect(addBusinessDays(ymd(2026, 5, 1), 3, { isClosed })).toStrictEqual(ymd(2026, 5, 11));
});

test('addBusinessDays は 1955〜2050 年の外に出るとき RangeError を投げる', () => {
  const message = 'japan-toolkit: the result is outside the supported years (1955 to 2050).';
  const last = ymd(2050, 12, 30); // 金曜。翌日は土曜
  expect(() => addBusinessDays(last, 1)).toThrow(new RangeError(message));
  expect(() => addBusinessDays(ymd(1955, 1, 1), -1)).toThrow(new RangeError(message));
  // いつも休みでも止まる
  expect(() => addBusinessDays(ymd(2026, 1, 1), 1, { isClosed: () => true })).toThrow(
    new RangeError(message),
  );
  expect(() => addBusinessDays(ymd(2026, 1, 1), Number.MAX_SAFE_INTEGER)).toThrow(
    new RangeError(message),
  );
  expect(addBusinessDays(last, 0)).toStrictEqual(last);
});

test('addBusinessDays は引数の型と範囲を調べる', () => {
  const date = ymd(2026, 5, 1);
  expect(() => addBusinessDays(null as never, 1)).toThrow(TypeError);
  expect(() => addBusinessDays(date, '1' as never)).toThrow(TypeError);
  expect(() => addBusinessDays(date, undefined as never)).toThrow(TypeError);
  for (const days of [1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
    expect(() => addBusinessDays(date, days)).toThrow(
      new RangeError(`japan-toolkit: days must be an integer but got ${days}.`),
    );
  }
  // 数える日がなくてもオプションを調べる
  expect(() => addBusinessDays(date, 0, { closedWeekdays: [7] })).toThrow(RangeError);
});
