import { expect, test } from 'vitest';
import { birthDays, fromDays, reachDay } from '../../test/helpers/civil-age';
import { ageAt } from './ageAt';

const legal = { reckoning: 'legal' } as const;
const ymd = (year: number, month: number, day: number) => ({ year, month, day });

test('ageAt は誕生日に歳を増やす', () => {
  const birth = ymd(2000, 4, 1);
  expect(ageAt(birth, ymd(2020, 3, 31))).toBe(19);
  expect(ageAt(birth, ymd(2020, 4, 1))).toBe(20);
});

test('ageAt は reckoning が legal のとき誕生日の前日に歳を増やす', () => {
  const birth = ymd(2000, 4, 1);
  expect(ageAt(birth, ymd(2020, 3, 30), legal)).toBe(19);
  expect(ageAt(birth, ymd(2020, 3, 31), legal)).toBe(20);
  // 1 月 1 日生まれは、前の年の 12 月 31 日に達する
  expect(ageAt(ymd(2000, 1, 1), ymd(2019, 12, 31), legal)).toBe(20);
  expect(ageAt(ymd(2000, 1, 1), ymd(9999, 12, 31), legal)).toBe(8000);
});

test('ageAt は 2 月 29 日生まれを平年では 3 月 1 日に増やす', () => {
  const birth = ymd(2004, 2, 29);
  expect(ageAt(birth, ymd(2023, 2, 28))).toBe(18);
  expect(ageAt(birth, ymd(2023, 3, 1))).toBe(19);
  expect(ageAt(birth, ymd(2024, 2, 28))).toBe(19);
  expect(ageAt(birth, ymd(2024, 2, 29))).toBe(20);
  expect(ageAt(birth, ymd(2023, 2, 27), legal)).toBe(18);
  expect(ageAt(birth, ymd(2023, 2, 28), legal)).toBe(19);
  expect(ageAt(birth, ymd(2024, 2, 27), legal)).toBe(19);
  expect(ageAt(birth, ymd(2024, 2, 28), legal)).toBe(20);
});

test('ageAt は生まれた日をどちらの数え方でも 0 歳にする', () => {
  const birth = ymd(2004, 2, 29);
  expect(ageAt(birth, birth)).toBe(0);
  expect(ageAt(birth, birth, legal)).toBe(0);
});

test('ageAt は民法 143 条のとおりに数えた結果と一致する', () => {
  const wrong: string[] = [];
  for (const birth of birthDays()) {
    for (const age of [1, 2, 3, 4, 6, 18, 20, 65, 100]) {
      const reach = reachDay(birth, age);
      for (const [days, normal, reached] of [
        [reach - 1, age - 1, age - 1],
        [reach, age - 1, age],
        [reach + 1, age, age],
      ]) {
        const on = fromDays(days);
        if (ageAt(birth, on) !== normal || ageAt(birth, on, legal) !== reached) {
          wrong.push(JSON.stringify([birth, on]));
        }
      }
    }
  }
  expect(wrong).toEqual([]);
});

test('ageAt は省いたオプションを birthday にする', () => {
  const birth = ymd(2000, 4, 1);
  const on = ymd(2020, 3, 31);
  for (const options of [{}, { reckoning: undefined }, { reckoning: null }]) {
    expect(ageAt(birth, on, options as never)).toBe(19);
  }
});

test('ageAt は基準の日が生まれた日より前のとき RangeError を投げる', () => {
  const message = 'japan-toolkit: on must not be before birth.';
  expect(() => ageAt(ymd(2000, 4, 2), ymd(2000, 4, 1))).toThrow(new RangeError(message));
  expect(() => ageAt(ymd(2000, 4, 2), ymd(2000, 4, 1), legal)).toThrow(new RangeError(message));
  expect(() => ageAt(ymd(2001, 1, 1), ymd(2000, 12, 31))).toThrow(new RangeError(message));
});

test('ageAt は引数の型を調べる', () => {
  const ok = ymd(2000, 4, 1);
  expect(() => ageAt(null as never, ok)).toThrow('japan-toolkit: birth must be an object');
  expect(() => ageAt(ok, undefined as never)).toThrow('japan-toolkit: on must be an object');
  expect(() => ageAt(ok, { year: 2020, month: 4 } as never)).toThrow(
    new TypeError('japan-toolkit: on.day must be a number but got undefined.'),
  );
  expect(() => ageAt({ ...ok, year: '2000' } as never, ok)).toThrow(TypeError);
  // year → month → day の順に検査する
  expect(() => ageAt({ year: '2000', month: 4, day: '1' } as never, ok)).toThrow(
    /japan-toolkit: birth\.year must be a number/,
  );
  expect(() => ageAt(ok, ok, { reckoning: 'law' } as never)).toThrow(TypeError);
});

test('ageAt は日付オブジェクトの各プロパティを 1 度だけ読む', () => {
  let reads = 0;
  const birth = {
    get year() {
      reads++;
      return 2000;
    },
    month: 4,
    day: 1,
  };
  expect(ageAt(birth, ymd(2020, 4, 1))).toBe(20);
  expect(reads).toBe(1);
});

test('ageAt はない日付のとき RangeError を投げる', () => {
  const ok = ymd(2000, 4, 1);
  expect(() => ageAt(ymd(1999, 2, 29), ok)).toThrow(RangeError);
  expect(() => ageAt(ok, ymd(2020, 4, 31))).toThrow(
    new RangeError('japan-toolkit: on.day must be an integer from 1 to 30 but got 31.'),
  );
});
