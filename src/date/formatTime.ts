import { assertInteger, assertNumber, assertObject } from '../_internal/calendar';
import type { ClockTime } from '../types';

function twoDigits(n: number): string {
  return String(n).padStart(2, '0');
}

/**
 * 時刻を `25:30` の形で書く。翌日の時刻は 24 を足した時で書く。
 *
 * 時と分は 2 桁にそろえる。戻り値は `parseTime` で同じ時刻に戻る。
 *
 * @param time - 時刻。`dayOffset` は当日なら 0、翌日なら 1。`hour` は 0〜23、`minute` は 0〜59
 * @returns 時刻の文字列
 * @throws {TypeError} `time` がオブジェクトでないとき、`dayOffset`・`hour`・`minute` が数値でないとき
 * @throws {RangeError} `dayOffset`・`hour`・`minute` が範囲の外のとき、整数でないとき
 *
 * @example
 * formatTime({ dayOffset: 1, hour: 1, minute: 30 }); // '25:30'
 * formatTime({ dayOffset: 0, hour: 9, minute: 5 }); // '09:05'
 */
export function formatTime(time: ClockTime): string {
  assertObject(time, 'time');
  const { dayOffset, hour, minute } = time;
  assertNumber(dayOffset, 'dayOffset');
  assertNumber(hour, 'hour');
  assertNumber(minute, 'minute');
  assertInteger(dayOffset, 'dayOffset', 0, 1);
  assertInteger(hour, 'hour', 0, 23);
  assertInteger(minute, 'minute', 0, 59);
  return `${twoDigits(dayOffset * 24 + hour)}:${twoDigits(minute)}`;
}
