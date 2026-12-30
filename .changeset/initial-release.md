---
'japan-toolkit': minor
---

最初の版。JavaScript で日本に関わるデータを扱う関数を、11 の分類で提供する。

- `encoding`・`convert`・`detect`: Shift_JIS・EUC-JP・JIS・UTF-8・UTF-16 のエンコード・デコード、直接の変換、文字コードの判定。出力は encoding.js（`encoding-japanese` 2.5.0）と同じ。`findUnencodable` で、表せない文字と位置を調べられる
- `charset`: JIS X 0201 / 0208 / 0212 / 0213 の文字集合、JIS の漢字の水準、かなの種類の判定
- `kana`: ひらがな・カタカナ・全角・半角・ローマ字の変換と、フリガナの正規化
- `number`: 漢数字と数値の変換
- `date`: 和暦、年度・四半期、満年齢、学年、24 時を超える時刻、祝日と営業日（1955〜2050 年）。春分の日と秋分の日は、前年 2 月の官報で決まるまでは推定値になる
- `id`: マイナンバー・法人番号の検査用数字と、インボイス登録番号の形の検査。番号が実在するかは確かめない
- `address`: 郵便番号の整形と、都道府県の切り出し・コードの変換
- `phone`: 電話番号の整形
- `text`: Base64・URL エンコード、文字列とコードの変換、ハイフンに似た文字の統一

使った関数だけがバンドルに入る。`japan-toolkit`・`japan-toolkit/<分類>`・`japan-toolkit/<分類>/<関数名>` のどれからでも読み込める。`TextDecoder` が日本語に対応していない環境では、`japan-toolkit/tables` の `installTables()` で変換の表を登録する。

ESM だけを提供し、Node.js 20.19 以上（22 系は 22.12 以上）とブラウザで動く。CommonJS からは、Node.js の require(esm) で `require('japan-toolkit')` のまま読み込める。
