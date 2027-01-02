# charset: 文字集合の判定

`japan-toolkit/charset`（例: `japan-toolkit/charset/isJisx0208`）

文字列のすべての文字が、その JIS の文字集合に含まれれば `true` を返します。1 文字でも含まれなければ `false` です。空文字列は `true` です。漢字の水準（第 1 水準・第 2 水準）とかなの種類（ひらがな・カタカナ・半角カタカナ）の判定も、この分類にあります（[漢字の水準](#漢字の水準isjislevel1isjislevel2)・[かなの種類](#かなの種類ishiraganaiskatakanaishankana)）。

下の字数は、各関数が `true` を返す 1 文字の数です（`asciiForms` は後述）。

| 関数                        | 文字集合                           |   既定 | `asciiForms: true` |
| --------------------------- | ---------------------------------- | -----: | -----------------: |
| `isJisx0201(str)`           | JIS X 0201（ローマ字と半角カナ）   |    160 |                  - |
| `isJisx0208(str, options?)` | JIS X 0208（1〜8 区と 16〜84 区）  |  6,888 |              6,978 |
| `isJisx0212(str, options?)` | JIS X 0212（補助漢字と補助非漢字） |  6,067 |              6,068 |
| `isJisx0213(str, options?)` | JIS X 0213:2004 の第 1 面・第 2 面 | 11,216 |             11,310 |

規格上の字数は、JIS X 0208 が 6,879、JIS X 0212 が 6,067、JIS X 0213 が 11,233（単独の 11,208 字と、2 つのコードポイントの並び 25 字）です。JIS X 0208 と JIS X 0213 の表のほうが多いのは、後述の別の形（JIS X 0208 で 9 字など）も含めて判定するためです。JIS X 0212 は既定では規格と同じ 6,067 字で、`asciiForms: true` で ASCII の形 `~` を含めると 1 字多くなります。JIS X 0213 の 11,216 は、補助面の 303 字を含む単独の文字の数で、並び 25 字は別に数えます。

- `isJisx0201` は、ASCII の印字文字と空白（95 字）、`¥`・`‾`、半角カナ（63 字）です。
- JIS X 0208 は、NEC 特殊文字（13 区）、NEC 選定 IBM 拡張文字（89〜92 区）、IBM 拡張文字を含みません。IBM 拡張漢字は JIS X 0208 に含まれません。`﨑` のように JIS X 0213 に含まれるものもありますが（CP932 の IBM 拡張の漢字 360 字のうち、JIS X 0213 に 276 字、JIS X 0212 に 279 字）、`髙` のようにどの集合にも含まれないものもあります（34 字）。
- `isJisx0213` は、`か゚`（U+304B U+309A）のような 2 つのコードポイントの並び 25 字も、1 文字として判定します（表の字数には含みません）。補助面の文字（`𠀋` など）も判定できます。JIS X 0208 の文字は、すべて JIS X 0213 に含まれます。
- 孤立したサロゲートや、改行・タブなどの制御文字は、どの集合にも含まれません。
- `isJisx0208`・`isJisx0212`・`isJisx0213` は、変換関数と同じく、`TextDecoder` が日本語に対応しているか、`japan-toolkit/tables` の `installTables()` を先に呼ぶ必要があります。表を作れないときは `TableUnavailableError` を投げます。

```ts
isJisx0208('漢字ひらがな'); // true
isJisx0208('髙'); // false
isJisx0213('𠀋'); // true
isJisx0201('ｱｲｳ'); // true
isJisx0208('ｱｲｳ'); // false
```

## 別の形を持つ文字

同じ JIS の文字を、CP932（Windows）と規格書側とで別の Unicode の文字に当てている場合があります。どちらの形も「含まれる」と判定します（ASCII の範囲の形は、次の節の `asciiForms` 指定時のみ）。

| 位置 | CP932 の形  | 規格書側の形 |
| ---- | ----------- | ------------ |
| 1-17 | `￣` U+FFE3 | `‾` U+203E   |
| 1-29 | `―` U+2015  | `—` U+2014   |
| 1-33 | `～` U+FF5E | `〜` U+301C  |
| 1-34 | `∥` U+2225  | `‖` U+2016   |
| 1-61 | `－` U+FF0D | `−` U+2212   |
| 1-79 | `￥` U+FFE5 | `¥` U+00A5   |
| 1-81 | `￠` U+FFE0 | `¢` U+00A2   |
| 1-82 | `￡` U+FFE1 | `£` U+00A3   |
| 2-44 | `￢` U+FFE2 | `¬` U+00AC   |

JIS X 0212 の 2-23 は、`～` U+FF5E と `~` U+007E の両方です（`~` は `asciiForms` 指定時のみ）。

JIS X 0213 には、さらに次の別の形があります（JIS X 0213 のみ。JIS X 0208 と JIS X 0212 では `false` です）。

| 位置   | 一方の形    | もう一方の形 |
| ------ | ----------- | ------------ |
| 1-2-54 | `｟` U+FF5F | `⦅` U+2985   |
| 1-2-55 | `｠` U+FF60 | `⦆` U+2986   |

どちらの形も `true` です。このほか、全角の `＂` U+FF02 と `＇` U+FF07 も `true` で、ASCII の `"` U+0022 と `'` U+0027 は `asciiForms` 指定時のみ `true` です。

## ASCII の範囲の形（`asciiForms`）

別の形のうち ASCII の範囲（U+0000〜U+007F）のものは、既定では含めません。たとえば JIS X 0208 の 1-32 の `\`（U+005C）を `true` にすると、半角の記号のうち `\` だけが `true` になってしまうためです。`{ asciiForms: true }` を渡すと含めます。全角英数字や全角記号が ASCII に当てられた形も含まれるので、`'ABC'` も `true` になります。

```ts
isJisx0208('ABC'); // false
isJisx0208('ABC', { asciiForms: true }); // true
isJisx0212('~'); // false
isJisx0212('~', { asciiForms: true }); // true
```

ASCII の範囲の外の形（`¥` `‾` `¢` `£` `¬` など）は、`asciiForms` によらず常に含まれます。`isJisx0201` はオプションを取りません。

`asciiForms: true` でも、JIS X 0208 では `"` `'` `-` `~` と空白は `false` のままです（`isJisx0208('03-1234', { asciiForms: true })` は `false`）。JIS X 0213 で `false` のままなのは空白だけです。

オプションの型は `JisCharsetOptions` です（`import type { JisCharsetOptions } from 'japan-toolkit'`）。

## 漢字の水準（`isJisLevel1`・`isJisLevel2`）

文字列のすべての文字が、JIS X 0208 の第 1 水準・第 2 水準の漢字なら `true` を返します。空文字列は `true` です。名前や住所の入力を、第 2 水準までの漢字に限るときなどに使います。

| 関数                               | 含める漢字                 |  字数 |
| ---------------------------------- | -------------------------- | ----: |
| `isJisLevel1(str, options?)`       | 第 1 水準（16〜47 区）     | 2,965 |
| `isJisLevel2(str, options?)`       | 第 2 水準まで（16〜84 区） | 6,355 |
| `isJisLevel2(str, { only: true })` | 第 2 水準だけ（48〜84 区） | 3,390 |

`isJisLevel2` は、既定では第 1 水準の漢字も含めます。第 1 水準と第 2 水準の漢字が混ざった `'山田凜'`（`凜` は第 2 水準）を判定できるようにするためです。第 2 水準の漢字だけに限るときは `only: true` を渡します。

かな・記号・空白、JIS X 0208 の非漢字（`々`・`〇` など）、JIS X 0208 にない漢字（`髙`・`﨑` など）は含みません。許すときは、かなの種類の判定と同じく `allow` に足したい文字を渡します。

```ts
isJisLevel1('山田太郎'); // true
isJisLevel1('山田凜'); // false
isJisLevel2('山田凜'); // true
isJisLevel2('山田凜', { only: true }); // false
isJisLevel2('山田　凜', { allow: '　' }); // true
```

JIS X 0208 の表から作るので、`isJisx0208` と同じく、`TextDecoder` が日本語に対応しているか、`installTables()` を先に呼ぶ必要があります。オプションの型は `JisLevel1Options`・`JisLevel2Options` です。

## かなの種類（`isHiragana`・`isKatakana`・`isHankana`）

文字列のすべての文字が、ひらがな・全角カタカナ・半角カタカナなら `true` を返します。空文字列は `true` です。範囲の比較だけで判定するので、`installTables()` は要りません。

| 関数                        | 含める文字                                                                        |
| --------------------------- | --------------------------------------------------------------------------------- |
| `isHiragana(str, options?)` | ぁ〜ゖ、濁点・半濁点（結合用の U+3099・U+309A と単独の ゛゜）、ゝゞゟ、長音「ー」 |
| `isKatakana(str, options?)` | ァ〜ヺ、長音「ー」、ヽヾヿ、小書きの ㇰ〜ㇿ、濁点・半濁点（結合用と単独）         |
| `isHankana(str, options?)`  | ｦ〜ﾟ（長音 ｰ と濁点 ﾞﾟ を含む）                                                      |

空白（半角・全角）、中黒「・」、句読点「、。」、半角の「｡｢｣､･」は含みません。許すときは、`allow` に足したい文字を渡します（コードポイント単位なので、サロゲートペアの文字も渡せます）。

```ts
isKatakana('ハーバー'); // true
isKatakana('ヤマダ　タロウ'); // false
isKatakana('ヤマダ　タロウ', { allow: '　' }); // true
isHiragana('らーめん'); // true
isHankana('ｶﾞｯｺｳ'); // true
```

オプションの型は `KanaCharsetOptions` です。
