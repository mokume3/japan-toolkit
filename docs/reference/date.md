# date: 和暦・年度・満年齢・学年・祝日・営業日・時刻

`japan-toolkit/date`（例: `japan-toolkit/date/parseWareki`）

| 関数                                      | 内容                    | 例                                                                                              |
| ----------------------------------------- | ----------------------- | ----------------------------------------------------------------------------------------------- |
| `parseWareki(str)`                        | 和暦 → 西暦の年月日     | `parseWareki('令和6年11月29日')` → `{ year: 2024, month: 11, day: 29 }`                         |
| `toWareki(date, options?)`                | 西暦の年月日 → 和暦     | `toWareki({ year: 2024, month: 11, day: 29 })` → `'令和6年11月29日'`                            |
| `fiscalYear(date, options?)`              | 年度                    | `fiscalYear({ year: 2026, month: 3, day: 31 })` → `2025`                                        |
| `fiscalQuarter(date, options?)`           | 四半期（1〜4）          | `fiscalQuarter({ year: 2026, month: 3 })` → `4`                                                 |
| `ageAt(birth, on, options?)`              | 満年齢                  | `ageAt({ year: 2000, month: 4, day: 1 }, { year: 2020, month: 4, day: 1 })` → `20`              |
| `schoolGrade(birth, on)`                  | 学年                    | `schoolGrade({ year: 2019, month: 4, day: 1 }, { year: 2026, month: 4, day: 1 })` → `'小2'`     |
| `holidayName(date)`                       | 祝日の名前              | `holidayName({ year: 2026, month: 5, day: 5 })` → `'こどもの日'`                                |
| `isHoliday(date)`                         | 祝日かの判定            | `isHoliday({ year: 2026, month: 5, day: 7 })` → `false`                                         |
| `isBusinessDay(date, options?)`           | 営業日かの判定          | `isBusinessDay({ year: 2026, month: 5, day: 7 })` → `true`                                      |
| `addBusinessDays(date, days, options?)`   | 何営業日か後（前）の日  | `addBusinessDays({ year: 2026, month: 5, day: 1 }, 3)` → `{ year: 2026, month: 5, day: 11 }`    |
| `countBusinessDays(start, end, options?)` | 期間の中の営業日数      | `countBusinessDays({ year: 2026, month: 5, day: 1 }, { year: 2026, month: 5, day: 31 })` → `18` |
| `parseTime(str)`                          | 24 時を超える時刻を読む | `parseTime('25:30')` → `{ dayOffset: 1, hour: 1, minute: 30 }`                                  |
| `formatTime(time)`                        | 24 時を超える時刻を書く | `formatTime({ dayOffset: 1, hour: 1, minute: 30 })` → `'25:30'`                                 |

日付は `{ year, month, day }` で渡します（月は 1〜12）。`Date` は時差で日付がずれるので受け取らず、「今日」を省略時の値にもしません。

## 和暦

`parseWareki` は、年月日の書き方（「令和6年11月29日」）と、区切りを使う書き方（「R6.11.29」）を読みます。区切りは `.`・`/`・`-` とその全角です。1 つの日付の中では同じ区切りを使います（`R6.11/29` は読めません）。月と日は省けます（年だけの書き方は年月日の形だけ）。元号は漢字（令和）・1 文字（㋿）・略字（`R`。半角・全角、大文字・小文字）のどれでも書けます。数は算用数字・全角数字・漢数字のどれでもよく、年は「元年」と「1年」のどちらも 1 年です。部分の間には空白を入れられます。戻り値は `{ year, month, day }` で、書かれていない月・日は `undefined` です。読めない書き方は `null` を返し、文字列でない値は `TypeError` を投げます。

```ts
import { parseWareki, toWareki } from 'japan-toolkit/date';

parseWareki('令和6年11月29日'); // { year: 2024, month: 11, day: 29 }
parseWareki('R6.11.29'); // { year: 2024, month: 11, day: 29 }
parseWareki('平成元年'); // { year: 1989, month: undefined, day: undefined }
parseWareki('令和六年十一月'); // { year: 2024, month: 11, day: undefined }
parseWareki('平成元年1月7日'); // null

toWareki({ year: 2024, month: 11, day: 29 }); // '令和6年11月29日'
toWareki({ year: 2019 }); // '令和元年'
toWareki({ year: 2024, month: 11, day: 29 }, { numerals: 'kanji' }); // '令和六年十一月二十九日'
toWareki({ year: 2024, month: 11, day: 29 }, { format: 'letter' }); // 'R6.11.29'
toWareki({ year: 2024, month: 11, day: 29 }, { format: 'symbol' }); // '㋿6年11月29日'
```

