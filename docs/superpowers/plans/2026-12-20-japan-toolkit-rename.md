# japan-toolkit への改名 実装計画

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** パッケージ名を `moji-toolkit` から `japan-toolkit` に変え、紹介を「日本全般を扱う関数集」に書き直す。

**Architecture:** 名前の置き換えだけで、関数・分類・入口の構成は変えない。実行時に名前が出る所（エラーメッセージ・表の登録キー）、パッケージとして名前が効く所（`package.json`・自己参照する smoke・変更記録）、文書の 3 つに分けて進める。

**Tech Stack:** TypeScript、pnpm、vitest、tsdown、changesets、oxlint・oxfmt・cspell

**Spec:** `docs/superpowers/specs/2026-12-20-japan-toolkit-rename-design.md`

## Global Constraints

- 新しい名前は `japan-toolkit`。GitHub の URL は `https://github.com/mokume3/japan-toolkit`。
- エラーメッセージの頭は `japan-toolkit: `。表の登録キーは `Symbol.for('japan-toolkit.tables.v1')`。
- `docs/superpowers/specs`・`docs/superpowers/plans`・`docs/proposals` の過去の文書は書き換えない（この計画と設計書は新しい名前で書いてある）。
- 関数・分類・入口・振る舞いは変えない。
- コミットは日本語、1 行目 `<種類>: <要約>`、本文に理由と利用者への影響、末尾に `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`。
- ファイルを編集するとフックが整形・lint する。指摘は直す。

## Review Focus

- テストのないエラーメッセージ（`toWareki`・`allow.ts`・`detect` の候補・`bytes.ts` のバイト列）に旧名が残る → Task 3 の grep で 0 件を確かめる。
- `scripts/smoke.*` はパッケージ名で自分を import する（自己参照）。`package.json` の `name` と食い違うと CI の node20-smoke だけが落ちる → Task 2 で手元でも走らせる。
- 変更記録の frontmatter のパッケージ名が `package.json` と食い違うと、リリース時に `changeset version` が落ちる → Task 2 で `pnpm changeset status` を走らせる。
- `dist` が古いままだと smoke と `lint:package` が旧名の成果物を見る → Task 2 でビルドしてから確かめる。

---

### Task 1: 実行時に出る名前を変える（エラーメッセージと表の登録キー）

**Files:**
- Modify: `src/_internal/bytes.ts`・`src/_internal/charset/allow.ts`・`src/_internal/tables/errors.ts`・`src/_internal/tables/registry.ts`・`src/date/toWareki.ts`・`src/number/numberToKanji.ts`・`src/kana/kanaToRomaji.ts`・`src/detect/detect.ts`（コメント 81 行目とメッセージ 104 行目）
- Modify（テスト）: `test/tables.test.ts`（18・249・256・338 行目）・`test/input-validation.test.ts`（139・150 行目）・`test/helpers/tables.ts`（3 行目）・`test/helpers/detect.ts`（21 行目のコメント）・`src/charset/isJisx0208.spec.ts`・`isJisx0201.spec.ts`・`isJisLevel1.spec.ts`・`isJisLevel2.spec.ts`・`src/kana/kanaToRomaji.spec.ts`・`src/detect/detect.spec.ts`（8 行目のコメント）
- Modify: `CLAUDE.md` 19 行目（エラーメッセージの頭の決まり）

**Interfaces:**
- Produces: エラーメッセージの頭 `japan-toolkit: `、表の登録キー `Symbol.for('japan-toolkit.tables.v1')`、`TableUnavailableError` のメッセージ中の入口名 `"japan-toolkit/tables"`。

- [ ] **Step 1: テストの期待値を新しい名前に変える**

上のテストファイルの `moji-toolkit` をすべて `japan-toolkit` に置き換える。例:

```ts
expect(() => fn(123)).toThrow(/japan-toolkit: expected a string but got number\./);
expect(() => kanaToRomaji('あ', { system: 'passport' as never })).toThrow(/^japan-toolkit: /);
// test/tables.test.ts 338 行目
'japan-toolkit: conversion table "sjisDecode" is unavailable (unsupported). Call installTables() from "japan-toolkit/tables" once before converting.',
```

