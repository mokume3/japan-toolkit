import { assertString } from '../_internal/bytes';

/**
 * 法人番号の形と検査用数字が合うか判定する。
 *
 * 半角数字 13 桁で、先頭の検査用数字が算式に合えば `true` を返す。全角数字・空白・ハイフンは `false` になるので、先に直してから渡す。
 * `true` は「形と検算が合う」という意味で、その番号が実在するかは確かめない。打ち間違いも一部は見つけられず、
 * 0 と 9 の打ち間違いは、検査用数字のほかの桁では必ず見逃す。
 *
 * 算式の出典: 平成 26 年財務省令第 70 号 第 2 条（https://laws.e-gov.go.jp/law/426M60000040070）、
 * 国税庁の計算例（https://www.houjin-bangou.nta.go.jp/documents/checkdigit.pdf）
 *
 * @param str - 調べる文字列
 * @returns 形と検査用数字が合えば `true`
 * @throws {TypeError} `str` が文字列でないとき
 *
 * @example
 * isCorporateNumber('7000012050002'); // true
 * isCorporateNumber('8000012050002'); // false
 */
export function isCorporateNumber(str: string): boolean {
  assertString(str);
  if (!/^\d{13}$/.test(str)) return false;
  let sum = 0;
  // 重みは、最下位の桁から 1、2 の繰り返し。基礎番号は 12 桁なので、左から読むと奇数番目が 2 になる
  for (let i = 1; i < 13; i++) sum += Number(str[i]) * ((i % 2) + 1);
  return Number(str[0]) === 9 - (sum % 9);
}
