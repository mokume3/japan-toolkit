import { holidayNameAt, readHolidayDate } from '../_internal/holiday';
import type { CalendarDate } from '../types';

/**
 * 日本の祝日の名前を調べる。
 *
 * 名前は内閣府の「国民の祝日」の資料と同じ。振替休日と国民の休日は `'休日'` になる。
 * 土曜・日曜は、祝日でなければ `null` を返す。
 *
 * 祝日法の決まりから計算する。春分の日と秋分の日は、前年 2 月の官報で決まるまでは推定値になる。
 * これから先の法改正は反映されない。
 *
 * @param date - 西暦の年月日。`year` は 1955 以上 2050 以下
 * @returns 祝日の名前。祝日でないときは `null`
 * @throws {TypeError} `date` がオブジェクトでないとき、`year`・`month`・`day` が数値でないとき
 * @throws {RangeError} 年月日が範囲の外のとき、整数でないとき、ない日付のとき
 *
 * @example
 * holidayName({ year: 2026, month: 5, day: 5 }); // 'こどもの日'
 * holidayName({ year: 2026, month: 5, day: 6 }); // '休日'
 * holidayName({ year: 2026, month: 5, day: 7 }); // null
 */
export function holidayName(date: CalendarDate): string | null {
  return holidayNameAt(readHolidayDate(date, 'date'));
}
