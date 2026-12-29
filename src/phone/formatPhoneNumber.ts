import { assertString } from '../_internal/bytes';
import { HYPHEN_CLASS } from '../_internal/hyphen';
import { PHONE_AREAS } from '../_internal/phone/generated/phone-areas';

let separators: RegExp | undefined;

/** 固定電話の番号の、市外局番の桁数（先頭の 0 を含む）。表にない番号は 0 */
function areaLength(digits: string): number {
  let pos = 0;
  for (let i = 1; PHONE_AREAS[pos] === '-'; i++) {
    pos++;
    // 次の桁の子まで、手前の子を飛ばす。枝分かれに当たるたびに、飛ばす数が 10 増える
    for (let skip = Number(digits[i]); skip > 0; skip--) {
      if (PHONE_AREAS[pos++] === '-') skip += 10;
    }
  }
  const length = Number(PHONE_AREAS[pos]);
  return length === 0 ? 0 : length + 1;
}

/**
 * 電話番号を `03-1234-5678` の形にする。
 *
 * 携帯電話・IP 電話（`050`）・`0120`・`0800`・`0570`・`0990`・固定電話を読む。固定電話は、総務省の
 * 電気通信番号指定状況から作った表で、市外局番の桁数を決める。
 *
 * 全角、空白、ハイフンの揺れ（`－`・`−`・`ー` など）、かっこ、区切りなし、先頭の `+81` を読む。
 * 区切りの位置は調べず、間違っていれば直す。桁数の違うもの、内線の付いたもの、`110` などの 3 桁の番号、
 * 表にない局番（`03`・`06` を除く）は `null` を返す。番号が実際に使われているかは調べない。
 *
 * @param str - 読む文字列
 * @returns ハイフンで区切った電話番号。読めないときは `null`
 * @throws {TypeError} `str` が文字列でないとき
 *
 * @example
 * formatPhoneNumber('０９０１２３４５６７８'); // '090-1234-5678'
 * formatPhoneNumber('+81 3-1234-5678'); // '03-1234-5678'
 * formatPhoneNumber('0223221234'); // '0223-22-1234'
 * formatPhoneNumber('0120123456'); // '0120-123-456'
 * formatPhoneNumber('12345'); // null
 */
export function formatPhoneNumber(str: string): string | null {
  assertString(str);
  separators ??= new RegExp(`[\\s()（）${HYPHEN_CLASS}ーｰ]+`, 'g');
  const digits = str
    .replace(separators, '')
    // 全角の数字と「＋」は、半角から 0xfee0 離れている
    .replace(/[＋０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
    // 国番号の後に、国内の 0 を残した書き方（+81 090…）もある
    .replace(/^\+810?/, '0');

  // 0800 は 080 の、0990 は市外局番 099 の先頭と重なる。080 などの次の桁は 0 にならない。
  // 03・06 は、ほかに同じ先頭の市外局番がないので、記入例の 03-1234-5678 のような表にない局番でも区切る
  const m =
    /^(0[5-9]0)([1-9]\d{3})(\d{4})$/.exec(digits) ??
    /^(0800)(\d{3})(\d{4})$/.exec(digits) ??
    /^(0120|0570|0990)(\d{3})(\d{3})$/.exec(digits) ??
    /^(0[36])(\d{4})(\d{4})$/.exec(digits);
  if (m !== null) return `${m[1]}-${m[2]}-${m[3]}`;

  if (!/^0\d{9}$/.test(digits)) return null;
  const length = areaLength(digits);
  if (length === 0) return null;
  return `${digits.slice(0, length)}-${digits.slice(length, 6)}-${digits.slice(6)}`;
}
