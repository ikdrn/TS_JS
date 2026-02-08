# JavaScript vs TypeScript 学習ガイド

> JavaScript と TypeScript の違いを、初学者からベテランまで段階的に学べる教材です。
> エンジニア以外の方にもわかりやすいよう、たとえ話や図解を交えて解説しています。

---

## この教材の対象者

| レベル | 対象者 | 該当セクション |
|--------|--------|----------------|
| Level 0 | 非エンジニア・プログラミング未経験者 | [はじめに](guide/01-introduction.md) |
| Level 1 | プログラミング初学者・ジュニアエンジニア | [初級編](guide/02-beginner.md) |
| Level 2 | 実務経験1〜3年のエンジニア | [中級編](guide/03-intermediate.md) |
| Level 3 | 実務経験3年以上のベテランエンジニア | [上級編](guide/04-advanced.md) |
| 実践 | JS から TS への移行を検討している方 | [移行ガイド](guide/05-migration-tips.md) |

---

## 30秒でわかる JS と TS の違い

```
JavaScript (JS)            TypeScript (TS)
━━━━━━━━━━━━━━━━         ━━━━━━━━━━━━━━━━
自由に書ける               ルール付きで書く
実行時にエラー発見          コード記述時にエラー発見
.js ファイル               .ts ファイル → .js に変換して実行
ブラウザがそのまま実行      コンパイルが必要
```

**一言でいうと**: TypeScript は JavaScript に「型（かた）」という安全装置を付けたものです。

---

## ディレクトリ構成

```
TS_JS/
├── README.md                           ← この文書（目次）
├── package.json                        ← プロジェクト設定
├── tsconfig.json                       ← TypeScript 設定
│
├── guide/                              ← 解説ドキュメント
│   ├── 01-introduction.md              ← はじめに（非エンジニア向け）
│   ├── 02-beginner.md                  ← 初級編
│   ├── 03-intermediate.md              ← 中級編
│   ├── 04-advanced.md                  ← 上級編
│   └── 05-migration-tips.md            ← JS→TS 移行ガイド
│
└── examples/                           ← サンプルコード
    ├── 01-basics/                      ← 基本構文の比較
    ├── 02-functions/                   ← 関数の比較
    ├── 03-objects-and-interfaces/      ← オブジェクトと型定義
    ├── 04-classes/                     ← クラスの比較
    ├── 05-generics/                    ← ジェネリクス（TS固有）
    ├── 06-advanced-types/              ← 高度な型（TS固有）
    └── 07-real-world/                  ← 実務に近い実践例
```

---

## 学習の進め方

### 非エンジニアの方

1. まず [はじめに](guide/01-introduction.md) を読んで全体像をつかむ
2. 興味があれば [初級編](guide/02-beginner.md) のコード例を眺めてみる

### プログラミング初学者

1. [はじめに](guide/01-introduction.md) → [初級編](guide/02-beginner.md) の順に読む
2. `examples/01-basics/` と `examples/02-functions/` のコードを実際に動かしてみる

### 中級エンジニア

1. [初級編](guide/02-beginner.md) で基礎を確認
2. [中級編](guide/03-intermediate.md) で実務レベルの型活用を学ぶ
3. `examples/03〜04` のコードを写経して体感する

### ベテランエンジニア

1. [上級編](guide/04-advanced.md) で型レベルプログラミングを極める
2. [移行ガイド](guide/05-migration-tips.md) でチームへの導入戦略を学ぶ
3. `examples/05〜07` の実践的なパターンを参考にする

---

## サンプルコードの実行方法

```bash
# 依存パッケージのインストール
npm install

# JavaScript の実行
node examples/01-basics/hello.js

# TypeScript の実行（ts-node を使用）
npx ts-node examples/01-basics/hello.ts

# TypeScript の型チェックのみ（コンパイルせず）
npm run check

# TypeScript → JavaScript にコンパイル
npm run build
```

---

## よくある質問 (FAQ)

**Q: TypeScript を学ぶには JavaScript を先に覚える必要がありますか？**
A: TypeScript は JavaScript の上位互換（スーパーセット）なので、JavaScript の知識が土台になります。ただし、最初から TypeScript で学び始めることも十分可能です。

**Q: TypeScript を使えば JavaScript は不要になりますか？**
A: いいえ。TypeScript は最終的に JavaScript に変換されて実行されます。TypeScript を理解するには JavaScript の理解も不可欠です。

**Q: 小さなプロジェクトでも TypeScript を使うべきですか？**
A: プロジェクトの規模や目的によります。詳しくは [移行ガイド](guide/05-migration-tips.md) で解説しています。

---

> 次のステップ: [はじめに - JavaScript と TypeScript ってなに？](guide/01-introduction.md)
