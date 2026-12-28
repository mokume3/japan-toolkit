import { assertString } from '../_internal/bytes';

/**
 * インボイス（適格請求書発行事業者）の登録番号の形か判定する。
 *
 * 半角大文字の `T` と半角数字 13 桁なら `true` を返す。全角・空白・ハイフン・小文字の `t` は `false` になるので、先に直してから渡す。
 * `true` は「形が合う」という意味で、その番号が実在するかは確かめない。
 *
 * 検査用数字は調べない。法人の番号は `T` と法人番号だが、個人事業者などの番号に検査用数字があるとは国税庁の説明に書かれておらず、
 * 調べると正しい番号をはじく恐れがあるため。相手が法人と分かっているときは、`isCorporateNumber(str.slice(1))` でも調べられる。
 *
 * 番号の決まりの出典: https://www.invoice-kohyo.nta.go.jp/about-toroku/index.html
 *
 * @param str - 調べる文字列
 * @returns 登録番号の形なら `true`
 * @throws {TypeError} `str` が文字列でないとき
 *
 * @example
 * isInvoiceNumber('T7000012050002'); // true
 * isInvoiceNumber('7000012050002'); // false
 */
export function isInvoiceNumber(str: string): boolean {
  assertString(str);
  return /^T\d{13}$/.test(str);
}
