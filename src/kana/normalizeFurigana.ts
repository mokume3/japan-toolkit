import { toKatakanaCase } from './toKatakanaCase';
import { toZenkanaCase } from './toZenkanaCase';

/**
 * フリガナの入力の揺れを直し、全角カタカナにそろえる。
 *
 * 次の順に直す。
 * 1. 半角カナとひらがな（ゝ・ゞ も）を全角カタカナにする
 * 2. 単独の濁点・半濁点（゛・゜）と結合文字（U+3099・U+309A）を、直前の文字とまとめる（「カ゛」は「ガ」）
 * 3. 空白の並びを全角スペース 1 つにし、前後の空白を取る
 *
 * 漢字・英数字・記号と、まとめられない濁点（「ア゛」）は変えない。フリガナに使えない文字が残っていないかは、
 * 続けて `isKatakana(result, { allow: '\u3000' })` で調べる。
 *
 * @param str - 直す文字列
 * @returns 直した文字列
 * @throws {TypeError} `str` が文字列でないとき
 *
 * @example
 * normalizeFurigana('ﾔﾏﾀﾞ たろう'); // 'ヤマダ\u3000タロウ'
 * normalizeFurigana('ヤマタ゛'); // 'ヤマダ'
 */
export function normalizeFurigana(str: string): string {
  return toKatakanaCase(toZenkanaCase(str))
    // toKatakanaCase は ゝ・ゞ を変えない
    .replace(/[ゝゞ]/g, (c) => (c === 'ゝ' ? 'ヽ' : 'ヾ'))
    // 全体に NFC をかけると漢字も変わるので、カタカナと濁点の組だけにかける
    .replace(/([ァ-ヾ])(゛|\u3099|゜|\u309a)/g, (pair: string, kana: string, mark: string) => {
      const voiced = mark === '゛' || mark === '\u3099';
      const composed = (kana + (voiced ? '\u3099' : '\u309a')).normalize('NFC');
      return composed.length === 1 ? composed : pair;
    })
    .trim()
    .replace(/\s+/g, '\u3000');
}