元号の境目の扱いは次のとおりです。

- 元号が始まる前の日付は読めず、`null` を返します（「平成元年1月7日」は昭和 64 年 1 月 7 日なので `null`）。
- 元号が終わった後の年は、延ばして読みます（「平成32年」は 2020 年）。
- 明治 5 年（1872 年）以前は旧暦なので、月日のある書き方（「明治5年12月2日」）は読めず、`null` を返します。`toWareki` も、1873 年より前の月日には `RangeError` を投げます。
- 西暦にして 9999 年を超える日付は `null` です。

`toWareki` は、元号が変わる日は新しい元号で書きます。月日がないときは、その年（月）の終わりの日の元号で書きます（2019 年は令和元年、2019 年 4 月は平成 31 年 4 月）。`year` は 1868 以上 9999 以下で、戻り値は `parseWareki` で同じ年月日に戻ります。`options` は次の 3 つです。

| オプション | 値                                       | 内容                                                                                                             |
| ---------- | ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `numerals` | `'arabic'`（既定）・`'kanji'`            | 数を算用数字で書くか、漢数字で書くか                                                                             |
| `format`   | `'name'`（既定）・`'letter'`・`'symbol'` | 令和6年11月29日・R6.11.29・㋿6年11月29日 のどれで書くか。`'letter'` で年だけのときは R6年                        |
| `gannen`   | `true`（既定）・`false`                  | `true` なら年が 1 のとき「元年」と書く。`false` なら「1年」と書く。`format` が `'letter'` のときの既定は `false` |

`date` が範囲の外やない日付のときは `RangeError`、型が違うときは `TypeError` を投げます。`options` がオブジェクトでない値や `null` のときは、既定の値で書きます。型は `WarekiDate` と `ToWarekiOptions` です。

## 年度・満年齢・学年

```ts
import { ageAt, fiscalQuarter, fiscalYear, schoolGrade } from 'japan-toolkit/date';

fiscalYear({ year: 2026, month: 3, day: 31 }); // 2025
fiscalYear({ year: 2026, month: 9 }, { startMonth: 10 }); // 2025
fiscalQuarter({ year: 2026, month: 4 }); // 1

ageAt({ year: 2000, month: 4, day: 1 }, { year: 2020, month: 3, day: 31 }); // 19
ageAt({ year: 2000, month: 4, day: 1 }, { year: 2020, month: 3, day: 31 }, { reckoning: 'legal' }); // 20

schoolGrade({ year: 2019, month: 4, day: 1 }, { year: 2026, month: 4, day: 1 }); // '小2'
schoolGrade({ year: 2019, month: 4, day: 2 }, { year: 2026, month: 4, day: 1 }); // '小1'
schoolGrade({ year: 2019, month: 4, day: 2 }, { year: 2026, month: 3, day: 31 }); // null
```

- **年度**は、始まりの月を含む年で呼びます。始まりの月は `startMonth`（既定は 4）で変えられます。`day` は省けます。
- **満年齢**は、既定では誕生日に増えます。画面に出す年齢や年齢制限には、これを使います。法律上は誕生日の前日が終わる時に歳を取るので、条文の「〜歳に達した日」は誕生日の前日です。この日から次の年齢とするときは `{ reckoning: 'legal' }` を渡します。2 月 29 日生まれは、平年では 3 月 1 日（`'legal'` では 2 月 28 日）に増えます。
- **学年**は `'小1'`〜`'高3'` で、その外は `null` です。4 月 1 日生まれは早生まれで、前の学年に入ります。中学校を出てすぐ高校に入り、留年や飛び級をしないものとして求めます。
- 満年齢と学年は、基準の日（`on`）が生まれた日より前だと `RangeError` を投げます。未来の生年月日が入力されうるときは、先に確かめてください。

