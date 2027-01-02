import { unitsToString } from '../_internal/bytes';

/**
 * 文字コード（UTF-16 コード単位）の配列を文字列にする。
 *
 * @param code - UTF-16 コード単位の配列
 * @returns 文字列
 * @throws {TypeError} `code` が配列または配列風のオブジェクトでないとき
 *
 * @example
 * codeToString([0x3042, 0x3044]); // 'あい'
 */
export function codeToString(code: ArrayLike<number>): string {
  if (
    typeof code !== 'object' ||
    code === null ||
    typeof code.length !== 'number' ||
    Object.prototype.toString.call(code) === '[object String]'
  ) {
    throw new TypeError(
      'japan-toolkit: expected an array of numbers but got ' +
        (code === null ? 'null' : typeof code) +
        '.',
    );
  }
  const n = code.length;
  if (!n) return '';
  const units = Uint16Array.from(code);
  return unitsToString(units, units.length);
}
