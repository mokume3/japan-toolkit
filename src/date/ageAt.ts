import { assertBirthAndOn, daysInMonth, monthDay } from '../_internal/calendar';
import type { AgeAtOptions, CalendarDate } from '../types';

/**
 * ある日の満年齢を求める。
 *
 * 既定では誕生日に歳を取る。画面に出す年齢や年齢制限には、これを使う。
 * 法律上は誕生日の前日が終わる時に歳を取るので、条文の「〜歳に達した日」は誕生日の前日になる。
 * この日から次の年齢とするときは、`reckoning` に `'legal'` を渡す。
 *
 * 2 月 29 日生まれは、平年では 3 月 1 日（`'legal'` では 2 月 28 日）に歳を取る。
 *
 * @param birth - 生まれた日。`year` は 1 以上 9999 以下
 * @param on - 年齢を求める日。`birth` 以後の日
 * @param options - オプション
 * @param options.reckoning - 歳を取る日。`'birthday'`（誕生日。既定）・`'legal'`（誕生日の前日）
 * @returns 満年齢
 * @throws {TypeError} `birth`・`on` がオブジェクトでないとき、`year`・`month`・`day` が数値でないとき、`options.reckoning` が `'birthday'`・`'legal'` 以外のとき（`undefined` と `null` は省いたものとして既定になる）
 * @throws {RangeError} 年月日が範囲の外のとき、整数でないとき、ない日付のとき、`on` が `birth` より前のとき
 *
 * @example
 * ageAt({ year: 2000, month: 4, day: 1 }, { year: 2020, month: 3, day: 31 }); // 19
 * ageAt({ year: 2000, month: 4, day: 1 }, { year: 2020, month: 3, day: 31 }, { reckoning: 'legal' }); // 20
 */
export function ageAt(birth: CalendarDate, on: CalendarDate, options?: AgeAtOptions): number {
  assertBirthAndOn(birth, on);
  const reckoning = options?.reckoning ?? 'birthday';
  if (reckoning !== 'birthday' && reckoning !== 'legal') {
    throw new TypeError('japan-toolkit: reckoning must be "birthday" or "legal".');
  }

  let today = monthDay(on);
  if (reckoning === 'legal') {
    // 翌日の年齢を求める。月末の翌日は、次の月の 1 日（12 月の次は 13 月として比べる）
    today = on.day === daysInMonth(on.year, on.month) ? (on.month + 1) * 100 + 1 : today + 1;
  }
  const age = on.year - birth.year - (today < monthDay(birth) ? 1 : 0);
  // 13 月 1 日は次の年の 1 月 1 日なので、1 月 1 日生まれだけがその日に歳を取る
  return today === 1301 && monthDay(birth) === 101 ? age + 1 : age;
}
