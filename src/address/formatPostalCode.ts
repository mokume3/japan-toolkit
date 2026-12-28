import { assertString } from '../_internal/bytes';
import { HYPHEN_CLASS } from '../_internal/hyphen';

let pattern: RegExp | undefined;

/**
 * 郵便番号を `123-4567` の形にする。
 *
 * 全角数字、先頭の `〒`、前後の空白、ハイフンの揺れ（`－`・`−`・`ー` など）やハイフンなしを読む。
 * 読めない書き方（桁数の違うもの、後ろに住所が続くもの、漢数字）は `null` を返す。番号が実在するかは調べない。
 *
 * @param str - 読む文字列
 * @returns `123-4567` の形の文字列。読めないときは `null`
 * @throws {TypeError} `str` が文字列でないとき
 *
 * @example
 * formatPostalCode('〒１２３４５６７'); // '123-4567'
 * formatPostalCode('123ー4567'); // '123-4567'
 * formatPostalCode('12345'); // null
 */
export function formatPostalCode(str: string): string | null {
  assertString(str);
  pattern ??= new RegExp(
    `^\\s*〒?\\s*([0-9０-９]{3})\\s*[${HYPHEN_CLASS}ーｰ]?\\s*([0-9０-９]{4})\\s*$`,
  );
  const m = pattern.exec(str);
  if (m === null) return null;
  // 全角数字は、半角数字から 0xfee0 離れている
  return `${m[1]}-${m[2]}`.replace(/[０-９]/g, (c) =>
    String.fromCharCode(c.charCodeAt(0) - 0xfee0),
  );
}