`year` は 1 以上 9999 以下です。範囲の外やない日付のときは `RangeError`、型が違うときは `TypeError` を投げます。

## 祝日

```ts
import { holidayName, isHoliday } from 'japan-toolkit/date';

holidayName({ year: 2026, month: 5, day: 5 }); // 'こどもの日'
holidayName({ year: 2026, month: 5, day: 6 }); // '休日'
holidayName({ year: 2026, month: 5, day: 7 }); // null
isHoliday({ year: 2026, month: 9, day: 22 }); // true
```

祝日法の決まりから計算します。振替休日と国民の休日は `'休日'` です。土曜・日曜は、祝日でなければ `null`・`false` になります。

- 扱うのは 1955〜2050 年です。範囲の外は、祝日がないことと区別できるように `RangeError` を投げます。
- 春分の日と秋分の日は、前年 2 月の官報で正式に決まります。それより先の年は、計算で求めた推定値です。
- 将来の法改正は反映されません。改正があったときは、新しい版で対応します。
- 名前は内閣府の資料と同じです。ただし 2019 年 10 月 14 日は、資料の「体育の日（スポーツの日）」ではなく、当時の名前の `'体育の日'` を返します。

出典: 内閣府「[国民の祝日について](https://www8.cao.go.jp/chosei/shukujitsu/gaiyou.html)」（2026 年 12 月 30 日に取得した 1955〜2027 年の全日付で、計算の結果が一致することをテストで確かめています）。

## 営業日

```ts
import { addBusinessDays, countBusinessDays, isBusinessDay } from 'japan-toolkit/date';

isBusinessDay({ year: 2026, month: 5, day: 6 }); // false
addBusinessDays({ year: 2026, month: 5, day: 1 }, 3); // { year: 2026, month: 5, day: 11 }
addBusinessDays({ year: 2026, month: 5, day: 7 }, -1); // { year: 2026, month: 5, day: 1 }
countBusinessDays({ year: 2026, month: 5, day: 1 }, { year: 2026, month: 5, day: 31 }); // 18

// 年末年始の休みを足す
const isClosed = ({ month, day }) => (month === 12 && day >= 29) || (month === 1 && day <= 3);
addBusinessDays({ year: 2026, month: 12, day: 28 }, 1, { isClosed }); // { year: 2027, month: 1, day: 4 }

// 休みに当たったら翌営業日にする
const date = { year: 2026, month: 5, day: 3 };
const payday = isBusinessDay(date) ? date : addBusinessDays(date, 1); // 2026 年 5 月 7 日
```

- `addBusinessDays` は、`date` の次の日から数えます。0 を渡すと、休みの日でも同じ日を返します。
- `countBusinessDays` は、最初と最後の両方の日を含めます（Excel の `NETWORKDAYS` と同じ）。

| オプション       | 値                          | 内容                                                                             |
| ---------------- | --------------------------- | -------------------------------------------------------------------------------- |
| `closedWeekdays` | 曜日の配列。既定は `[0, 6]` | 毎週の休みの曜日。0 が日曜、6 が土曜。土曜も営業するなら `[0]`                   |
| `isClosed`       | 日付を受け取る関数          | ほかの休みの日に `true` を返す。`false` を返しても、祝日と曜日の休みは変わらない |

扱う範囲は祝日と同じ 1955〜2050 年で、計算の途中で外に出たときも `RangeError` を投げます。

## 24 時を超える時刻

```ts
import { formatTime, parseTime } from 'japan-toolkit/date';

parseTime('25:30'); // { dayOffset: 1, hour: 1, minute: 30 }
parseTime('９時５分'); // { dayOffset: 0, hour: 9, minute: 5 }
parseTime('48:00'); // null
formatTime({ dayOffset: 1, hour: 1, minute: 30 }); // '25:30'
formatTime({ dayOffset: 0, hour: 9, minute: 5 }); // '09:05'
```

深夜営業や放送で使う `25:30` を、翌日の 1 時 30 分として読み書きします。`dayOffset` は当日が 0、翌日が 1 です。読めるのは `25:30`・`25時30分`・`25時` の形で、`47:59` までです。全角の数字とコロン、部分の間の空白も読みます。秒や「午後」の付いたものなど、読めない書き方は `null` を返します。
