import { assertString } from '../_internal/bytes';

/**
 * マイナンバー（個人番号）の形と検査用数字が合うか判定する。
 *
 * 半角数字 12 桁で、末尾の検査用数字が算式に合えば `true` を返す。全角数字・空白・ハイフンは `false` になるので、先に直してから渡す。
 * `true` は「形と検算が合う」という意味で、その番号が実在するかは確かめない。打ち間違いも、一部は見つけられない。
 *
 * 算式の出典: 平成 26 年総務省令第 85 号 第 5 条（https://lawzilla.jp/law/426M60000008085）
 *
 * @param str - 調べる文字列
 * @returns 形と検査用数字が合えば `true`
 * @throws {TypeError} `str` が文字列でないとき（先頭の 0 が消えるので、数値も受け取らない）
 *
 * @example
 * isMyNumber('123456789018'); // true
 * isMyNumber('123456789012'); // false
 * isMyNumber('1234-5678-9018'); // false
 */
export function isMyNumber(str: string): boolean {
  assertString(str);
  if (!/^\d{12}$/.test(str)) return false;
  let sum = 0;
  // 重みは、検査用数字のすぐ左の桁から 2〜7、2〜6 の順に付く
  for (let i = 0; i < 11; i++) sum += Number(str[10 - i]) * ((i % 6) + 2);
  const rest = sum % 11;
  return Number(str[11]) === (rest <= 1 ? 0 : 11 - rest);
}
