// =============================================
// TypeScript ジェネリクス編（TS 固有の機能）
// =============================================

// --- 1. ジェネリクスの基本 ---
// T は「型の変数」。呼び出し時に具体的な型に置き換わる。

// ジェネリクスなし：any を使うと型安全性が失われる
function firstItemUnsafe(arr: any[]): any {
  return arr[0];
}

// ジェネリクスあり：型が保たれる
function firstItem<T>(arr: T[]): T | undefined {
  return arr[0];
}

const num = firstItem([1, 2, 3]); // num: number | undefined
const str = firstItem(["a", "b"]); // str: string | undefined
console.log("最初の数値:", num);
console.log("最初の文字:", str);

// --- 2. 複数の型パラメータ ---
function pair<A, B>(first: A, second: B): [A, B] {
  return [first, second];
}

const p1 = pair("hello", 42); // [string, number]
const p2 = pair(true, [1, 2]); // [boolean, number[]]
console.log("ペア1:", p1);
console.log("ペア2:", p2);

// --- 3. ジェネリクスの制約（extends） ---
// T は { length: number } を持つ型に制限
function logLength<T extends { length: number }>(item: T): void {
  console.log(`長さ: ${item.length}`);
}

logLength("hello"); // OK: string は length を持つ
logLength([1, 2, 3]); // OK: 配列は length を持つ
// logLength(42);      // コンパイルエラー: number は length を持たない

// --- 4. ジェネリクスとインターフェース ---
interface ApiResponse<T> {
  status: number;
  data: T;
  message: string;
  timestamp: Date;
}

interface User {
  id: number;
  name: string;
  email: string;
}

interface Product {
  id: string;
  name: string;
  price: number;
}

// 同じ ApiResponse 型を異なるデータ型で使い回す
function createResponse<T>(data: T, status: number = 200): ApiResponse<T> {
  return {
    status,
    data,
    message: status === 200 ? "Success" : "Error",
    timestamp: new Date(),
  };
}

const userResponse: ApiResponse<User> = createResponse({
  id: 1,
  name: "田中",
  email: "tanaka@example.com",
});
console.log("ユーザーレスポンス:", userResponse);

const productResponse: ApiResponse<Product[]> = createResponse([
  { id: "p1", name: "ノートPC", price: 150000 },
  { id: "p2", name: "マウス", price: 3000 },
]);
console.log("商品レスポンス:", productResponse);

// --- 5. ジェネリクスとクラス ---
class Stack<T> {
  private items: T[] = [];

  push(item: T): void {
    this.items.push(item);
  }

  pop(): T | undefined {
    return this.items.pop();
  }

  peek(): T | undefined {
    return this.items[this.items.length - 1];
  }

  isEmpty(): boolean {
    return this.items.length === 0;
  }

  size(): number {
    return this.items.length;
  }
}

const numberStack = new Stack<number>();
numberStack.push(1);
numberStack.push(2);
numberStack.push(3);
// numberStack.push("4");  // コンパイルエラー: string は number に代入不可
console.log("Stack peek:", numberStack.peek()); // → 3
console.log("Stack pop:", numberStack.pop()); // → 3
console.log("Stack size:", numberStack.size()); // → 2

// --- 6. keyof とジェネリクスの組み合わせ ---
function getProperty<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}

const user: User = { id: 1, name: "田中", email: "tanaka@example.com" };
const userName = getProperty(user, "name"); // 型: string
const userId = getProperty(user, "id"); // 型: number
// getProperty(user, "phone");  // コンパイルエラー: "phone" は User のキーではない

console.log("名前:", userName);
console.log("ID:", userId);

// --- 7. ジェネリクスのデフォルト型 ---
interface PaginatedResponse<T, Meta = { page: number; total: number }> {
  items: T[];
  meta: Meta;
}

// デフォルトの Meta を使用
const response1: PaginatedResponse<User> = {
  items: [{ id: 1, name: "田中", email: "t@example.com" }],
  meta: { page: 1, total: 100 },
};

// カスタム Meta を指定
const response2: PaginatedResponse<Product, { cursor: string }> = {
  items: [{ id: "p1", name: "PC", price: 150000 }],
  meta: { cursor: "abc123" },
};

console.log("ページネーション1:", response1);
console.log("ページネーション2:", response2);

// --- 8. ジェネリクスと型ガードの組み合わせ ---
type Result<T, E = Error> =
  | { ok: true; value: T }
  | { ok: false; error: E };

function divide(a: number, b: number): Result<number, string> {
  if (b === 0) {
    return { ok: false, error: "ゼロ除算エラー" };
  }
  return { ok: true, value: a / b };
}

const result = divide(10, 3);
if (result.ok) {
  console.log("結果:", result.value.toFixed(4)); // value: number
} else {
  console.log("エラー:", result.error.toUpperCase()); // error: string
}
