import { holidayNameAt, readHolidayDate } from '../_internal/holiday';
import type { CalendarDate } from '../types';

/**
 * 日本の祝日かどうかを判定する。
 *
 * 振替休日と国民の休日も `true` になる。土曜・日曜は、祝日でなければ `false`。
 * 春分の日と秋分の日は、前年 2 月の官報で決まるまでは推定値になる。
 *
 * @param date - 西暦の年月日。`year` は 1955 以上 2050 以下
 * @returns 祝日なら `true`
 * @throws {TypeError} `date` がオブジェクトでないとき、`year`・`month`・`day` が数値でないとき
 * @throws {RangeError} 年月日が範囲の外のとき、整数でないとき、ない日付のとき
 *
 * @example
 * isHoliday({ year: 2026, month: 9, day: 22 }); // true
 * isHoliday({ year: 2026, month: 9, day: 24 }); // false
 */
export function isHoliday(date: CalendarDate): boolean {
  return holidayNameAt(readHolidayDate(date, 'date')) !== null;
}
