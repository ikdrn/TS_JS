# 中級編 - 実務で使える型の活用

> 対象: 実務経験1〜3年のエンジニア
> 前提: JS の基礎知識、TS の基本的な型注釈を理解している

---

## 1. interface vs type

TypeScript にはオブジェクトの形を定義する方法が2つあります。

### interface

```typescript
interface User {
  id: number;
  name: string;
  email: string;
}

// interface は拡張（extends）ができる
interface AdminUser extends User {
  role: "admin";
  permissions: string[];
}
```

### type

```typescript
type User = {
  id: number;
  name: string;
  email: string;
};

// type は交差型（&）で合成する
type AdminUser = User & {
  role: "admin";
  permissions: string[];
};
```

### どちらを使うべきか？

| 観点 | interface | type |
|------|-----------|------|
| オブジェクトの型定義 | OK | OK |
| extends（継承） | OK | & で代替 |
| implements（クラス実装） | OK | OK |
| ユニオン型 | 不可 | OK |
| プリミティブ型のエイリアス | 不可 | OK |
| 宣言のマージ | OK（同名で自動合体） | 不可 |

**実務での使い分け指針**:
- **interface**: オブジェクトの形を定義するとき（API レスポンス、Props など）
- **type**: ユニオン型、交差型、プリミティブ型のエイリアスなど

```typescript
// interface が向いている例
interface ApiResponse {
  status: number;
  data: unknown;
  message: string;
}

// type が向いている例
type HttpMethod = "GET" | "POST" | "PUT" | "DELETE";
type Result<T> = { ok: true; value: T } | { ok: false; error: string };
```

---

## 2. ユニオン型とリテラル型

### ユニオン型 - 「AまたはB」

```typescript
// 文字列または数値を受け取る
function formatId(id: string | number): string {
  if (typeof id === "string") {
    return id.toUpperCase();  // string のメソッドが使える
  }
  return id.toFixed(0);       // number のメソッドが使える
}

formatId("abc");  // → "ABC"
formatId(123);    // → "123"
formatId(true);   // エラー: boolean は許可されていない
```

### リテラル型 - 特定の値だけを許可

```typescript
// 特定の文字列だけを許可する
type Direction = "north" | "south" | "east" | "west";

function move(direction: Direction): void {
  console.log(`Moving ${direction}`);
}

move("north");     // OK
move("northeast"); // エラー: "northeast" は Direction に含まれない
```

### 判別付きユニオン（Discriminated Unions）

```typescript
// 共通のプロパティ（kind）で型を区別する
type Shape =
  | { kind: "circle"; radius: number }
  | { kind: "rectangle"; width: number; height: number }
  | { kind: "triangle"; base: number; height: number };

function calculateArea(shape: Shape): number {
  switch (shape.kind) {
    case "circle":
      // TS は shape が circle であることを知っている
      return Math.PI * shape.radius ** 2;
    case "rectangle":
      // TS は shape が rectangle であることを知っている
      return shape.width * shape.height;
    case "triangle":
      return (shape.base * shape.height) / 2;
  }
}
```

---

## 3. ジェネリクス入門

ジェネリクスは「型の変数」です。関数を柔軟かつ安全に再利用できます。

### ジェネリクスなし（問題のあるコード）

```typescript
// any を使うと型安全性が失われる
function getFirst(arr: any[]): any {
  return arr[0];
}

const num = getFirst([1, 2, 3]);     // num の型: any（number であるべき）
const str = getFirst(["a", "b"]);    // str の型: any（string であるべき）
```

### ジェネリクスあり

```typescript
// T は「型の変数」。呼び出し時に実際の型に置き換わる
function getFirst<T>(arr: T[]): T {
  return arr[0];
}

const num = getFirst([1, 2, 3]);     // num の型: number（正しい！）
const str = getFirst(["a", "b"]);    // str の型: string（正しい！）
```

### よく使うジェネリクスのパターン

