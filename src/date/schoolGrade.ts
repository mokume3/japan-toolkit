import { monthDay, readBirthAndOn } from '../_internal/calendar';
import type { CalendarDate, SchoolGrade } from '../types';

/**
 * ある日の学年を求める。
 *
 * 4 月 1 日生まれは早生まれで、前の学年に入る。学年は 4 月 1 日に変わる。
 * 小学校に入る前と、高校 3 年の年度が終わった後は `null` を返す。
 *
 * 生年月日だけから求めるので、中学校を出てすぐ高校に入り、留年や飛び級をしないものとする。
 * 義務教育学校の 7〜9 年も `'中1'`〜`'中3'` とする。
 *
 * @param birth - 生まれた日。`year` は 1 以上 9999 以下
 * @param on - 学年を求める日。`birth` 以後の日。ある年度の学年を求めるときは、その年の 4 月 1 日を渡す
 * @returns `'小1'`〜`'高3'`。その外のときは `null`
 * @throws {TypeError} `birth`・`on` がオブジェクトでないとき、`year`・`month`・`day` が数値でないとき
 * @throws {RangeError} 年月日が範囲の外のとき、整数でないとき、ない日付のとき、`on` が `birth` より前のとき
 *
 * @example
 * schoolGrade({ year: 2019, month: 4, day: 1 }, { year: 2026, month: 4, day: 1 }); // '小2'
 * schoolGrade({ year: 2019, month: 4, day: 2 }, { year: 2026, month: 4, day: 1 }); // '小1'
 * schoolGrade({ year: 2019, month: 4, day: 2 }, { year: 2026, month: 3, day: 31 }); // null
 */
export function schoolGrade(birth: CalendarDate, on: CalendarDate): SchoolGrade | null {
  const [b, o] = readBirthAndOn(birth, on);
  const fiscalYear = o.month >= 4 ? o.year : o.year - 1;
  // 満 6 歳に達した日（誕生日の前日）の翌日以後の、最初の 4 月 1 日に入学する
  const entryYear = b.year + (monthDay(b) <= 401 ? 6 : 7);
  const n = fiscalYear - entryYear; // 小 1 の年度が 0
  if (n < 0 || n > 11) return null;
  if (n < 6) return `小${n + 1}` as SchoolGrade;
  return (n < 9 ? `中${n - 5}` : `高${n - 8}`) as SchoolGrade;
}
