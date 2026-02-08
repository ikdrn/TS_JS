// =============================================
// JavaScript 基本編 - 変数と型
// =============================================

// --- 変数宣言 ---
// JS は型を指定しない。値を代入するだけ。
let userName = "田中太郎";
let age = 25;
let isStudent = true;

console.log(`名前: ${userName}, 年齢: ${age}, 学生: ${isStudent}`);

// --- JS の「自由さ」が招く問題 ---
// 途中で型が変わってもエラーにならない
age = "二十五"; // 数値 → 文字列に変わってしまう
console.log(`年齢 + 1 = ${age + 1}`); // → "二十五1"（文字列結合になる！）

// --- 配列 ---
// JS の配列は異なる型を混在できる
const mixedArray = [1, "two", true, null, { key: "value" }];
console.log("混在配列:", mixedArray);

// 数値だけの配列のつもりが...
const scores = [90, 85, "N/A", 78];
const total = scores.reduce((sum, s) => sum + s, 0);
console.log(`合計点: ${total}`); // → "175N/A78"（意図しない結果）

// --- オブジェクト ---
const user = {
  name: "田中",
  age: 25,
};

// 存在しないプロパティにアクセスしてもエラーにならない
console.log(`メール: ${user.email}`); // → undefined
console.log(`名前（タイポ）: ${user.naem}`); // → undefined（バグに気づけない）

// --- typeof で型を確認 ---
console.log("\n--- typeof の結果 ---");
console.log(`typeof "hello" = ${typeof "hello"}`); // "string"
console.log(`typeof 42 = ${typeof 42}`); // "number"
console.log(`typeof true = ${typeof true}`); // "boolean"
console.log(`typeof undefined = ${typeof undefined}`); // "undefined"
console.log(`typeof null = ${typeof null}`); // "object"（JS の有名なバグ）
console.log(`typeof [] = ${typeof []}`); // "object"（配列も object）
