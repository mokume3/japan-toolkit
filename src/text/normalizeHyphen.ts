import { assertString } from '../_internal/bytes';
import { HYPHEN_CLASS } from '../_internal/hyphen';

let hyphens: RegExp | undefined;

/**
 * ハイフンに似た文字を半角の `-` にそろえる。
 *
 * `－`・`−`・`‐`・`–`・`―`・`─` などは、いつも `-` にする。長音の `ー`・`ｰ` は、直前と直後がどちらも数字
 * （半角・全角）のときだけ `-` にするので、「タワーマンション」は変わらない。波線（`〜`・`～`）は変えない。
 *
 * 住所・電話番号・番号の欄に使う。文章に使うと、ダッシュ（`――`）も `--` になる。
 *
 * @param str - 直す文字列
 * @returns 直した文字列
 * @throws {TypeError} `str` が文字列でないとき
 *
 * @example
 * normalizeHyphen('03−1234－5678'); // '03-1234-5678'
 * normalizeHyphen('4ー2ー8 タワー'); // '4-2-8 タワー'
 */
export function normalizeHyphen(str: string): string {
  assertString(str);
  hyphens ??= new RegExp(`[${HYPHEN_CLASS}]`, 'g');
  return str
    .replace(hyphens, '-')
    // 後ろの数字は先読みにして、次の「ー」の直前の数字としても使えるようにする（「4ー2ー8」）
    .replace(/([0-9０-９])[ーｰ](?=[0-9０-９])/g, '$1-');
}
