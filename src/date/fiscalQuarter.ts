import { assertObject, readCalendarMonth, readStartMonth } from '../_internal/calendar';
import type { CalendarMonth, FiscalYearOptions } from '../types';

/**
 * 日付の、年度の中での四半期を求める。
 *
 * 年度の始まりの月から 3 か月ごとに 1〜4 と数える。`day` は計算に使わず、省ける。
 *
 * @param date - 西暦の年月日。`year` は 1 以上 9999 以下
 * @param options - オプション
 * @param options.startMonth - 年度の始まりの月（1〜12）。既定は 4
 * @returns 四半期（1〜4）
 * @throws {TypeError} `date` がオブジェクトでないとき、`year`・`month`・`day`・`options.startMonth` が数値でないとき（`day` の `undefined` と、`options.startMonth` の `undefined`・`null` は省いたものとする）
 * @throws {RangeError} 年月日か `options.startMonth` が範囲の外のとき、整数でないとき、ない日付のとき
 *
 * @example
 * fiscalQuarter({ year: 2026, month: 4, day: 1 }); // 1
 * fiscalQuarter({ year: 2026, month: 3 }); // 4
 * fiscalQuarter({ year: 2026, month: 3 }, { startMonth: 1 }); // 1
 */
export function fiscalQuarter(date: CalendarMonth, options?: FiscalYearOptions): 1 | 2 | 3 | 4 {
  assertObject(date, 'date');
  const { month } = readCalendarMonth(date);
  const months = (month - readStartMonth(options?.startMonth) + 12) % 12;
  return (Math.floor(months / 3) + 1) as 1 | 2 | 3 | 4;
}
