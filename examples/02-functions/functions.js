// =============================================
// JavaScript 関数編
// =============================================

// --- 基本的な関数 ---
// 引数の型も戻り値の型も不明
function add(a, b) {
  return a + b;
}

console.log("add(1, 2) =", add(1, 2)); // → 3
console.log('add("1", 2) =', add("1", 2)); // → "12"（文字列結合！）
console.log("add(true, false) =", add(true, false)); // → 1（暗黙の型変換！）

// --- オプショナルな引数 ---
function greet(name, greeting) {
  if (greeting) {
    return `${greeting}, ${name}!`;
  }
  return `こんにちは, ${name}!`;
}

console.log(greet("田中")); // → "こんにちは, 田中!"
console.log(greet("田中", "おはよう")); // → "おはよう, 田中!"
console.log(greet()); // → "こんにちは, undefined!"（引数忘れに気づけない）

// --- コールバック関数 ---
function processArray(arr, callback) {
  return arr.map(callback);
}

const numbers = [1, 2, 3, 4, 5];
const doubled = processArray(numbers, (n) => n * 2);
console.log("2倍:", doubled); // → [2, 4, 6, 8, 10]

// コールバックの戻り値が意図しない型でもエラーにならない
const oops = processArray(numbers, (n) => String(n));
console.log("文字列化:", oops); // → ["1", "2", "3", "4", "5"]
// 後続処理で数値として使おうとするとバグに...

// --- アロー関数 ---
const multiply = (a, b) => a * b;
const square = (x) => x * x;

console.log("multiply(3, 4) =", multiply(3, 4));
console.log("square(5) =", square(5));

// --- デフォルト引数 ---
function createConfig(host, port, secure) {
  return {
    host: host || "localhost",
    port: port || 3000,
    secure: secure !== undefined ? secure : false,
  };
}

console.log("デフォルト設定:", createConfig());
console.log("カスタム設定:", createConfig("example.com", 8080, true));
// port に 0 を渡すと || で falsy になり 3000 になるバグ！
console.log("port=0 の場合:", createConfig("localhost", 0, false));
