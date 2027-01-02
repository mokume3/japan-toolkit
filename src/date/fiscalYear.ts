import { assertObject, readCalendarMonth, readStartMonth } from '../_internal/calendar';
import type { CalendarMonth, FiscalYearOptions } from '../types';

/**
 * 日付の年度を求める。
 *
 * 年度は、始まりの月を含む年で呼ぶ（2026 年 3 月は 2025 年度）。`day` は計算に使わず、省ける。
 *
 * @param date - 西暦の年月日。`year` は 1 以上 9999 以下
 * @param options - オプション
 * @param options.startMonth - 年度の始まりの月（1〜12）。既定は 4
 * @returns 年度
 * @throws {TypeError} `date` がオブジェクトでないとき、`year`・`month`・`day`・`options.startMonth` が数値でないとき（`day` の `undefined` と、`options.startMonth` の `undefined`・`null` は省いたものとする）
 * @throws {RangeError} 年月日か `options.startMonth` が範囲の外のとき、整数でないとき、ない日付のとき
 *
 * @example
 * fiscalYear({ year: 2026, month: 3, day: 31 }); // 2025
 * fiscalYear({ year: 2026, month: 4 }); // 2026
 * fiscalYear({ year: 2026, month: 9 }, { startMonth: 10 }); // 2025
 */
export function fiscalYear(date: CalendarMonth, options?: FiscalYearOptions): number {
  assertObject(date, 'date');
  const { year, month } = readCalendarMonth(date);
  return month >= readStartMonth(options?.startMonth) ? year : year - 1;
}
