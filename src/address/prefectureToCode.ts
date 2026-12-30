import { assertString } from '../_internal/bytes';
import { PREFECTURES, type Prefecture, type PrefectureCode } from '../_internal/prefecture';

/**
 * 都道府県の名前を、都道府県コード（JIS X 0401）にする。
 *
 * コードは `'01'`〜`'47'` の 2 桁の文字列。正式な名前（「東京都」）だけを読む。
 *
 * @param name - 都道府県の名前
 * @returns 都道府県コード。当たる都道府県がないときは `null`
 * @throws {TypeError} `name` が文字列でないとき
 *
 * @example
 * prefectureToCode('北海道'); // '01'
 * prefectureToCode('東京'); // null
 */
export function prefectureToCode(name: string): PrefectureCode | null {
  assertString(name);
  const i = PREFECTURES.indexOf(name as Prefecture);
  return i === -1 ? null : (String(i + 1).padStart(2, '0') as PrefectureCode);
}
