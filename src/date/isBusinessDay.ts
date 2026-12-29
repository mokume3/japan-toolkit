import { createIsOpen } from '../_internal/business-day';
import { readHolidayDate } from '../_internal/holiday';
import type { BusinessDayOptions, CalendarDate } from '../types';

/**
 * 営業日かどうかを判定する。
 *
 * 土曜・日曜と祝日（振替休日と国民の休日を含む）を休みとする。会社の休みは `isClosed` で足せる。
 *
 * @param date - 西暦の年月日。`year` は 1955 以上 2050 以下
 * @param options - オプション
 * @param options.closedWeekdays - 毎週の休みの曜日（0 が日曜、6 が土曜）。既定は `[0, 6]`
 * @param options.isClosed - ほかの休みの日に `true` を返す関数。祝日と曜日の休みは、`false` を返しても営業日にならない
 * @returns 営業日なら `true`
 * @throws {TypeError} `date` がオブジェクトでないとき、`year`・`month`・`day` が数値でないとき、`options.closedWeekdays` が数値の配列でないとき、`options.isClosed` が関数でないときと真偽値以外を返したとき（オプションの `undefined` と `null` は省いたものとして既定になる）
 * @throws {RangeError} 年月日か `options.closedWeekdays` の曜日が範囲の外のとき、整数でないとき、ない日付のとき
 *
 * @example
 * isBusinessDay({ year: 2026, month: 5, day: 1 }); // true
 * isBusinessDay({ year: 2026, month: 5, day: 6 }); // false
 * isBusinessDay({ year: 2026, month: 5, day: 2 }, { closedWeekdays: [0] }); // true
 * isBusinessDay({ year: 2026, month: 12, day: 30 }, { isClosed: (d) => d.month === 12 && d.day >= 29 }); // false
 */
export function isBusinessDay(date: CalendarDate, options?: BusinessDayOptions): boolean {
  const days = readHolidayDate(date, 'date');
  return createIsOpen(options)(days);
}
