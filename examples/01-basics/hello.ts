// =============================================
// TypeScript 基本編 - 変数と型
// =============================================

// --- 変数宣言（型注釈あり） ---
// 変数名の後に `: 型` を書くことで型を指定する
let userName: string = "田中太郎";
let age: number = 25;
let isStudent: boolean = true;

console.log(`名前: ${userName}, 年齢: ${age}, 学生: ${isStudent}`);

// --- 型推論 ---
// 代入値から型を自動推測してくれるので、明示しなくてもOK
let city = "東京"; // 自動的に string 型と推論
let score = 100; // 自動的に number 型と推論

// --- TS の型安全性 ---
// 途中で型を変えようとするとエラーになる
// age = "二十五";  // コンパイルエラー: Type 'string' is not assignable to type 'number'

// --- 配列（型を統一） ---
const numbers: number[] = [90, 85, 78];
// numbers.push("N/A");  // コンパイルエラー: Argument of type 'string' is not assignable

const total = numbers.reduce((sum, s) => sum + s, 0);
console.log(`合計点: ${total}`); // → 253（確実に数値の加算）

// --- オブジェクト（型を定義） ---
type User = {
  name: string;
  age: number;
  email?: string; // ? はオプショナル（なくてもOK）
};

const user: User = {
  name: "田中",
  age: 25,
};

console.log(`メール: ${user.email}`); // → undefined（でも型定義で許可済み）
// console.log(user.naem);  // コンパイルエラー: Property 'naem' does not exist on type 'User'

// --- リテラル型 ---
// 特定の値のみ許可する
type Season = "spring" | "summer" | "autumn" | "winter";

const currentSeason: Season = "summer";
// const badSeason: Season = "rainy";  // コンパイルエラー: "rainy" は Season に含まれない

console.log(`現在の季節: ${currentSeason}`);

// --- null / undefined の安全な扱い ---
function getLength(text: string | null): number {
  // text.length;  // コンパイルエラー: text は null かもしれない
  if (text === null) {
    return 0;
  }
  return text.length; // null チェック後なので安全にアクセスできる
}

console.log(`"hello" の長さ: ${getLength("hello")}`); // → 5
console.log(`null の長さ: ${getLength(null)}`); // → 0
