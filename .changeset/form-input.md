---
'japan-toolkit': minor
---

入力フォームの揺れを直す関数と、使えない文字を見つける関数を加えた。

- `formatPostalCode`: 郵便番号を `123-4567` の形にする。読めなければ `null`
- `normalizeFurigana`: フリガナを全角カタカナにそろえ、空白の揺れと単独の濁点を直す
- `normalizeHyphen`: ハイフンに似た文字を `-` にそろえる。`ー` は数字の間だけ直す
- `findUnencodable`: Shift_JIS・EUC-JP・JIS で表せない文字と位置を返す
- `splitPrefecture`・`prefectureToCode`・`codeToPrefecture`: 住所の先頭から都道府県を切り出し、名前とコード（JIS X 0401）を変換する

郵便番号と都道府県の関数は、新しい分類 `address`（`japan-toolkit/address`）に置いた。
