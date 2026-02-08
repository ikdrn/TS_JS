# 初級編 - 基本的な違いを学ぼう

> 対象: プログラミング初学者、ジュニアエンジニア
> 前提: 変数、関数、条件分岐の概念をなんとなく知っている

---

## 1. 変数と基本の型

### JavaScript

```javascript
// JS は型を書かない。何でも自由に代入できる。
let name = "田中";
let age = 25;
let isStudent = true;

// 途中で型が変わっても JS はエラーにしない
age = "二十五";  // 数値 → 文字列に変わった！（バグの原因に）
```

### TypeScript

```typescript
// TS は変数に「型」を明示できる
let name: string = "田中";
let age: number = 25;
let isStudent: boolean = true;

// 途中で型を変えるとエラーになる
age = "二十五";  // エラー: Type 'string' is not assignable to type 'number'
```

### TS の型推論 - 型を書かなくてもいい場合

```typescript
// 実は TS は代入値から型を推測してくれる（型推論）
let name = "田中";      // 自動的に string 型と判定
let age = 25;           // 自動的に number 型と判定
let isStudent = true;   // 自動的に boolean 型と判定

// 推論が働いているので、やはりこれはエラーになる
age = "二十五";  // エラー！ age は number 型と推論されている
```

> **ポイント**: TypeScript は「常に型を書く」わけではありません。
> 型推論が働くので、必要な場所だけ型を明示すれば OK です。

---

## 2. 基本の型一覧

| 型 | 説明 | 例 |
|----|------|-----|
| `string` | 文字列 | `"hello"`, `'world'`, `` `template` `` |
| `number` | 数値（整数・小数） | `42`, `3.14`, `-1` |
| `boolean` | 真偽値 | `true`, `false` |
| `null` | 値がないことを示す | `null` |
| `undefined` | 未定義 | `undefined` |
| `any` | 何でも入る（型チェック無効化） | 使用は避けるべき |
| `string[]` | 文字列の配列 | `["a", "b", "c"]` |
| `number[]` | 数値の配列 | `[1, 2, 3]` |

---

## 3. 関数の型定義

### JavaScript

```javascript
// 引数の型も戻り値の型も不明
function add(a, b) {
  return a + b;
}

add(1, 2);        // → 3（意図通り）
add("1", 2);      // → "12"（文字列結合になってしまう！）
add(true, false);  // → 1（暗黙の型変換で数値に…）
```

### TypeScript

```typescript
// 引数と戻り値の型を明示
function add(a: number, b: number): number {
  return a + b;
}

add(1, 2);        // → 3（OK）
add("1", 2);      // エラー: Argument of type 'string' is not assignable
add(true, false);  // エラー: Argument of type 'boolean' is not assignable
```

---

## 4. オプショナルパラメータとデフォルト値

### JavaScript

```javascript
// JS ではどの引数も省略可能（undefined になる）
function greet(name, greeting) {
  if (greeting) {
    return greeting + ", " + name + "!";
  }
  return "こんにちは, " + name + "!";
}

greet("田中");           // → "こんにちは, 田中!"
greet("田中", "おはよう"); // → "おはよう, 田中!"
```

### TypeScript

```typescript
// TS では ? をつけた引数だけが省略可能
function greet(name: string, greeting?: string): string {
  if (greeting) {
    return `${greeting}, ${name}!`;
  }
  return `こんにちは, ${name}!`;
}

greet("田中");              // → "こんにちは, 田中!"（OK）
greet("田中", "おはよう");   // → "おはよう, 田中!"（OK）
greet();                    // エラー: name は必須引数です
```

---

## 5. 配列

### JavaScript

```javascript
// JS の配列は何でも混ぜられる
const items = [1, "two", true, null];

// 意図しない混在がバグの原因に
const scores = [90, 85, "N/A", 78];
const total = scores.reduce((sum, s) => sum + s, 0);
// → "175N/A78" ← 文字列結合で壊れる！
```

### TypeScript

