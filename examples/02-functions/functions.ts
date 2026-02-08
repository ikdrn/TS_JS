// =============================================
// TypeScript 関数編
// =============================================

// --- 基本的な関数（引数と戻り値に型を指定） ---
function add(a: number, b: number): number {
  return a + b;
}

console.log("add(1, 2) =", add(1, 2)); // → 3
// add("1", 2);       // コンパイルエラー: string は number に代入不可
// add(true, false);   // コンパイルエラー: boolean は number に代入不可

// --- オプショナルな引数（? で明示） ---
function greet(name: string, greeting?: string): string {
  if (greeting) {
    return `${greeting}, ${name}!`;
  }
  return `こんにちは, ${name}!`;
}

console.log(greet("田中")); // → "こんにちは, 田中!"
console.log(greet("田中", "おはよう")); // → "おはよう, 田中!"
// greet();  // コンパイルエラー: name は必須引数

// --- コールバック関数（型を明示） ---
function processArray<T, U>(arr: T[], callback: (item: T) => U): U[] {
  return arr.map(callback);
}

const numbers: number[] = [1, 2, 3, 4, 5];
const doubled = processArray(numbers, (n) => n * 2);
// doubled の型: number[]（自動推論）
console.log("2倍:", doubled);

const strings = processArray(numbers, (n) => String(n));
// strings の型: string[]（自動推論）
console.log("文字列化:", strings);

// --- アロー関数（型注釈付き） ---
const multiply = (a: number, b: number): number => a * b;
const square = (x: number): number => x * x;

console.log("multiply(3, 4) =", multiply(3, 4));
console.log("square(5) =", square(5));

// --- 関数型の定義 ---
// 関数の型を別途定義できる
type MathOperation = (a: number, b: number) => number;

const subtract: MathOperation = (a, b) => a - b;
const divide: MathOperation = (a, b) => a / b;

console.log("subtract(10, 3) =", subtract(10, 3));
console.log("divide(10, 3) =", divide(10, 3));

// --- デフォルト引数（型安全） ---
interface ServerConfig {
  host: string;
  port: number;
  secure: boolean;
}

function createConfig(
  host: string = "localhost",
  port: number = 3000,
  secure: boolean = false
): ServerConfig {
  return { host, port, secure };
}

console.log("デフォルト設定:", createConfig());
console.log("カスタム設定:", createConfig("example.com", 8080, true));
// port に 0 を渡しても正しく動作する（デフォルト引数は undefined のときだけ適用）
console.log("port=0 の場合:", createConfig("localhost", 0, false));

// --- オーバーロード ---
// 同じ関数名で異なる引数パターンを定義
function format(value: string): string;
function format(value: number): string;
function format(value: string | number): string {
  if (typeof value === "string") {
    return value.toUpperCase();
  }
  return value.toFixed(2);
}

console.log('format("hello") =', format("hello")); // → "HELLO"
console.log("format(3.14159) =", format(3.14159)); // → "3.14"
