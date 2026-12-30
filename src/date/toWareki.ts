import { assertInteger, assertNumber, assertObject, daysInMonth } from '../_internal/calendar';
import { formatKanjiNumber } from '../_internal/kanji-number';
import { ERAS, eraAt } from '../_internal/wareki';
import type { ToWarekiOptions, WarekiDate } from '../types';

/**
 * 西暦の年月日を和暦で書く。
 *
 * 戻り値は `parseWareki` で同じ年月日に戻る。月日がないときは年（と月）までを書く。
 * 元号が変わる日は新しい元号で書く。月日がないときは、その年（月）の終わりの日の元号で書く
 * （2019 年は令和元年、2019 年 4 月は平成 31 年 4 月）。
 *
 * @param date - 西暦の年月日。`year` は 1868 以上 9999 以下。月日を書くのは 1873-01-01 以降
 * @param options - オプション
 * @param options.numerals - 数の書き方。`'arabic'`（算用数字。既定）・`'kanji'`（漢数字）
 * @param options.format - 書式。`'name'`（令和6年11月29日。既定）・`'letter'`（R6.11.29。年だけのときは R6年）・`'symbol'`（㋿6年11月29日）
 * @param options.gannen - `true` なら年が 1 のとき「元年」と書く。`false` なら「1年」と書く。既定は `true`（`format` が `'letter'` のときは `false`）
 * @returns 和暦の文字列
 * @throws {TypeError} `date` がオブジェクトでないとき、`year`・`month`・`day` が数値でないとき、`options.numerals` が `'arabic'`・`'kanji'` 以外のとき、`options.format` が `'name'`・`'letter'`・`'symbol'` 以外のとき、`options.gannen` が真偽値でないとき（オプションの `undefined` と `null` は省いたものとして既定になる）
 * @throws {RangeError} 年月日が範囲の外のとき、整数でないとき、ない日付のとき、`month` がなく `day` だけあるとき、月を含む日付が 1873 年 1 月 1 日より前のとき
 *
 * @example
 * toWareki({ year: 2024, month: 11, day: 29 }); // '令和6年11月29日'
 * toWareki({ year: 2019 }); // '令和元年'
 * toWareki({ year: 2024, month: 11, day: 29 }, { numerals: 'kanji' }); // '令和六年十一月二十九日'
 * toWareki({ year: 2024, month: 11, day: 29 }, { format: 'letter' }); // 'R6.11.29'
 */
export function toWareki(date: WarekiDate, options?: ToWarekiOptions): string {
  assertObject(date, 'date');
  const { year, month, day } = date;
  assertNumber(year, 'year');
  if (month !== undefined) assertNumber(month, 'month');
  if (day !== undefined) assertNumber(day, 'day');
  const numerals = options?.numerals ?? 'arabic';
  if (numerals !== 'arabic' && numerals !== 'kanji') {
    throw new TypeError('japan-toolkit: numerals must be "arabic" or "kanji".');
  }
  const format = options?.format ?? 'name';
  if (format !== 'name' && format !== 'letter' && format !== 'symbol') {
    throw new TypeError('japan-toolkit: format must be "name", "letter" or "symbol".');
  }
  const gannen = options?.gannen ?? format !== 'letter';
  if (typeof gannen !== 'boolean') {
    throw new TypeError('japan-toolkit: gannen must be a boolean.');
  }

  assertInteger(year, 'year', 1868, 9999);
  if (month === undefined && day !== undefined) {
    throw new RangeError('japan-toolkit: day requires month.');
  }
  let lastDay = 31; // 年だけなら 12 月 31 日で元号を決める
  if (month !== undefined) {
    assertInteger(month, 'month', 1, 12);
    // 明治 5 年以前は旧暦なので、月日は書かない
    if (year < 1873) {
      throw new RangeError('japan-toolkit: month and day are supported from 1873-01-01.');
    }
    lastDay = daysInMonth(year, month);
    if (day !== undefined) assertInteger(day, 'day', 1, lastDay);
  }

  const era = ERAS[eraAt(year, month ?? 12, day ?? lastDay)];
  const eraYear = year - era.year + 1;
  const kanji = numerals === 'kanji';
  const num = (n: number): string => (kanji ? formatKanjiNumber(n, 'unit') : String(n));

  const y = eraYear === 1 && gannen ? '元' : num(eraYear);
  if (format === 'letter') {
    const head = String.fromCharCode(era.letter) + y;
    // 年だけの「R6」は parseWareki で読めず、型番などとも紛れるので「年」を付ける
    if (month === undefined) return head + '年';
    return head + '.' + num(month) + (day === undefined ? '' : '.' + num(day));
  }

  let out = (format === 'symbol' ? String.fromCharCode(era.symbol) : era.name) + y + '年';
  if (month !== undefined) {
    out += num(month) + '月';
    if (day !== undefined) out += num(day) + '日';
  }
  return out;
}
