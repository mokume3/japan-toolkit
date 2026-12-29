---
'japan-toolkit': minor
---

分類 `date` に、年度・満年齢・学年・時刻の関数と、和暦の短い書式を加えた。

- `fiscalYear`・`fiscalQuarter`: 日付の年度と四半期を求める。始まりの月を選べる（既定は 4 月）
- `ageAt`: 満年齢を求める。`{ reckoning: 'legal' }` で、法律上の「達した日」（誕生日の前日）から次の年齢とする
- `schoolGrade`: 生まれた日から `'小1'`〜`'高3'` を求める。4 月 1 日生まれは早生まれとして扱う
- `parseTime`・`formatTime`: `25:30` のような 24 時を超える時刻を、翌日の時刻として読み書きする
- `toWareki` の `format`: `'letter'` で `R6.11.29`、`'symbol'` で `㋿6年11月29日` と書く