```typescript
// TS の配列は型が統一される
const items: number[] = [1, 2, 3];
items.push("four");  // エラー: string は number[] に入れられない

// 意図的に混在させたい場合は明示する
const mixed: (number | string)[] = [1, "two", 3];

// スコアの例: 安全に計算できる
const scores: number[] = [90, 85, 78];
const total = scores.reduce((sum, s) => sum + s, 0);
// → 253（確実に数値の加算になる）
```

---

## 6. オブジェクト

### JavaScript

```javascript
// JS のオブジェクトは自由に作れる
const user = {
  name: "田中",
  age: 25,
};

// 存在しないプロパティにアクセスしてもエラーにならない
console.log(user.email);  // → undefined（バグに気づけない）

// タイポも見逃す
console.log(user.naem);   // → undefined（name のタイポ）
```

### TypeScript

```typescript
// TS ではオブジェクトの形を定義できる
type User = {
  name: string;
  age: number;
  email?: string;  // ? はオプショナル（なくてもOK）
};

const user: User = {
  name: "田中",
  age: 25,
};

console.log(user.email);   // → undefined（でも型定義で許可済み）
console.log(user.naem);    // エラー: 'naem' は User に存在しません
//                  ^^^^     ← タイポを即座に検出！
```

---

## 7. 型エイリアス（type）

### 名前をつけて再利用する

```typescript
// 型に名前をつける
type UserID = number;
type UserName = string;

// 座標を表す型
type Point = {
  x: number;
  y: number;
};

// ユニオン型（複数の型のどれか）
type Status = "active" | "inactive" | "pending";

// 使用例
const userId: UserID = 123;
const point: Point = { x: 10, y: 20 };
const status: Status = "active";
const badStatus: Status = "deleted";  // エラー: "deleted" は許可されていない
```

---

## 8. JS にはない TS 固有のエラー検出

### 例1: 到達不能コードの検出

```typescript
function getValue(x: number): string {
  if (x > 0) {
    return "positive";
  } else if (x <= 0) {
    return "zero or negative";
  }
  return "unreachable";  // 警告: この行には到達しない
}
```

### 例2: Switch 文の網羅性チェック

```typescript
type Color = "red" | "green" | "blue";

function getColorCode(color: Color): string {
  switch (color) {
    case "red":
      return "#ff0000";
    case "green":
      return "#00ff00";
    // "blue" の case を書き忘れている
    // → TSがエラーで教えてくれる
  }
}
```

### 例3: null/undefined の安全なアクセス

```typescript
function getLength(text: string | null): number {
  // JS なら text.length で実行時エラーの危険
  // TS なら...
  return text.length;  // エラー: text は null かもしれない

  // 正しくは：
  if (text !== null) {
    return text.length;  // OK: null チェック後なので安全
  }
  return 0;
}
```

---

## 9. JS と TS の実行の流れ

```
【JavaScript の場合】

  hello.js  ──直接実行──→  Node.js / ブラウザ  ──→  結果
                          （エラーがあれば実行時にクラッシュ）


【TypeScript の場合】

  hello.ts  ──型チェック──→  ✅ OK ──コンパイル──→  hello.js ──実行──→  結果
              （tsc）        ❌ NG → エラー表示
                             （実行前にミスを発見）
```

**TS のコンパイルは「安全検査」のようなもの**です。
工場の出荷前検査のように、問題のあるコードは実行前に止めてくれます。

---

## 10. この章のまとめ

| 機能 | JavaScript | TypeScript |
|------|-----------|------------|
| 変数宣言 | `let x = 1` | `let x: number = 1` |
| 関数定義 | `function f(a, b)` | `function f(a: number, b: number): number` |
| 配列 | `[1, "two", true]`（混在OK） | `number[]`（型統一） |
| オブジェクト | 自由な構造 | `type` で形を定義 |
| エラー発見 | 実行時 | コーディング時 |

### 覚えておくべき3つのこと

1. **型を書くのは難しくない** - 変数名の後に `: 型名` を書くだけ
2. **型推論があるので全部書く必要はない** - TS が自動で推測してくれる
3. **型はミスを防ぐ安全装置** - 実行前にバグを見つけてくれる

---

> 対応するサンプルコード: `examples/01-basics/`, `examples/02-functions/`
>
> 次のステップ: [中級編 - 実務で使える型の活用](03-intermediate.md)
