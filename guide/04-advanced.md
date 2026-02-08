# 上級編 - 型レベルプログラミング

> 対象: 実務経験3年以上のベテランエンジニア
> 前提: ジェネリクス、ユーティリティ型、型ガードを使いこなしている

---

## 1. 条件型（Conditional Types）

型レベルの三項演算子です。型に対して条件分岐ができます。

### 基本構文

```typescript
// T が U に代入可能なら X 型、そうでなければ Y 型
type IsString<T> = T extends string ? "yes" : "no";

type A = IsString<string>;   // "yes"
type B = IsString<number>;   // "no"
type C = IsString<"hello">;  // "yes"（"hello" は string のサブタイプ）
```

### infer - 型の抽出

```typescript
// infer で型の一部を取り出す
type ReturnType<T> = T extends (...args: any[]) => infer R ? R : never;

type A = ReturnType<() => string>;         // string
type B = ReturnType<(x: number) => boolean>; // boolean

// Promise の中身を取り出す
type UnwrapPromise<T> = T extends Promise<infer U> ? U : T;

type C = UnwrapPromise<Promise<string>>;  // string
type D = UnwrapPromise<number>;           // number（Promise でないのでそのまま）

// 再帰的に Promise をアンラップ
type DeepUnwrap<T> = T extends Promise<infer U> ? DeepUnwrap<U> : T;

type E = DeepUnwrap<Promise<Promise<Promise<string>>>>; // string
```

### 分配条件型（Distributive Conditional Types）

```typescript
// T がユニオン型の場合、各メンバーに対して分配される
type ToArray<T> = T extends any ? T[] : never;

type A = ToArray<string | number>;  // string[] | number[]
// ↑ (string extends any ? string[] : never) | (number extends any ? number[] : never)

// 分配を防ぎたい場合は [] で囲む
type ToArrayNonDist<T> = [T] extends [any] ? T[] : never;

type B = ToArrayNonDist<string | number>;  // (string | number)[]
```

---

## 2. マップ型（Mapped Types）

既存の型を変換して新しい型を作ります。

### 基本

```typescript
// すべてのプロパティをオプショナルに（Partial の実装）
type MyPartial<T> = {
  [K in keyof T]?: T[K];
};

// すべてのプロパティを読み取り専用に（Readonly の実装）
type MyReadonly<T> = {
  readonly [K in keyof T]: T[K];
};

// すべてのプロパティを nullable に
type Nullable<T> = {
  [K in keyof T]: T[K] | null;
};
```

### キーのリマッピング（as 句）

```typescript
// プロパティ名を変換
type Getters<T> = {
  [K in keyof T as `get${Capitalize<string & K>}`]: () => T[K];
};

interface User {
  name: string;
  age: number;
}

type UserGetters = Getters<User>;
// → { getName: () => string; getAge: () => number }

// 特定の型のプロパティだけ抽出
type OnlyStrings<T> = {
  [K in keyof T as T[K] extends string ? K : never]: T[K];
};

type StringProps = OnlyStrings<User>;
// → { name: string }（age は number なので除外）
```

---

## 3. テンプレートリテラル型

文字列リテラル型をテンプレートで組み合わせます。

```typescript
// 基本
type Greeting = `Hello, ${string}`;
const g1: Greeting = "Hello, World";   // OK
const g2: Greeting = "Goodbye, World"; // エラー

// ユニオン型との組み合わせ
type Color = "red" | "green" | "blue";
type Shade = "light" | "dark";
type ColorVariant = `${Shade}-${Color}`;
// → "light-red" | "light-green" | "light-blue" | "dark-red" | "dark-green" | "dark-blue"

// イベント名の型安全な定義
type EventName<T extends string> = `on${Capitalize<T>}`;

type MouseEvents = EventName<"click" | "hover" | "leave">;
// → "onClick" | "onHover" | "onLeave"
```

### 実践例: 型安全なイベントシステム

```typescript
type EventMap = {
  click: { x: number; y: number };
  focus: { target: string };
  submit: { data: Record<string, unknown> };
};

// イベント名からハンドラ名を自動生成
type EventHandlers = {
  [K in keyof EventMap as `on${Capitalize<string & K>}`]: (
    event: EventMap[K]
  ) => void;
};

// → {
//   onClick: (event: { x: number; y: number }) => void;
//   onFocus: (event: { target: string }) => void;
//   onSubmit: (event: { data: Record<string, unknown> }) => void;
// }
```

