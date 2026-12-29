import { assertString } from '../_internal/bytes';
import type { ClockTime } from '../types';

let pattern: RegExp | undefined;

function buildPattern(): RegExp {
  const d = '[0-9０-９]';
  const s = '[ \\u3000]*';
  // 「時」の後の空白は分のかっこの中に入れる。外に出すと末尾の空白と隣り合い、長い空白で遅くなる
  return new RegExp(`^${s}(${d}{1,2})${s}(?:[:：]${s}(${d}{2})|時(?:${s}(${d}{1,2})${s}分)?)${s}$`);
}

/** 半角・全角の数字を数にする */
function toNumber(digits: string): number {
  let n = 0;
  for (let i = 0; i < digits.length; i++) {
    const c = digits.charCodeAt(i);
    n = n * 10 + c - (c >= 0xff10 ? 0xff10 : 0x30);
  }
  return n;
}

/**
 * 24 時を超える時刻を読む。
 *
 * `25:30`・`25時30分`・`25時` の形を読み、24 時以降は翌日の時刻として返す。`47:59` まで読む。
 * 全角の数字とコロン、部分の間の空白も読む。秒や「午後」の付いたものは読まない。
 *
 * @param str - 読む文字列
 * @returns 時刻。`dayOffset` は当日なら 0、翌日なら 1。読めないときは `null`
 * @throws {TypeError} `str` が文字列でないとき
 *
 * @example
 * parseTime('25:30'); // { dayOffset: 1, hour: 1, minute: 30 }
 * parseTime('９時５分'); // { dayOffset: 0, hour: 9, minute: 5 }
 * parseTime('48:00'); // null
 */
export function parseTime(str: string): ClockTime | null {
  assertString(str);
  pattern ??= buildPattern();
  const m = pattern.exec(str);
  if (m === null) return null;
  const hours = toNumber(m[1]);
  const minute = toNumber(m[2] ?? m[3] ?? '');
  if (hours > 47 || minute > 59) return null;
  return { dayOffset: hours < 24 ? 0 : 1, hour: hours % 24, minute };
}
