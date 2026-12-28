---
'japan-toolkit': minor
---

分類 `id` を足し、番号の打ち間違いを見つける `isMyNumber`（マイナンバー）・`isCorporateNumber`（法人番号）・`isInvoiceNumber`（インボイス登録番号）を加えた。半角の決まった桁数で、検査用数字が合えば `true` を返す（`isMyNumber('123456789018')` は `true`）。`isInvoiceNumber` は `T` と数字 13 桁の形だけを調べる。番号が実在するかは確かめない。
