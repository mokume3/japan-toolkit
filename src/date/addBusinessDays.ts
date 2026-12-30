import { createIsOpen } from '../_internal/business-day';
import { assertNumber, fromDays, toDays } from '../_internal/calendar';
import { MAX_YEAR, MIN_YEAR, readHolidayDate } from '../_internal/holiday';
import type { BusinessDayOptions, CalendarDate } from '../types';

/**
 * ある日から数えて何営業日か後（前）の日を求める。
 *
 * `date` の次の日から数え、`days` 番目の営業日を返す。負の数なら前の日へ数える。
 * 0 のときは、休みの日でも `date` と同じ日を返す。
 * 土曜・日曜と祝日（振替休日と国民の休日を含む）を休みとする。会社の休みは `isClosed` で足せる。
 *
 * @param date - 数え始める日（この日は数えない）。`year` は 1955 以上 2050 以下
 * @param days - 営業日の数。負の数なら前の日へ数える
 * @param options - オプション
 * @param options.closedWeekdays - 毎週の休みの曜日（0 が日曜、6 が土曜）。既定は `[0, 6]`
 * @param options.isClosed - ほかの休みの日に `true` を返す関数。祝日と曜日の休みは、`false` を返しても営業日にならない
 * @returns 西暦の年月日
 * @throws {TypeError} `date` がオブジェクトでないとき、`year`・`month`・`day`・`days` が数値でないとき、`options.closedWeekdays` が数値の配列でないとき、`options.isClosed` が関数でないときと真偽値以外を返したとき（オプションの `undefined` と `null` は省いたものとして既定になる）
 * @throws {RangeError} 年月日か `options.closedWeekdays` の曜日が範囲の外のとき、整数でないとき、ない日付のとき、`days` が整数でないとき、結果が 1955〜2050 年の外に出るとき
 *
 * @example
 * addBusinessDays({ year: 2026, month: 5, day: 1 }, 3); // { year: 2026, month: 5, day: 11 }
 * addBusinessDays({ year: 2026, month: 5, day: 7 }, -1); // { year: 2026, month: 5, day: 1 }
 */
export function addBusinessDays(
  date: CalendarDate,
  days: number,
  options?: BusinessDayOptions,
): CalendarDate {
  let at = readHolidayDate(date, 'date');
  assertNumber(days, 'days');
  if (!Number.isInteger(days)) {
    throw new RangeError(`japan-toolkit: days must be an integer but got ${days}.`);
  }
  const isOpen = createIsOpen(options);

  const step = days < 0 ? -1 : 1;
  const first = toDays(MIN_YEAR, 1, 1);
  const last = toDays(MAX_YEAR, 12, 31);
  for (let left = Math.abs(days); left > 0;) {
    at += step;
    // いつも休みになるオプションでも、ここで止まる
    if (at < first || at > last) {
      throw new RangeError(
        `japan-toolkit: the result is outside the supported years (${MIN_YEAR} to ${MAX_YEAR}).`,
      );
    }
    if (isOpen(at)) left--;
  }
  return fromDays(at);
}
