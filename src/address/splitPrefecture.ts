import { assertString } from '../_internal/bytes';
import { PREFECTURES, type Prefecture } from '../_internal/prefecture';

/**
 * 住所の先頭から都道府県を切り出す。
 *
 * 前後の空白と、都道府県の後ろの空白は取る。正式な名前（「東京都」）で始まるときだけ切り出し、「東京」のような
 * 略した名前、都道府県を省いた住所、郵便番号から始まる住所は `null` を返す。
 *
 * @param str - 住所
 * @returns 都道府県（`prefecture`）と残り（`rest`）。都道府県で始まらないときは `null`
 * @throws {TypeError} `str` が文字列でないとき
 *
 * @example
 * splitPrefecture('京都府京都市中京区'); // { prefecture: '京都府', rest: '京都市中京区' }
 * splitPrefecture('京都市中京区'); // null
 */
export function splitPrefecture(str: string): { prefecture: Prefecture; rest: string } | null {
  assertString(str);
  const address = str.trim();
  const prefecture = PREFECTURES.find((name) => address.startsWith(name));
  if (prefecture === undefined) return null;
  return { prefecture, rest: address.slice(prefecture.length).trimStart() };
}