```typescript
// パターン1: API レスポンスの汎用型
interface ApiResponse<T> {
  status: number;
  data: T;
  timestamp: Date;
}

// 使用時に T の具体的な型を指定
type UserResponse = ApiResponse<User>;
type ProductResponse = ApiResponse<Product[]>;

// パターン2: キーでオブジェクトの値を取得
function getProperty<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}

const user = { name: "田中", age: 25 };
const name = getProperty(user, "name");  // 型: string
const age = getProperty(user, "age");    // 型: number
getProperty(user, "email");              // エラー: "email" は存在しない
```

---

## 4. 型ガード

「型ガード」とは、条件分岐で型を絞り込む手法です。

### typeof による型ガード

```typescript
function processValue(value: string | number | boolean): string {
  if (typeof value === "string") {
    // ここでは value は string 型
    return value.toUpperCase();
  }
  if (typeof value === "number") {
    // ここでは value は number 型
    return value.toFixed(2);
  }
  // ここでは value は boolean 型
  return value ? "Yes" : "No";
}
```

### in 演算子による型ガード

```typescript
interface Dog {
  bark(): void;
  breed: string;
}

interface Cat {
  meow(): void;
  color: string;
}

function makeSound(animal: Dog | Cat): void {
  if ("bark" in animal) {
    // ここでは animal は Dog 型
    animal.bark();
  } else {
    // ここでは animal は Cat 型
    animal.meow();
  }
}
```

### カスタム型ガード（ユーザー定義型ガード）

```typescript
interface Fish {
  swim(): void;
}

interface Bird {
  fly(): void;
}

// 戻り値の型が「animal is Fish」という型述語
function isFish(animal: Fish | Bird): animal is Fish {
  return (animal as Fish).swim !== undefined;
}

function move(animal: Fish | Bird): void {
  if (isFish(animal)) {
    animal.swim();  // Fish 型として扱える
  } else {
    animal.fly();   // Bird 型として扱える
  }
}
```

---

## 5. ユーティリティ型

TypeScript が標準で提供する便利な型変換ツールです。

### よく使うユーティリティ型

```typescript
interface User {
  id: number;
  name: string;
  email: string;
  age: number;
}

// Partial<T> - すべてのプロパティをオプショナルに
type UserUpdate = Partial<User>;
// → { id?: number; name?: string; email?: string; age?: number }

// Required<T> - すべてのプロパティを必須に
type StrictUser = Required<User>;

// Pick<T, K> - 指定したプロパティだけ抜き出す
type UserPreview = Pick<User, "id" | "name">;
// → { id: number; name: string }

// Omit<T, K> - 指定したプロパティを除外
type UserWithoutEmail = Omit<User, "email">;
// → { id: number; name: string; age: number }

// Record<K, V> - キーと値の型を指定した辞書型
type UserRoles = Record<string, "admin" | "user" | "guest">;
// → { [key: string]: "admin" | "user" | "guest" }

// Readonly<T> - すべてのプロパティを読み取り専用に
type ReadonlyUser = Readonly<User>;
const user: ReadonlyUser = { id: 1, name: "田中", email: "t@example.com", age: 25 };
user.name = "佐藤";  // エラー: readonly プロパティには代入できない
```

### 実務での活用例

```typescript
// API の更新リクエスト: id は変更不可、他はオプショナル
type UpdateUserRequest = Partial<Omit<User, "id">> & { id: number };

// フォームの入力状態
type FormState<T> = {
  values: T;
  errors: Partial<Record<keyof T, string>>;
  touched: Partial<Record<keyof T, boolean>>;
};

type UserForm = FormState<User>;
```

---

## 6. 列挙型 (enum) と代替パターン

### enum

```typescript
enum Status {
  Active = "ACTIVE",
  Inactive = "INACTIVE",
  Pending = "PENDING",
}

function isActive(status: Status): boolean {
  return status === Status.Active;
}

isActive(Status.Active);    // OK
isActive("ACTIVE");         // エラー: string は Status に代入できない
```

### ユニオン型による代替（推奨）

```typescript
// enum の代わりにユニオン型を使うパターン（近年はこちらが主流）
type Status = "ACTIVE" | "INACTIVE" | "PENDING";

function isActive(status: Status): boolean {
  return status === "ACTIVE";
}

isActive("ACTIVE");   // OK
isActive("DELETED");  // エラー: "DELETED" は Status に含まれない
```

