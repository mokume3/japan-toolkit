const DAY = 86_400_000;

export interface Ymd {
  year: number;
  month: number;
  day: number;
}

/** 1970 年からの日数を年月日にする */
export function fromDays(days: number): Ymd {
  const d = new Date(days * DAY);
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() };
}

export function toDays(year: number, month: number, day: number): number {
  return Date.UTC(year, month - 1, day) / DAY;
}

/**
 * 満 `age` 歳に達する日（1970 年からの日数）を、民法 143 条の書き方のまま求める。
 * 生まれた日から数えて、応当日の前日に満了する。応当日がなければ、その月の末日に満了する
 */
export function reachDay(birth: Ymd, age: number): number {
  const anniversary = toDays(birth.year + age, birth.month, birth.day);
  const exists = fromDays(anniversary).month === birth.month;
  return exists ? anniversary - 1 : toDays(birth.year + age, birth.month + 1, 1) - 1;
}

/** 照合に使う誕生日。うるう年でない 1900 年・2100 年の前後を含める */
export function birthDays(): Ymd[] {
  const out: Ymd[] = [];
  for (const [from, to] of [
    [1896, 1904],
    [1999, 2004],
    [2096, 2104],
  ]) {
    for (let d = toDays(from, 1, 1); d <= toDays(to, 12, 31); d++) out.push(fromDays(d));
  }
  return out;
}
