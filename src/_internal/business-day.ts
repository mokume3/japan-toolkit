import type { BusinessDayOptions } from '../types';
import { assertInteger, assertNumber, fromDays } from './calendar';
import { holidayNameAt, weekdayOf } from './holiday';

/** オプションを検査し、通算の日数から営業日かを判定する関数を作る */
export function createIsOpen(options: BusinessDayOptions | undefined): (days: number) => boolean {
  const closedWeekdays: unknown = options?.closedWeekdays ?? [0, 6];
  if (!Array.isArray(closedWeekdays)) {
    throw new TypeError('japan-toolkit: closedWeekdays must be an array of numbers.');
  }
  // 曜日ごとの休み。毎日の判定で配列を探さないように、先に並べておく
  const closed = [false, false, false, false, false, false, false];
  for (let i = 0; i < closedWeekdays.length; i++) {
    const weekday: unknown = closedWeekdays[i];
    assertNumber(weekday, `closedWeekdays[${i}]`);
    assertInteger(weekday, `closedWeekdays[${i}]`, 0, 6);
    closed[weekday] = true;
  }

  const isClosed = options?.isClosed ?? undefined;
  if (isClosed !== undefined && typeof isClosed !== 'function') {
    throw new TypeError(`japan-toolkit: isClosed must be a function but got ${typeof isClosed}.`);
  }

  return (days) => {
    if (closed[weekdayOf(days)] || holidayNameAt(days) !== null) return false;
    if (isClosed === undefined) return true;
    const result: unknown = isClosed(fromDays(days));
    // async の関数は Promise を返す。真とみなすと毎日が休みになるので、間違いとして伝える
    if (typeof result !== 'boolean') {
      throw new TypeError(
        `japan-toolkit: isClosed must return a boolean but got ${result === null ? 'null' : typeof result}.`,
      );
    }
    return !result;
  };
}
