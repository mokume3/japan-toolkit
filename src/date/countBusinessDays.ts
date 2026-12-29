import { createIsOpen } from '../_internal/business-day';
import { readHolidayDate } from '../_internal/holiday';
import type { BusinessDayOptions, CalendarDate } from '../types';

/**
 * 期間の中の営業日を数える。
 *
 * `start` と `end` の両方の日を含める。
 * 土曜・日曜と祝日（振替休日と国民の休日を含む）を休みとする。会社の休みは `isClosed` で足せる。
 *
 * @param start - 期間の最初の日。`year` は 1955 以上 2050 以下
 * @param end - 期間の最後の日。`start` 以後の日
 * @param options - オプション
 * @param options.closedWeekdays - 毎週の休みの曜日（0 が日曜、6 が土曜）。既定は `[0, 6]`
 * @param options.isClosed - ほかの休みの日に `true` を返す関数。祝日と曜日の休みは、`false` を返しても営業日にならない
 * @returns 営業日の数
 * @throws {TypeError} `start`・`end` がオブジェクトでないとき、`year`・`month`・`day` が数値でないとき、`options.closedWeekdays` が数値の配列でないとき、`options.isClosed` が関数でないときと真偽値以外を返したとき（オプションの `undefined` と `null` は省いたものとして既定になる）
 * @throws {RangeError} 年月日か `options.closedWeekdays` の曜日が範囲の外のとき、整数でないとき、ない日付のとき、`end` が `start` より前のとき
 *
 * @example
 * countBusinessDays({ year: 2026, month: 5, day: 1 }, { year: 2026, month: 5, day: 31 }); // 18
 * countBusinessDays({ year: 2026, month: 5, day: 2 }, { year: 2026, month: 5, day: 6 }); // 0
 */
export function countBusinessDays(
  start: CalendarDate,
  end: CalendarDate,
  options?: BusinessDayOptions,
): number {
  const first = readHolidayDate(start, 'start', 'start.');
  const last = readHolidayDate(end, 'end', 'end.');
  if (last < first) throw new RangeError('japan-toolkit: end must not be before start.');
  const isOpen = createIsOpen(options);
  let count = 0;
  for (let at = first; at <= last; at++) {
    if (isOpen(at)) count++;
  }
  return count;
}