テスト名（249 行目）も `Symbol.for("japan-toolkit.tables.v1")` にする。`test/helpers/tables.ts` の `KEY` も変える。

- [ ] **Step 2: 失敗することを確かめる**

Run: `pnpm test`
Expected: FAIL。`test/tables.test.ts`・`test/input-validation.test.ts`・`src/charset/*.spec.ts`・`kanaToRomaji.spec.ts` でメッセージと登録キーの不一致。

- [ ] **Step 3: `src` の名前を置き換える**

Files に挙げた `src` のファイルで、文字列・コメント・JSDoc の `moji-toolkit` をすべて `japan-toolkit` にする。`registry.ts` の `KEY` は `Symbol.for('japan-toolkit.tables.v1')`。CLAUDE.md 19 行目の `moji-toolkit: ` も `japan-toolkit: ` にする。

- [ ] **Step 4: 全件のテストと tree-shake のテストが通ることを確かめる**

Run: `pnpm test && pnpm exec vitest run --project node test/treeshake.test.ts && pnpm typecheck && pnpm lint`
Expected: すべて PASS。

Run: `grep -rn "moji-toolkit" src test`
Expected: 出力なし。

- [ ] **Step 5: コミット**

```bash
git add src test CLAUDE.md
git commit  # 例: "refactor: エラーメッセージと表の登録キーの名前を japan-toolkit にする"
```

---

### Task 2: パッケージ名を変える（package.json・smoke・変更記録・ベンチ）

**Files:**
- Modify: `package.json`（`name`・`description`・`keywords`・`homepage`・`bugs.url`・`repository.url`）
- Modify: `.size-limit.json` 39 行目（`"name": "japan-toolkit/tables"`）
- Modify: `scripts/smoke.mjs`・`scripts/smoke.cjs`（5〜19 行目の import 元）・`scripts/smoke-checks.cjs`（14・63 行目のコメント）・`scripts/gen-tables.ts`（164 行目のコメント）
- Modify: `bench/data.ts`（65 行目のコメント、74 行目の `bench('japan-toolkit', ...)`、変数 `mojiToolkit` → `japanToolkit`）・`bench/functions.bench.ts`（1 行目のコメント）
- Modify: `.changeset/*.md` の 22 ファイル（frontmatter と本文）
- Rename: `.changeset/moji-toolkit-structure.md` → `.changeset/japan-toolkit-structure.md`

**Interfaces:**
- Consumes: Task 1 のエラーメッセージ（smoke が見るのは成果物なので、Task 1 の後でビルドする）。
- Produces: パッケージ名 `japan-toolkit` と入口 `japan-toolkit`・`japan-toolkit/<分類>`・`japan-toolkit/<分類>/<関数名>`・`japan-toolkit/tables`。

- [ ] **Step 1: 旧名のままの smoke が落ちることを確かめる準備として、smoke の import 元を先に変える**

`scripts/smoke.mjs`・`scripts/smoke.cjs` の `'moji-toolkit…'` をすべて `'japan-toolkit…'` にする。

- [ ] **Step 2: 失敗することを確かめる**

Run: `pnpm build && node scripts/smoke.mjs`
Expected: FAIL（`Cannot find package 'japan-toolkit'` など。`package.json` の `name` がまだ旧名のため）。

- [ ] **Step 3: `package.json` を変える**

- `name`: `japan-toolkit`
- `homepage`: `https://github.com/mokume3/japan-toolkit#readme`
- `bugs.url`: `https://github.com/mokume3/japan-toolkit/issues`
- `repository.url`: `git+https://github.com/mokume3/japan-toolkit.git`
- `description`: `JavaScript で日本に関わるデータを扱うユーティリティ関数集。文字コード変換・判定（encoding.js と同じ出力）、かな・全角半角・ローマ字変換、漢数字、和暦などを、ツリーシェイク可能な関数として提供`
- `keywords`: 今の語に `japan`・`kanji`・`romaji`・`wareki` を足し、アルファベット順を保つ。

`.size-limit.json`・`scripts/smoke-checks.cjs`・`scripts/gen-tables.ts`・`bench` も Files のとおり置き換える。

- [ ] **Step 4: 変更記録を変える**

