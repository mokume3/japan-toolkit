# japan-toolkit への改名 設計書

- 日付: 2026-12-20
- 対象: moji-toolkit（`main` の現行版。npm には未公開、`version` は 0.0.0）
- 状態: 承認済み（2026-12-20、チャットで「この設計で進めて」）。`description` の案と変更記録の扱いは設計者の判断

## 1. 目的

日本語の文字だけでなく、日本に関わるもの全般を扱うユーティリティ集にしていくため、名前を `moji-toolkit` から `japan-toolkit` に変える。
すでに和暦（`date`）と漢数字（`number`）が入っていて、「文字」という名前と中身がずれ始めている。

## 2. 決めたこと

- 名前: `japan-toolkit`（npm で空いていることを 2026-12-20 に確認）。
- 紹介の仕方: 「日本全般を扱う関数集」として書く。encoding.js と同じ出力を返す文字コード変換は、かな・漢数字・和暦などと並ぶ機能の一つとして書く（チャットで A 案を選択）。
- GitHub のリポジトリも `mokume3/japan-toolkit` に変える（チャットで決定）。

## 3. 進め方の候補

| 案 | 内容 | 判断 |
| --- | --- | --- |
| 一度にすべて置き換える | 名前・説明・内部の識別子をまとめて変える | **採用**。未公開なので互換を守る相手がいない |
| 一部に旧名を残す | エラーの頭や表のキーを `moji-toolkit` のままにする | 不採用。名前が混ざるだけで得がない |
| 名前と説明を別の PR に分ける | 置き換えと書き直しを分ける | 不採用。分けている間、名前と説明がずれる |

## 4. 変えるもの

ブランチ 1 本・PR 1 つで次を変える。

- `package.json`: `name`・`homepage`・`bugs`・`repository` を `japan-toolkit` に。`description` を日本全般の紹介に書き直す（例:「JavaScript で日本に関わるデータを扱うユーティリティ関数集。文字コード変換・判定（encoding.js と同じ出力）、かな・全角半角・ローマ字変換、漢数字、和暦などを、ツリーシェイク可能な関数として提供」）。`keywords` に `japan` など、今ある分類を表す語を足す。
- 利用者向けの文書: README（見出し・冒頭・import の例）、`docs/migration.md`、`docs/benchmarks.md`、`docs/benchmarks-functions.md`。
- CLAUDE.md の冒頭の紹介と、エラーメッセージの頭の決まり（`japan-toolkit: `）。
- `src`: エラーメッセージの頭 `moji-toolkit: ` → `japan-toolkit: `、表の登録キー `Symbol.for('moji-toolkit.tables.v1')` → `Symbol.for('japan-toolkit.tables.v1')`、コメント・JSDoc 中の名前。
- テスト・スクリプト・ベンチ: `test`・`src/**/*.spec.ts`・`scripts/smoke.*`・`scripts/gen-tables.ts`・`bench` の中の名前。
- 変更記録: 既存の `.changeset/moji-toolkit-structure.md` を「`mojikit` から `japan-toolkit` に改名」に書き直す（ファイル名も合わせる）。他の changeset の frontmatter のパッケージ名も `japan-toolkit` に変える。

## 5. 変えないもの

- `docs/superpowers/specs`・`docs/superpowers/plans`・`docs/proposals` の過去の文書。当時の記録として残す（この設計書は新しい名前で書く）。
- 関数・分類・入口の構成。名前以外の振る舞いは変えない。

## 6. マージ後の作業

- `gh repo rename japan-toolkit` で GitHub のリポジトリ名を変える。古い URL は GitHub が転送する。
- 手元の `git remote` を新しい URL に向け直す。
- 手元のフォルダ名（`~/Development/moji-toolkit`）は、作業中のセッションがそのフォルダで動いているため、利用者が自分で変える。

## 7. 確かめ方

- `grep -rI "moji-toolkit"` が、5 章で残すと決めた文書と、改名の経緯を書いた変更記録の中にしか出てこないこと。
- `pnpm test`（全件）・`pnpm typecheck`・`pnpm lint`・`pnpm spell`・`pnpm lint:package` が通ること。
- `src` のモジュールの最上位（表のキー）を変えるので、`pnpm exec vitest run --project node test/treeshake.test.ts` も走らせる。

## 8. 実装する人に任せること

- `description` と README の冒頭の細かい言い回し、足す `keywords` の選び方。
- 置き換えの順番とコミットの分け方。整形だけのコミットが出たら、CLAUDE.md の決まりに従って分ける。
