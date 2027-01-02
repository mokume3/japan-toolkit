# japan-toolkit &middot; [![MIT License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE) [![CI](https://github.com/mokume3/japan-toolkit/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/mokume3/japan-toolkit/actions/workflows/ci.yml) [![NPM badge](https://img.shields.io/npm/v/japan-toolkit?logo=npm)](https://www.npmjs.com/package/japan-toolkit)

japan-toolkit は、日本に関わるデータを扱う JavaScript のユーティリティ関数集です。バンドルサイズが小さく、TypeScript の型定義を同梱しています。

- [encodeSjis](docs/reference/encoding.md)・[toKatakanaCase](docs/reference/kana.md)・[toWareki](docs/reference/date.md)・[isBusinessDay](docs/reference/date.md)・[formatPhoneNumber](docs/reference/phone.md) など、文字コード・かな・日付・入力フォームの処理に使う関数をそろえています。
- ツリーシェイクに対応し、使った関数だけがバンドルに入ります。`encodeSjis` だけなら [gzip 後 1.63 KB](docs/bundle-size.md) です。
- 文字コードの変換は [encoding.js](https://github.com/polygonplanet/encoding.js)（`encoding-japanese` 2.5.0）と同じ出力を返します。置き換え方と既知の差分は[移行ガイド](docs/migration.md)にあります。
- SJIS / EUC-JP / JIS は 1MB 程度の入力で encoding.js より速く、SJIS のエンコード・デコードは [2 倍以上](docs/benchmarks.md)です。
- encoding.js との出力一致を、全コード空間の全数テストで確認します。テストは Node.js と、Chromium・Firefox・WebKit の実ブラウザで CI 実行します。
- Node.js 20.19 以上（22 系は 22.12 以上）とブラウザで動きます。ESM だけを提供し、CommonJS からも `require()` で読み込めます。

## インストール

```sh
npm install japan-toolkit
```

## 例

```ts
import { addBusinessDays, encodeSjis, formatPhoneNumber, toWareki } from 'japan-toolkit';

// Shift_JIS の CSV を作る
const bytes = encodeSjis('名前,住所\n山田太郎,東京都千代田区\n'); // Uint8Array
const blob = new Blob([bytes], { type: 'text/csv' });

// 電話番号の書き方をそろえる
formatPhoneNumber('０９０１２３４５６７８'); // '090-1234-5678'

// 西暦を和暦にする
toWareki({ year: 2024, month: 11, day: 29 }); // '令和6年11月29日'

// 祝日と土日を除いて、3 営業日後を求める
addBusinessDays({ year: 2026, month: 5, day: 1 }, 3); // { year: 2026, month: 5, day: 11 }
```

import の書き方、文字コードの判定、`TextDecoder` が日本語に対応していない環境での使い方は、[使い方](docs/usage.md)を見てください。

## 関数一覧

| 分類                                   | 内容                                                            |
| -------------------------------------- | --------------------------------------------------------------- |
| [encoding](docs/reference/encoding.md) | 文字列とバイト列の変換（Shift_JIS・EUC-JP・JIS・UTF-8・UTF-16） |
| [convert](docs/reference/convert.md)   | バイト列のまま文字コードを変える                                |
| [detect](docs/reference/detect.md)     | 文字コードの判定                                                |
| [charset](docs/reference/charset.md)   | JIS の文字集合・漢字の水準・かなの種類の判定                    |
| [kana](docs/reference/kana.md)         | かな・ローマ字・全角半角の変換、フリガナの正規化                |
| [number](docs/reference/number.md)     | 漢数字と数値の変換                                              |
| [date](docs/reference/date.md)         | 和暦・年度・満年齢・学年・祝日・営業日・時刻                    |
| [id](docs/reference/id.md)             | マイナンバー・法人番号・インボイス登録番号の検査                |
| [address](docs/reference/address.md)   | 郵便番号の整形と都道府県                                        |
| [phone](docs/reference/phone.md)       | 電話番号の整形                                                  |
| [text](docs/reference/text.md)         | URL エンコード・Base64・ハイフンの統一                          |

## 開発に参加する

開発の手順、関数を足すときの手順、リリースの手順は [CONTRIBUTING](.github/CONTRIBUTING.md) にあります。

## ライセンス

MIT。[LICENSE](LICENSE) を見てください。