- 22 ファイルすべての frontmatter を `'japan-toolkit': minor`（など元の種類のまま）にし、本文中の `moji-toolkit` も `japan-toolkit` にする。
- `.changeset/moji-toolkit-structure.md` を `git mv` で `.changeset/japan-toolkit-structure.md` にし、本文の 1 文目を「パッケージ名を `mojikit` から `japan-toolkit` に改名し、」にする。続く分類の整理の文はそのまま残す。

- [ ] **Step 5: 通ることを確かめる**

Run: `node scripts/smoke.mjs && node scripts/smoke.cjs`
Expected: エラーなく終わる。

Run: `pnpm changeset status`
Expected: `japan-toolkit` の minor リリースとして列挙され、エラーがない。

Run: `pnpm lint:package && pnpm size`
Expected: publint・attw・size-limit がすべて通る。

Run: `pnpm exec tsrs -p tsconfig.bench.json --noEmit`
Expected: エラーなし。

Run: `pnpm test && pnpm spell`
Expected: PASS（`package.json` を変えたので全件）。

- [ ] **Step 6: コミット**

```bash
git add package.json .size-limit.json scripts bench .changeset
git commit  # 例: "chore: パッケージ名を moji-toolkit から japan-toolkit に変える"
```

---

### Task 3: 文書を書き直す

**Files:**
- Modify: `README.md`（1 行目の見出し、3 行目の紹介、import の例と入口名のすべて、416 行目のリポジトリ名）
- Modify: `docs/migration.md`・`docs/benchmarks.md`・`docs/benchmarks-functions.md`
- Modify: `CLAUDE.md` 3 行目（冒頭の紹介）
- Modify: `cspell.json`（使われなくなった語があれば外す。`mojikit` は変更記録に残るので残す）

**Interfaces:**
- Consumes: Task 2 のパッケージ名と入口名。

- [ ] **Step 1: README の見出しと紹介を書き直す**

見出しは `# japan-toolkit`。3 行目の紹介は次の内容にする（言い回しは整えてよい）:

> JavaScript で日本に関わるデータを扱うユーティリティ関数集です。文字コードの変換・判定（[encoding.js](https://github.com/polygonplanet/encoding.js)（`encoding-japanese` 2.5.0）と同じ出力）、かな・全角半角・ローマ字の変換、漢数字、和暦などを、ツリーシェイク可能な関数として提供します。

続く箇条書き（変換の向きごとの関数・全数テスト・速さ・型定義）は内容を変えず、`moji-toolkit` を `japan-toolkit` にする。

- [ ] **Step 2: 残りの文書の名前を置き換える**

README の残り・`docs/migration.md`・`docs/benchmarks.md`・`docs/benchmarks-functions.md` の `moji-toolkit` を `japan-toolkit` にする。`docs/migration.md` 3 行目の「日本語を扱うためのユーティリティ関数集」は「日本に関わるデータを扱うユーティリティ関数集」にする。CLAUDE.md 3 行目は「JavaScript で日本に関わるデータを扱う関数を集めたライブラリ。」で始める（以降の文はそのまま）。

- [ ] **Step 3: 旧名が残っていないことを確かめる**

Run: `grep -rIn --exclude-dir=node_modules --exclude-dir=dist --exclude-dir=.git "moji-toolkit" . | grep -v "^./docs/superpowers/\|^./docs/proposals/"`
Expected: `.changeset/japan-toolkit-structure.md` の「`mojikit` から」の行も含め、何も出ない（`mojikit` は `moji-toolkit` に一致しない）。

Run: `pnpm spell && pnpm format:check && pnpm lint`
Expected: すべて通る。

- [ ] **Step 4: 全件を確かめる**

Run: `pnpm test && pnpm typecheck`
Expected: PASS。

- [ ] **Step 5: コミット**

```bash
git add README.md docs/migration.md docs/benchmarks.md docs/benchmarks-functions.md CLAUDE.md cspell.json
git commit  # 例: "docs: README と文書を japan-toolkit の名前と紹介に書き直す"
```

---

### マージ後（PR の外。利用者の承認を得てから）

- `gh repo rename japan-toolkit --repo mokume3/moji-toolkit`
- `git remote set-url origin https://github.com/mokume3/japan-toolkit.git`
- 手元のフォルダ名は利用者が自分で変える。
