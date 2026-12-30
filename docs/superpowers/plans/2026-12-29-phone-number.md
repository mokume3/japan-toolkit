# 電話番号の整形 実装計画

**目標:** `formatPhoneNumber` を新しい分類 `phone` に加える。

**設計書:** [2026-12-29-phone-number-design.md](../specs/2026-12-29-phone-number-design.md)

**作り:** 固定電話の区切りは、先頭の数字をたどる木を 1 つの文字列にした表で引く。`-` は枝分かれ（子が 10 個続く）、数字は市外局番の桁数（先頭の 0 を除く。0 は表にない）。文字列のままたどるので、表の組み立ては要らない。

**調べた結果（2026-12-29）:** 先頭 6 桁は 41,987 通り、市外局番は 387 個（「市外局番の一覧」と一致）、矛盾は 0 件。木は 5,631 文字、gzip で約 0.8 KB。

## 見落としやすい点

- `0990` は市外局番 `099`、`0800` は `080` と先頭が重なる。先に `0AB0` 番号かを見る。
- `+81 (0)90…` の `0` を二重に付けない。
- `+81` だけ、`+` だけ、区切りだけの入力は `null`。
- 長い区切りの並びで遅くならない。
- 全角の `＋`・かっこ・ハイフン・空白。

## 作業 1: データと生成

**ファイル:** `scripts/extract-phone-areas.py`、`scripts/data/phone-areas.txt`、`scripts/gen-phone.ts`、`src/_internal/phone/generated/phone-areas.ts`、`package.json`（`gen:phone`）、`.oxlintrc.json`、`.oxfmtrc.json`

- [x] `extract-phone-areas.py <Excel のフォルダ>` が、`先頭 5 桁 TAB 市外局番`（連続する範囲は `開始-終了`）を書き出す。矛盾・不一致・9 個でないときは止まる。
- [x] `pnpm gen:phone` が `export const PHONE_AREAS: string` を書き出す。市外局番が 387 個でなければ止まる。
- [x] 2 回続けて実行して同じ出力になることを確かめ、コミットする。

## 作業 2: `formatPhoneNumber(str: string): string | null`

**ファイル:** `src/phone/{formatPhoneNumber,formatPhoneNumber.spec,index}.ts`、`src/index.ts`、`tsdown.config.ts`、`package.json`、`test/structure.test.ts`、`test/examples.test.ts`

- [x] 設計書の 7 章のテストを書き、失敗を見る。先頭 6 桁の 10 万通りは `scripts/data/phone-areas.txt` と比べる。
- [x] 実装し、全件テスト・型検査・lint を通してコミットする。

## 作業 3: 文書とサイズ

- [x] `.size-limit.json`（関数 4 KB）、README、計画書、変更記録、ベンチを直す。
- [x] 設計書の 7 章の検査をすべて通してコミットする。
