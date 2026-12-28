import { assertString } from '../_internal/bytes';
import { PREFECTURES, type Prefecture } from '../_internal/prefecture';

/**
 * 都道府県コード（JIS X 0401）を、都道府県の名前にする。
 *
 * `'01'`〜`'47'` の 2 桁の文字列だけを読む。1 桁の `'1'` や全角数字は `null` を返す。
 *
 * @param code - 都道府県コード
 * @returns 都道府県の名前。当たる都道府県がないときは `null`
 * @throws {TypeError} `code` が文字列でないとき（先頭の 0 が消えるので、数値も受け取らない）
 *
 * @example
 * codeToPrefecture('13'); // '東京都'
 * codeToPrefecture('48'); // null
 */
export function codeToPrefecture(code: string): Prefecture | null {
  assertString(code);
  return /^\d{2}$/.test(code) ? (PREFECTURES[Number(code) - 1] ?? null) : null;
}
