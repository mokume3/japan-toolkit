import type { CalendarDate, CalendarMonth } from '../types';

/** グレゴリオ暦での月の日数 */
export function daysInMonth(year: number, month: number): number {
  if (month === 2) {
    return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0 ? 29 : 28;
  }
  return month === 4 || month === 6 || month === 9 || month === 11 ? 30 : 31;
}

export function assertObject(value: unknown, name: string): asserts value is object {
  if (typeof value !== 'object' || value === null) {
    throw new TypeError(
      `japan-toolkit: ${name} must be an object but got ${value === null ? 'null' : typeof value}.`,
    );
  }
}

export function assertNumber(value: unknown, name: string): asserts value is number {
  if (typeof value !== 'number') {
    throw new TypeError(
      `japan-toolkit: ${name} must be a number but got ${value === null ? 'null' : typeof value}.`,
    );
  }
}

/** `min` 以上 `max` 以下の整数でなければ `RangeError`。型は先に `assertNumber` で調べておく */
export function assertInteger(value: number, name: string, min: number, max: number): void {
  if (!Number.isInteger(value) || value < min || value > max) {
    throw new RangeError(
      `japan-toolkit: ${name} must be an integer from ${min} to ${max} but got ${value}.`,
    );
  }
}

/**
 * 年月（日は書いてあれば）を 1 度だけ読み取り、検査して返す。範囲より先に、すべての型を調べる。
 *
 * @param date - 調べる値
 * @param prefix - メッセージで `year` などの前に付ける文字列（日付を 2 つ受け取る関数で、どちらかを示す）
 * @param minYear - 年の下限
 * @param maxYear - 年の上限
 */
export function readCalendarMonth(
  date: CalendarMonth,
  prefix = '',
  minYear = 1,
  maxYear = 9999,
): { year: number; month: number; day: number | undefined } {
  const { year, month, day } = date;
  assertNumber(year, `${prefix}year`);
  assertNumber(month, `${prefix}month`);
  if (day !== undefined) assertNumber(day, `${prefix}day`);
  assertInteger(year, `${prefix}year`, minYear, maxYear);
  assertInteger(month, `${prefix}month`, 1, 12);
  if (day !== undefined) assertInteger(day, `${prefix}day`, 1, daysInMonth(year, month));
  return { year, month, day };
}

/** 年月日を 1 度だけ読み取り、検査して返す。範囲より先に、すべての型を `year`・`month`・`day` の順で調べる */
export function readCalendarDate(
  date: CalendarDate,
  name: string,
  prefix = `${name}.`,
  minYear = 1,
  maxYear = 9999,
): CalendarDate {
  assertObject(date, name);
  const { year, month, day } = date;
  assertNumber(year, `${prefix}year`);
  assertNumber(month, `${prefix}month`);
  assertNumber(day, `${prefix}day`);
  assertInteger(year, `${prefix}year`, minYear, maxYear);
  assertInteger(month, `${prefix}month`, 1, 12);
  assertInteger(day, `${prefix}day`, 1, daysInMonth(year, month));
  return { year, month, day };
}

const DAY_MS = 86_400_000;

/** 1970-01-01 からの日数にする。UTC で計算するので時差の影響を受けない。`year` は 100 以上 */
export function toDays(year: number, month: number, day: number): number {
  return Date.UTC(year, month - 1, day) / DAY_MS;
}

/** 1970-01-01 からの日数を年月日にする */
export function fromDays(days: number): CalendarDate {
  const date = new Date(days * DAY_MS);
  return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate() };
}

/** 年度の始まりの月を読む。省いたときは 4 月 */
export function readStartMonth(startMonth: number | null | undefined): number {
  const month = startMonth ?? 4;
  assertNumber(month, 'startMonth');
  assertInteger(month, 'startMonth', 1, 12);
  return month;
}

/** 生まれた日と基準の日を読み取り検査する。基準の日が前にあるのは、引数の順の取り違えとみなす */
export function readBirthAndOn(
  birth: CalendarDate,
  on: CalendarDate,
): [CalendarDate, CalendarDate] {
  const b = readCalendarDate(birth, 'birth');
  const o = readCalendarDate(on, 'on');
  if ((o.year - b.year) * 10000 + monthDay(o) - monthDay(b) < 0) {
    throw new RangeError('japan-toolkit: on must not be before birth.');
  }
  return [b, o];
}

/** 月日を、大小で比べられる 1 つの数にする（4 月 1 日は 401） */
export function monthDay(date: CalendarDate): number {
  return date.month * 100 + date.day;
}
