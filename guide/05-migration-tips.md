# 移行ガイド - JS から TS への移行戦略

> 対象: JS プロジェクトを TS に移行したい開発者、テックリード
> 前提: TS の基礎〜中級レベルの知識がある

---

## 1. 移行すべきか？判断基準

### TS 移行が効果的なケース

| 条件 | 理由 |
|------|------|
| コードベースが1万行以上 | 型があることでリファクタリングが安全に |
| 3人以上のチーム開発 | 型が「ドキュメント」として機能 |
| API 連携が多い | レスポンスの型定義で実行時エラーを削減 |
| 頻繁にリファクタリングする | 型が変更漏れを自動検出 |
| バグが頻発している | 型チェックで事前に防げるバグが多い |

### TS 移行が不要なケース

| 条件 | 理由 |
|------|------|
| 使い捨てのスクリプト | 型定義のコストが見合わない |
| 100行以下の小規模コード | 全体を把握できるので型がなくても問題ない |
| 1人で短期間のプロジェクト | 自分の頭の中で型を管理できる |
| プロトタイプ段階 | 仕様が頻繁に変わるので型が足かせに |

---

## 2. 移行戦略: 段階的アプローチ

### 全体フロー

```
Phase 1          Phase 2           Phase 3          Phase 4
環境構築          ゆるい設定で移行    strict 化        完全移行
──────────      ─────────────     ──────────      ──────────
tsconfig 追加    .js → .ts に      strict: true     any の撲滅
allowJs: true    リネーム           noImplicitAny    型の最適化
既存 JS を共存    最低限の型追加      型ガードの追加     レビュー文化定着
```

---

## Phase 1: 環境構築（既存コードを壊さない）

### tsconfig.json の設定

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "allowJs": true,
    "checkJs": false,
    "strict": false,
    "noEmit": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "outDir": "./dist"
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

**ポイント**:
- `allowJs: true` で JS と TS の共存を許可
- `strict: false` で最初はゆるい設定にする
- `noEmit: true` で型チェックだけ行い、ビルドは既存ツールに任せる

### package.json に型チェックコマンドを追加

```json
{
  "scripts": {
    "typecheck": "tsc --noEmit",
    "typecheck:watch": "tsc --noEmit --watch"
  }
}
```

---

## Phase 2: ファイルを段階的に .ts に変換

### 変換の優先順位

```
優先度 高 ──────────────────────── 優先度 低

1. 型定義ファイル     共通の型を最初に定義
   (types/*.ts)

2. ユーティリティ     依存される側を先に変換
   (utils/*.ts)

3. データ層           API, DB アクセス
   (services/*.ts)

4. ビジネスロジック    メインのロジック
   (controllers/*.ts)

5. エントリーポイント  最後に変換
   (index.ts)
```

### 変換手順（1ファイルごと）

```bash
# 1. ファイル名を変更
mv src/utils/helpers.js src/utils/helpers.ts

# 2. 型チェックを実行してエラーを確認
npx tsc --noEmit

# 3. エラーを1つずつ修正
# 4. テストが通ることを確認
npm test

# 5. コミット
git add src/utils/helpers.ts
git commit -m "chore: convert helpers.js to TypeScript"
```

### 最低限の型追加（Phase 2 では完璧を目指さない）

```typescript
// 変換前（JS）
function fetchUsers(query) {
  return fetch(`/api/users?q=${query}`).then((res) => res.json());
}

// 変換後（TS - Phase 2 レベル）
// まずは any でもOK。後で proper な型に置き換える。
async function fetchUsers(query: string): Promise<any> {
  const res = await fetch(`/api/users?q=${query}`);
  return res.json();
}
```

---

## Phase 3: strict モードの段階的な有効化

### strict を一気に有効化しない

`strict: true` は以下のオプションのショートカットです。1つずつ有効にしていきましょう。

```json
{
  "compilerOptions": {
    // Step 1: まずこの2つから
    "noImplicitAny": true,
    "strictNullChecks": true,

    // Step 2: 次にこれらを追加
    "strictFunctionTypes": true,
    "strictBindCallApply": true,

    // Step 3: 最後にこれらを追加
    "strictPropertyInitialization": true,
    "noImplicitThis": true,
    "alwaysStrict": true
  }
}
```

### noImplicitAny への対応

```typescript
// エラー: Parameter 'x' implicitly has an 'any' type
function double(x) { return x * 2; }

// 修正: 型を明示する
function double(x: number): number { return x * 2; }
```

### strictNullChecks への対応

```typescript
// エラー: Object is possibly 'undefined'
function getLength(arr?: string[]): number {
  return arr.length;
}

// 修正1: 早期リターン
function getLength(arr?: string[]): number {
  if (!arr) return 0;
  return arr.length;
}

// 修正2: デフォルト値
function getLength(arr: string[] = []): number {
  return arr.length;
}
```

---

## Phase 4: any の撲滅と型の最適化

### any を見つけるスクリプト

```bash
# プロジェクト内の any を検索
grep -rn ": any" src/ --include="*.ts" | wc -l

# ESLint ルールで any を禁止
# .eslintrc.json に追加
```

