# 使い方

## インストール

```sh
npm install japan-toolkit
```

Node.js 20.19 以上（22 系は 22.12 以上）。

ESM だけを提供します。CommonJS からは、Node.js の require(esm) で `require('japan-toolkit')` のまま読み込めます。TypeScript で CommonJS として型を解決する場合は、`module` に `nodenext`（TypeScript 5.8 以上）を指定してください。

## import の書き方

import は 3 通りで書けます。どれも同じ関数で、使った関数だけがバンドルに入ります。

```ts
import { encodeSjis } from 'japan-toolkit'; // 全部入りの入口
import { encodeSjis } from 'japan-toolkit/encoding'; // 分類ごとの入口
import { encodeSjis } from 'japan-toolkit/encoding/encodeSjis'; // 関数ごとの入口
```

分類は `encoding`・`convert`・`detect`・`charset`・`kana`・`number`・`date`・`id`・`address`・`phone`・`text` の 11 個です（[関数一覧](../README.md#関数一覧)）。

## 関数名の付け方

関数名の付け方は次の 3 通りです。どの関数も、使ったものだけがバンドルに入ります。

| 形                 | 向き                                        | 例                   |
| ------------------ | ------------------------------------------- | -------------------- |
| `encodeXxx(str)`   | 文字列 → バイト列（`Uint8Array`）           | `encodeSjis('日本')` |
| `decodeXxx(bytes)` | バイト列 → 文字列                           | `decodeSjis(bytes)`  |
| `xxxToYyy(bytes)`  | バイト列 → バイト列（文字コードの付け替え） | `sjisToUtf8(bytes)`  |

バイト列を受け取る引数には、`Uint8Array`（Node.js の `Buffer` を含む）、`ArrayBuffer`、数値の配列を渡せます。

## SJIS の CSV を生成する

```ts
import { encodeSjis } from 'japan-toolkit';

const csv = '名前,住所\n山田太郎,東京都千代田区\n';
const bytes = encodeSjis(csv); // Uint8Array
const blob = new Blob([bytes], { type: 'text/csv' });
```

SJIS に存在しない文字は既定で `?` になります。`{ fallback: 'html-entity' | 'html-entity-hex' | 'ignore' | 'error' }` で変えられます。

## SJIS のファイルを読み込む

```ts
import { decodeSjis } from 'japan-toolkit';

const buffer = await file.arrayBuffer(); // File / Blob
const text = decodeSjis(buffer);
```

## 文字コードを判定する

```ts
import { detect, decodeSjis, decodeUtf8 } from 'japan-toolkit';

const enc = detect(bytes); // 'UTF8' | 'SJIS' | 'EUCJP' | 'JIS' | ... | false
const text = enc === 'SJIS' ? decodeSjis(bytes) : decodeUtf8(bytes);
```

## `TextDecoder` が日本語に対応していない環境

`japan-toolkit/tables` を一度登録します。

```ts
import { installTables } from 'japan-toolkit/tables';
installTables();
```

詳しくは[移行ガイド](migration.md)を見てください。