### as const による定数オブジェクト

```typescript
// as const で変更不可のオブジェクトとして定義
const STATUS = {
  Active: "ACTIVE",
  Inactive: "INACTIVE",
  Pending: "PENDING",
} as const;

// 値のユニオン型を自動生成
type Status = (typeof STATUS)[keyof typeof STATUS];
// → "ACTIVE" | "INACTIVE" | "PENDING"
```

---

## 7. 非同期処理の型

### Promise の型定義

```typescript
// 戻り値が Promise<User> であることを明示
async function fetchUser(id: number): Promise<User> {
  const response = await fetch(`/api/users/${id}`);
  const data: User = await response.json();
  return data;
}

// 使用側も型が効く
const user = await fetchUser(1);  // user の型: User
console.log(user.name);           // OK
console.log(user.phone);          // エラー: User に phone はない
```

### エラーハンドリングの型安全なパターン

```typescript
// Result 型パターン
type Result<T, E = Error> =
  | { ok: true; value: T }
  | { ok: false; error: E };

async function fetchUser(id: number): Promise<Result<User>> {
  try {
    const response = await fetch(`/api/users/${id}`);
    if (!response.ok) {
      return { ok: false, error: new Error(`HTTP ${response.status}`) };
    }
    const data: User = await response.json();
    return { ok: true, value: data };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e : new Error(String(e)) };
  }
}

// 使用側
const result = await fetchUser(1);
if (result.ok) {
  console.log(result.value.name);  // 安全にアクセスできる
} else {
  console.error(result.error.message);
}
```

---

## 8. クラスと TypeScript

### JavaScript のクラス

```javascript
class Animal {
  constructor(name, sound) {
    this.name = name;
    this.sound = sound;
  }

  speak() {
    return `${this.name} says ${this.sound}`;
  }
}
```

### TypeScript のクラス

```typescript
class Animal {
  // プロパティの型を宣言
  name: string;
  private sound: string;          // private: クラス外からアクセス不可
  readonly createdAt: Date;       // readonly: 変更不可

  constructor(name: string, sound: string) {
    this.name = name;
    this.sound = sound;
    this.createdAt = new Date();
  }

  speak(): string {
    return `${this.name} says ${this.sound}`;
  }
}

const dog = new Animal("Pochi", "Woof");
dog.name;      // OK
dog.sound;     // エラー: private プロパティにはアクセスできない
dog.createdAt = new Date();  // エラー: readonly は変更不可
```

### interface を実装するクラス

```typescript
interface Serializable {
  serialize(): string;
  deserialize(data: string): void;
}

interface Printable {
  print(): void;
}

// 複数の interface を実装
class Document implements Serializable, Printable {
  constructor(private content: string) {}

  serialize(): string {
    return JSON.stringify({ content: this.content });
  }

  deserialize(data: string): void {
    this.content = JSON.parse(data).content;
  }

  print(): void {
    console.log(this.content);
  }
}
```

---

## 9. この章のまとめ

```
初級の知識
  ├─ 基本の型注釈
  └─ 関数の型定義
      ↓
中級で学んだこと
  ├─ interface vs type の使い分け
  ├─ ユニオン型・リテラル型
  ├─ ジェネリクスの基本
  ├─ 型ガードによる型の絞り込み
  ├─ ユーティリティ型 (Partial, Pick, Omit...)
  ├─ enum とその代替パターン
  ├─ 非同期処理の型定義
  └─ クラスの型付け
      ↓
上級編へ...
```

### 中級エンジニアが押さえるべき3原則

1. **any を避ける** - `any` は型チェックの穴。`unknown` や適切な型を使う
2. **型を小さく保つ** - 巨大な型を作るより、小さな型を組み合わせる
3. **既存の型を活用する** - ユーティリティ型を使って重複を減らす

---

> 対応するサンプルコード: `examples/03-objects-and-interfaces/`, `examples/04-classes/`
>
> 次のステップ: [上級編 - 型レベルプログラミング](04-advanced.md)