```json
{
  "rules": {
    "@typescript-eslint/no-explicit-any": "warn"
  }
}
```

### any → 適切な型への置き換え

```typescript
// Before: any だらけ
function processData(data: any): any {
  return data.items.map((item: any) => item.name);
}

// After: 適切な型定義
interface DataPayload {
  items: Array<{ name: string; id: number }>;
}

function processData(data: DataPayload): string[] {
  return data.items.map((item) => item.name);
}
```

### unknown の活用

```typescript
// any の代わりに unknown を使う
// unknown は使用前に型チェックが必須
function safeParse(json: string): unknown {
  return JSON.parse(json);
}

const data = safeParse('{"name": "田中"}');

// data.name;  // エラー: unknown 型にはプロパティがない

// 型ガードで安全にアクセス
if (typeof data === "object" && data !== null && "name" in data) {
  console.log((data as { name: string }).name);
}

// より実践的: バリデーション関数を使う
function isUser(data: unknown): data is User {
  return (
    typeof data === "object" &&
    data !== null &&
    "name" in data &&
    typeof (data as any).name === "string"
  );
}

const parsed = safeParse(jsonString);
if (isUser(parsed)) {
  console.log(parsed.name);  // 型安全にアクセスできる
}
```

---

## 3. 実務での Tips

### JSDoc からの段階的移行

既存の JSDoc コメントがある場合、TS はそれを活用できます。

```javascript
// 既存の JSDoc（.js ファイルのまま型チェック可能）
/**
 * @param {string} name
 * @param {number} age
 * @returns {{ name: string, age: number }}
 */
function createUser(name, age) {
  return { name, age };
}
```

```json
// tsconfig.json で checkJs を有効にする
{
  "compilerOptions": {
    "allowJs": true,
    "checkJs": true  // JS ファイルも JSDoc ベースで型チェック
  }
}
```

### 外部ライブラリの型定義

```bash
# @types パッケージがある場合
npm install --save-dev @types/lodash @types/express

# 型定義がない場合は宣言ファイルを作成
# src/types/untyped-lib.d.ts
```

```typescript
// src/types/untyped-lib.d.ts
declare module "untyped-lib" {
  export function doSomething(input: string): number;
  export default class Client {
    constructor(config: { apiKey: string });
    fetch(url: string): Promise<unknown>;
  }
}
```

### CI/CD パイプラインに型チェックを組み込む

```yaml
# .github/workflows/typecheck.yml
name: Type Check
on: [push, pull_request]
jobs:
  typecheck:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm ci
      - run: npx tsc --noEmit
```

---

## 4. よくある落とし穴

### 1. as による型アサーションの乱用

```typescript
// NG: 型エラーを握りつぶしている
const data = fetchData() as UserData;

// OK: 型ガードで安全にチェック
const data = fetchData();
if (isUserData(data)) {
  // data は UserData 型として安全に使える
}
```

### 2. any の伝播

```typescript
// NG: 1つの any が周囲の型安全性を破壊
function getConfig(): any {
  return JSON.parse(configFile);
}

const port = getConfig().port;      // port: any
const host = getConfig().host;      // host: any
// → any が伝播して型チェックが機能しない

// OK: 型を定義する
interface AppConfig {
  port: number;
  host: string;
}

function getConfig(): AppConfig {
  return JSON.parse(configFile) as AppConfig;
}
```

### 3. 過度な型定義

```typescript
// NG: 必要以上に複雑な型
type DeepPartialReadonlyNullable<T> = {
  readonly [K in keyof T]?: T[K] extends object
    ? DeepPartialReadonlyNullable<T[K]> | null
    : T[K] | null;
};

// OK: シンプルに必要な分だけ
type Config = Partial<AppConfig>;
```

---

## 5. 移行チェックリスト

```
Phase 1: 環境構築
  [ ] tsconfig.json の作成（allowJs: true, strict: false）
  [ ] typescript パッケージのインストール
  [ ] 型チェック用 npm script の追加
  [ ] エディタの TS 設定確認

Phase 2: 段階的変換
  [ ] 共通型定義ファイルの作成
  [ ] ユーティリティファイルから変換開始
  [ ] 1ファイルずつ .ts に変換 + テスト
  [ ] 外部ライブラリの @types インストール

Phase 3: strict 化
  [ ] noImplicitAny を有効化 → エラー修正
  [ ] strictNullChecks を有効化 → エラー修正
  [ ] 残りの strict オプションを有効化
  [ ] CI に型チェックを追加

Phase 4: 最適化
  [ ] any の残数を確認・削減
  [ ] ESLint に TS ルールを追加
  [ ] チームへの TS コーディング規約の共有
  [ ] コードレビューで型の品質を担保
```

---

## まとめ

| 原則 | 説明 |
|------|------|
| 段階的に | 一度にすべてを変換しない |
| テストと共に | 変換のたびにテストを実行 |
| チームで | 一人で抱え込まず、知見を共有 |
| 完璧を求めない | 最初は any でもOK、徐々に改善 |
| 自動化する | CI で型チェックを自動実行 |

---

> [トップに戻る](../README.md)