---

## 4. 再帰型（Recursive Types）

型が自分自身を参照する高度なパターンです。

```typescript
// JSON を表現する型
type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };

// ネストされたオブジェクトを再帰的に Readonly にする
type DeepReadonly<T> = {
  readonly [K in keyof T]: T[K] extends object
    ? T[K] extends Function
      ? T[K]
      : DeepReadonly<T[K]>
    : T[K];
};

interface Config {
  server: {
    host: string;
    port: number;
    ssl: {
      enabled: boolean;
      cert: string;
    };
  };
}

type ReadonlyConfig = DeepReadonly<Config>;
// server.ssl.enabled も readonly になる

// ネストされたオブジェクトのパスを型で表現
type Paths<T, Prefix extends string = ""> = {
  [K in keyof T & string]: T[K] extends object
    ? Paths<T[K], `${Prefix}${K}.`>
    : `${Prefix}${K}`;
}[keyof T & string];

type ConfigPaths = Paths<Config>;
// → "server.host" | "server.port" | "server.ssl.enabled" | "server.ssl.cert"
```

---

## 5. 型レベルのパターンマッチング

```typescript
// 文字列リテラル型のパース
type ParseRoute<T extends string> =
  T extends `${infer Start}/:${infer Param}/${infer Rest}`
    ? { param: Param } & ParseRoute<`/${Rest}`>
    : T extends `${infer Start}/:${infer Param}`
      ? { param: Param }
      : {};

type Route = ParseRoute<"/users/:userId/posts/:postId">;
// → { param: "userId" } & { param: "postId" }

// 配列の最初と残りを分割
type Head<T extends any[]> = T extends [infer H, ...any[]] ? H : never;
type Tail<T extends any[]> = T extends [any, ...infer Rest] ? Rest : never;

type H = Head<[1, 2, 3]>;  // 1
type T = Tail<[1, 2, 3]>;  // [2, 3]

// タプル型の長さを取得
type Length<T extends any[]> = T["length"];

type L = Length<[string, number, boolean]>;  // 3
```

---

## 6. 型安全なビルダーパターン

```typescript
// メソッドチェーンの型安全性を保証
type QueryBuilder<
  Selected extends string = never,
  HasWhere extends boolean = false,
  HasOrder extends boolean = false,
> = {
  select<T extends string>(
    column: T
  ): QueryBuilder<Selected | T, HasWhere, HasOrder>;

  where(
    condition: string
  ): HasWhere extends true
    ? never  // where の二重呼び出しを型で禁止
    : QueryBuilder<Selected, true, HasOrder>;

  orderBy(
    column: Selected  // select したカラムだけ指定可能
  ): QueryBuilder<Selected, HasWhere, true>;

  build(): string;
};

// 使用例（型が各ステップで正確に追跡される）
declare const query: QueryBuilder;

query
  .select("name")
  .select("age")
  .where("age > 20")
  .orderBy("name")   // OK: "name" は select 済み
  .build();

query
  .select("name")
  .orderBy("age")    // エラー: "age" は select されていない
  .build();
```

---

## 7. 型安全なイベントエミッター

```typescript
type EventMap = Record<string, any[]>;

class TypedEventEmitter<Events extends EventMap> {
  private handlers = new Map<keyof Events, Function[]>();

  on<K extends keyof Events>(
    event: K,
    handler: (...args: Events[K]) => void
  ): this {
    const existing = this.handlers.get(event) ?? [];
    existing.push(handler);
    this.handlers.set(event, existing);
    return this;
  }

  emit<K extends keyof Events>(event: K, ...args: Events[K]): void {
    const handlers = this.handlers.get(event) ?? [];
    handlers.forEach((handler) => handler(...args));
  }
}

// 型定義
interface AppEvents {
  login: [userId: string, timestamp: Date];
  logout: [userId: string];
  error: [error: Error, context: string];
}

const emitter = new TypedEventEmitter<AppEvents>();

// 型安全なイベントハンドリング
emitter.on("login", (userId, timestamp) => {
  // userId: string, timestamp: Date と自動推論
  console.log(`${userId} logged in at ${timestamp}`);
});

emitter.emit("login", "user123", new Date());     // OK
emitter.emit("login", 123, new Date());            // エラー: number は string に代入不可
emitter.emit("unknown", "data");                   // エラー: "unknown" はイベントに存在しない
```

