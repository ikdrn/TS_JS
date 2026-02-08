// =============================================
// TypeScript クラス編
// =============================================

// --- 基本的なクラス（アクセス修飾子付き） ---
class Animal {
  public name: string; // public: どこからでもアクセス可能
  private sound: string; // private: クラス内部からのみ
  protected readonly species: string; // protected: 子クラスからもアクセス可能、readonly: 変更不可

  constructor(name: string, sound: string, species: string) {
    this.name = name;
    this.sound = sound;
    this.species = species;
  }

  speak(): string {
    return `${this.name} says ${this.sound}`;
  }
}

const dog = new Animal("ポチ", "ワン", "犬");
console.log(dog.speak());
console.log(dog.name); // OK: public
// dog.sound;    // コンパイルエラー: private プロパティ
// dog.species;  // コンパイルエラー: protected プロパティ

// --- コンストラクタの省略記法 ---
class Point {
  // コンストラクタ引数にアクセス修飾子をつけると自動的にプロパティになる
  constructor(
    public x: number,
    public y: number
  ) {}

  distanceTo(other: Point): number {
    return Math.sqrt((this.x - other.x) ** 2 + (this.y - other.y) ** 2);
  }
}

const p1 = new Point(0, 0);
const p2 = new Point(3, 4);
console.log(`距離: ${p1.distanceTo(p2)}`); // → 5

// --- interface の実装（implements） ---
interface Serializable {
  serialize(): string;
}

interface Printable {
  print(): void;
}

class Document implements Serializable, Printable {
  constructor(
    private title: string,
    private content: string
  ) {}

  serialize(): string {
    return JSON.stringify({ title: this.title, content: this.content });
  }

  print(): void {
    console.log(`[${this.title}]\n${this.content}`);
  }
}

const doc = new Document("報告書", "本日の売上は...");
doc.print();
console.log("シリアライズ:", doc.serialize());

// --- 継承と型 ---
class Dog extends Animal {
  constructor(
    name: string,
    private breed: string
  ) {
    super(name, "ワン", "犬");
  }

  fetch(item: string): string {
    return `${this.name} fetched the ${item}!`;
  }

  getInfo(): string {
    // this.species は protected なので子クラスからアクセスOK
    return `${this.name} は ${this.species} (${this.breed})`;
  }
}

const shiba = new Dog("コタロウ", "柴犬");
console.log(shiba.speak());
console.log(shiba.fetch("ボール"));
console.log(shiba.getInfo());

// --- 抽象クラス ---
abstract class Shape {
  abstract area(): number;
  abstract perimeter(): number;

  // 具象メソッドも持てる
  describe(): string {
    return `面積: ${this.area().toFixed(2)}, 周囲長: ${this.perimeter().toFixed(2)}`;
  }
}

class Circle extends Shape {
  constructor(private radius: number) {
    super();
  }

  area(): number {
    return Math.PI * this.radius ** 2;
  }

  perimeter(): number {
    return 2 * Math.PI * this.radius;
  }
}

class Rectangle extends Shape {
  constructor(
    private width: number,
    private height: number
  ) {
    super();
  }

  area(): number {
    return this.width * this.height;
  }

  perimeter(): number {
    return 2 * (this.width + this.height);
  }
}

// const shape = new Shape();  // コンパイルエラー: 抽象クラスはインスタンス化できない

const circle = new Circle(5);
const rect = new Rectangle(3, 4);

console.log(`円: ${circle.describe()}`);
console.log(`長方形: ${rect.describe()}`);

// 多態性: Shape 型の配列に異なるサブクラスを格納
const shapes: Shape[] = [circle, rect, new Circle(10)];
shapes.forEach((s) => console.log(s.describe()));
