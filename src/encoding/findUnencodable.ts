import { assertString } from '../_internal/bytes';
import { sjisEncodeBytesTable } from '../_internal/tables/views';
import { jisCodeEncodeTable } from '../_internal/tables/views-0212';
import type { UnencodableChar, UnencodableTarget } from '../types';

/**
 * 指定した文字コードで表せない文字と、その位置を返す。
 *
 * 結果は、`encodeSjis`・`encodeEucjp`・`encodeJis` が既定で `?` に置き換える文字と一致する。Shift_JIS は
 * Windows-31J 相当なので、`①` や `髙` は表せる。JIS X 0208 に限って調べるときは `isJisx0208` を使う。
 * 同じ文字が何度も出れば、その回数だけ返す。
 *
 * @param str - 調べる文字列
 * @param encoding - 文字コード（`'SJIS'`・`'EUCJP'`・`'JIS'`）
 * @returns 表せない文字（`char`）と位置（`index`。UTF-16 の単位）の配列。すべて表せれば空の配列
 * @throws {TypeError} `str` が文字列でないとき、`encoding` が上の 3 つでないとき
 *
 * @example
 * findUnencodable('寿司🍣です', 'SJIS'); // [{ char: '🍣', index: 2 }]
 * findUnencodable('髙橋①', 'SJIS'); // []
 */
export function findUnencodable(str: string, encoding: UnencodableTarget): UnencodableChar[] {
  assertString(str);
  if (encoding !== 'SJIS' && encoding !== 'EUCJP' && encoding !== 'JIS') {
    throw new TypeError("japan-toolkit: encoding must be 'SJIS', 'EUCJP' or 'JIS'.");
  }
  const found: UnencodableChar[] = [];
  let table: Uint16Array | undefined;
  for (let i = 0; i < str.length; i++) {
    const c = str.charCodeAt(i);
    // ASCII と半角カナは、表を引かずに書ける（エンコードの関数と同じ）
    if (c < 0x80 || (c >= 0xff61 && c <= 0xff9f)) continue;
    // EUC-JP と JIS は同じ表を使う
    table ??= encoding === 'SJIS' ? sjisEncodeBytesTable() : jisCodeEncodeTable();
    if (table[c] !== 0) continue;
    const next = str.charCodeAt(i + 1);
    const pair = c >= 0xd800 && c <= 0xdbff && next >= 0xdc00 && next <= 0xdfff;
    found.push({ char: str.slice(i, i + (pair ? 2 : 1)), index: i });
    if (pair) i++;
  }
  return found;
}
