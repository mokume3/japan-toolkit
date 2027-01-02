# kana: かな・ローマ字・全角半角の変換（文字列 → 文字列）

`japan-toolkit/kana`（例: `japan-toolkit/kana/toHiraganaCase`）

| 関数             | 変換                          | 例                               |
| ---------------- | ----------------------------- | -------------------------------- |
| `toHankakuCase`  | 全角英数字・記号 → 半角       | `'ＡＢＣ１２３！'` → `'ABC123!'` |
| `toZenkakuCase`  | 半角英数字・記号 → 全角       | `'ABC123!'` → `'ＡＢＣ１２３！'` |
| `toHiraganaCase` | カタカナ → ひらがな           | `'カタカナ'` → `'かたかな'`      |
| `toKatakanaCase` | ひらがな → カタカナ           | `'ひらがな'` → `'ヒラガナ'`      |
| `toHankanaCase`  | 全角カタカナ → 半角カタカナ   | `'ガッコウ'` → `'ｶﾞｯｺｳ'`          |
| `toZenkanaCase`  | 半角カタカナ → 全角カタカナ   | `'ｶﾞｯｺｳ'` → `'ガッコウ'`          |
| `toHankakuSpace` | 全角スペース → 半角スペース   | `'a　b'` → `'a b'`               |
| `toZenkakuSpace` | 半角スペース → 全角スペース   | `'a b'` → `'a　b'`               |
| `kanaToRomaji`   | ひらがな・カタカナ → ローマ字 | `'しんぶん'` → `'shinbun'`       |
| `romajiToKana`   | ローマ字 → ひらがな           | `'konnichiha'` → `'こんにちは'`  |

`kanaToRomaji(str, options?)` は、ひらがなとカタカナを小文字のローマ字にします。`system` で書き方を選びます（既定は `'hepburn'`、訓令式は `'kunrei'`）。ヘボン式は「し」を `shi`、「ふ」を `fu` と書き、訓令式は `si`、`hu` と書きます。「ん」は `n` と書き、母音・`y`・もう 1 つの「ん」の前では `n'` と書きます（`'きんえん'` → `"kin'en"`）。「っ」は次の子音を重ねます（`'マッチャ'` → `'matcha'`。ヘボン式の `ch` の前は `t` を足します）。重ねられないとき（母音・な行・ま行・「っ」・小さいかなの前、末尾、かなでない文字の前）は `xtsu`（訓令式は `xtu`）と書きます。「ー」は直前の母音を繰り返し（`'ラーメン'` → `'raamen'`）、繰り返せないときは `-` と書きます。かな以外の文字はそのままです。長音の記号（ā など）、パスポート式、半角カタカナは扱いません。踊り字（ゝ・ゞ・ヽ・ヾ）と結合文字の濁点・半濁点（U+3099・U+309A）は変換しません。結合文字は先に `normalize('NFC')` をかけてください。読み戻すと別のかなになる出力もあります（`'ティ'` → `ti` → 「ち」、`'ラーメン'` → `raamen` → 「らあめん」）。

`romajiToKana(str)` は、ヘボン式・訓令式・IME の書き方（`nn`、`xtu`、`la` など）を、大文字小文字を区別せずに読み、ひらがなにします。`b`・`m`・`p` の前の `m` は「ん」になります（`'shimbun'` → `'しんぶん'`）。カタカナにするには `toKatakanaCase` を続けて呼びます。英字から読んだかなの後の `-` は「ー」になります（`'ra-men'` → `'らーめん'`）。数字の間などの `-` はそのままです。読めない英字とその他の文字はそのままです。

```ts
import { kanaToRomaji, romajiToKana } from 'japan-toolkit/kana';

kanaToRomaji('ふじさん', { system: 'kunrei' }); // 'huzisan'
romajiToKana('huzisan'); // 'ふじさん'
romajiToKana('ra-men'); // 'らーめん'
romajiToKana('2024-11-30'); // '2024-11-30'
```

`normalizeFurigana(str)` は、フリガナの入力の揺れを直します。半角カナとひらがなを全角カタカナにし、単独の濁点（`カ゛`）を直前の文字とまとめ、空白の並びを全角スペース 1 つにして、前後の空白を取ります。漢字・英数字・記号は変えないので、使えない文字が残っていないかは、続けて `isKatakana` で調べます。

```ts
import { isKatakana } from 'japan-toolkit/charset';
import { normalizeFurigana } from 'japan-toolkit/kana';

normalizeFurigana('ﾔﾏﾀﾞ たろう'); // 'ヤマダ　タロウ'
normalizeFurigana('ヤマタ゛'); // 'ヤマダ'
isKatakana(normalizeFurigana('山田 たろう'), { allow: '　' }); // false
```
