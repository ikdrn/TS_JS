// =============================================
// JavaScript クラス編
// =============================================

// --- 基本的なクラス ---
class Animal {
  constructor(name, sound) {
    this.name = name;
    this.sound = sound;
  }

  speak() {
    return `${this.name} says ${this.sound}`;
  }
}

const dog = new Animal("ポチ", "ワン");
console.log(dog.speak()); // → "ポチ says ワン"

// プロパティに自由にアクセス・変更できてしまう
console.log(dog.sound); // private であるべきだが、外部からアクセス可能
dog.sound = "ニャー"; // 犬の鳴き声が猫に変わってしまう
console.log(dog.speak()); // → "ポチ says ニャー"

// --- 継承 ---
class Dog extends Animal {
  constructor(name, breed) {
    super(name, "ワン");
    this.breed = breed;
  }

  fetch(item) {
    return `${this.name} fetched the ${item}!`;
  }
}

const shiba = new Dog("コタロウ", "柴犬");
console.log(shiba.speak());
console.log(shiba.fetch("ボール"));
console.log(`犬種: ${shiba.breed}`);

// --- カプセル化の限界 ---
// JS の # プライベートフィールド（ES2022+）
class BankAccount {
  #balance;

  constructor(initialBalance) {
    this.#balance = initialBalance;
    this.owner = "名無し"; // public（意図せず外部公開）
  }

  deposit(amount) {
    if (amount <= 0) {
      throw new Error("正の金額を指定してください");
    }
    this.#balance += amount;
  }

  getBalance() {
    return this.#balance;
  }
}

const account = new BankAccount(1000);
account.deposit(500);
console.log(`残高: ${account.getBalance()}`); // → 1500
// console.log(account.#balance);  // SyntaxError: プライベートフィールド

// --- 静的メソッド ---
class MathUtils {
  static add(a, b) {
    return a + b;
  }

  static multiply(a, b) {
    return a * b;
  }
}

console.log("MathUtils.add(2, 3) =", MathUtils.add(2, 3));
console.log("MathUtils.multiply(2, 3) =", MathUtils.multiply(2, 3));
