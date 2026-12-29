---
'japan-toolkit': minor
---

分類 `date` に、日本の祝日と営業日の関数を加えた。

- `holidayName`・`isHoliday`: 祝日の名前を調べ、祝日かを判定する。振替休日・国民の休日・五輪などの特例を含む
- `isBusinessDay`・`addBusinessDays`・`countBusinessDays`: 営業日の判定、何営業日か後（前）の日、期間の中の営業日数。休みの曜日と会社の休みを渡せる
- 扱うのは 1955〜2050 年。春分の日と秋分の日は、前年 2 月の官報で決まるまでは推定値になる