---

## 8. 高度なジェネリクスの制約

```typescript
// 制約付きジェネリクス
type HasId = { id: number };
type HasName = { name: string };

function merge<T extends HasId, U extends HasName>(a: T, b: U): T & U {
  return { ...a, ...b };
}

// 条件付きの制約
type ConditionallyRequired<T, Condition extends boolean> =
  Condition extends true ? Required<T> : Partial<T>;

interface FormFields {
  name: string;
  email: string;
  phone: string;
}

// 送信時は全フィールド必須、下書き時は任意
type SubmitForm = ConditionallyRequired<FormFields, true>;   // Required<FormFields>
type DraftForm = ConditionallyRequired<FormFields, false>;   // Partial<FormFields>
```

---

## 9. 宣言のマージと拡張

```typescript
// モジュール拡張（既存ライブラリの型を拡張）
declare module "express" {
  interface Request {
    userId?: string;
    sessionId?: string;
  }
}

// グローバル型の拡張
declare global {
  interface Window {
    analytics: {
      track(event: string, data?: Record<string, unknown>): void;
    };
  }
}

// interface の宣言マージ
interface Config {
  database: string;
}

interface Config {
  port: number;
}

// 結果: Config は { database: string; port: number }
```

---

## 10. パフォーマンスを意識した型設計

### 避けるべきパターン

```typescript
// NG: 深すぎる再帰型（コンパイル速度低下）
type DeepNested<T, Depth extends number[]= []> =
  Depth["length"] extends 100 ? T : DeepNested<T[], [...Depth, 0]>;

// NG: 巨大なユニオン型
type HugeUnion = "a" | "b" | "c" | /* ...数百の要素 */;

// NG: 過度に複雑な条件型のネスト
type OverEngineered<T> =
  T extends A ? (T extends B ? (T extends C ? X : Y) : Z) : W;
```

### 推奨パターン

```typescript
// OK: 型の分割と再利用
type BaseUser = { id: number; name: string };
type WithEmail = { email: string };
type WithProfile = { bio: string; avatar: string };

type User = BaseUser & WithEmail;
type DetailedUser = User & WithProfile;

// OK: ブランド型で型安全性を高める（実行時コスト0）
type UserId = number & { readonly __brand: "UserId" };
type PostId = number & { readonly __brand: "PostId" };

function getUser(id: UserId): void { /* ... */ }
function getPost(id: PostId): void { /* ... */ }

const userId = 1 as UserId;
const postId = 2 as PostId;

getUser(userId);  // OK
getUser(postId);  // エラー: PostId は UserId に代入不可
```

---

## この章のまとめ

```
上級の型テクニック
├── 条件型 (Conditional Types)
│   ├── 基本の extends ? : 構文
│   ├── infer による型の抽出
│   └── 分配条件型
├── マップ型 (Mapped Types)
│   ├── プロパティの変換
│   └── キーのリマッピング (as)
├── テンプレートリテラル型
│   └── 文字列レベルの型操作
├── 再帰型
│   ├── DeepReadonly / DeepPartial
│   └── パス型の生成
├── 型レベルパターンマッチング
│   ├── 文字列パース
│   └── タプル操作
└── 実践パターン
    ├── 型安全なビルダー
    ├── 型安全なイベントエミッター
    └── ブランド型
```

### ベテランエンジニアが意識すべき3原則

1. **型は仕様書** - 型定義だけで API の使い方がわかるように設計する
2. **コンパイル速度とのバランス** - 過度に複雑な型はチームの生産性を下げる
3. **段階的な導入** - チーム全員が理解できない型は負債になる

---

> 対応するサンプルコード: `examples/05-generics/`, `examples/06-advanced-types/`
>
> 次のステップ: [移行ガイド - JS から TS への移行戦略](05-migration-tips.md)
