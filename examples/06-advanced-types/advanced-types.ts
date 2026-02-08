// =============================================
// TypeScript 高度な型編（TS 固有の機能）
// =============================================

// --- 1. 条件型（Conditional Types） ---

// T が string なら "yes"、そうでなければ "no"
type IsString<T> = T extends string ? "yes" : "no";

type Test1 = IsString<string>; // "yes"
type Test2 = IsString<number>; // "no"
type Test3 = IsString<"hello">; // "yes"

// 実用例: 配列の要素の型を取り出す
type ElementType<T> = T extends (infer U)[] ? U : T;

type A = ElementType<string[]>; // string
type B = ElementType<number[]>; // number
type C = ElementType<boolean>; // boolean（配列でないのでそのまま）

// --- 2. マップ型（Mapped Types） ---

interface User {
  id: number;
  name: string;
  email: string;
  age: number;
}

// 全プロパティをオプショナルに（Partial の自作版）
type MyPartial<T> = {
  [K in keyof T]?: T[K];
};

// 全プロパティを読み取り専用に（Readonly の自作版）
type MyReadonly<T> = {
  readonly [K in keyof T]: T[K];
};

// 全プロパティを nullable に
type Nullable<T> = {
  [K in keyof T]: T[K] | null;
};

type NullableUser = Nullable<User>;
// → { id: number | null; name: string | null; email: string | null; age: number | null }

// --- 3. テンプレートリテラル型 ---

type Color = "red" | "green" | "blue";
type Size = "sm" | "md" | "lg";

// 組み合わせを自動生成
type CssClass = `${Size}-${Color}`;
// → "sm-red" | "sm-green" | "sm-blue" | "md-red" | "md-green" | "md-blue" | "lg-red" | "lg-green" | "lg-blue"

// イベントハンドラ名の自動生成
type EventName = "click" | "focus" | "blur";
type HandlerName = `on${Capitalize<EventName>}`;
// → "onClick" | "onFocus" | "onBlur"

// --- 4. キーのリマッピング ---

// Getter メソッド名を自動生成
type Getters<T> = {
  [K in keyof T as `get${Capitalize<string & K>}`]: () => T[K];
};

type UserGetters = Getters<User>;
// → { getId: () => number; getName: () => string; getEmail: () => string; getAge: () => number }

// 特定の型のプロパティだけ抽出
type StringProperties<T> = {
  [K in keyof T as T[K] extends string ? K : never]: T[K];
};

type UserStrings = StringProperties<User>;
// → { name: string; email: string }

// --- 5. 判別付きユニオンと網羅性チェック ---

type Shape =
  | { kind: "circle"; radius: number }
  | { kind: "rectangle"; width: number; height: number }
  | { kind: "triangle"; base: number; height: number };

// never 型を使った網羅性チェック
function assertNever(value: never): never {
  throw new Error(`Unexpected value: ${value}`);
}

function calculateArea(shape: Shape): number {
  switch (shape.kind) {
    case "circle":
      return Math.PI * shape.radius ** 2;
    case "rectangle":
      return shape.width * shape.height;
    case "triangle":
      return (shape.base * shape.height) / 2;
    default:
      // すべてのケースが処理されていれば、ここには到達しない
      return assertNever(shape);
  }
}

console.log("円の面積:", calculateArea({ kind: "circle", radius: 5 }));
console.log(
  "長方形の面積:",
  calculateArea({ kind: "rectangle", width: 3, height: 4 })
);
console.log(
  "三角形の面積:",
  calculateArea({ kind: "triangle", base: 6, height: 3 })
);

// --- 6. ブランド型（Branded Types） ---

// 実行時コストなしで型の区別を実現
type UserId = number & { readonly __brand: "UserId" };
type PostId = number & { readonly __brand: "PostId" };

function createUserId(id: number): UserId {
  return id as UserId;
}

function createPostId(id: number): PostId {
  return id as PostId;
}

function getUserById(id: UserId): void {
  console.log(`Fetching user ${id}`);
}

function getPostById(id: PostId): void {
  console.log(`Fetching post ${id}`);
}

const userId = createUserId(1);
const postId = createPostId(42);

getUserById(userId); // OK
getPostById(postId); // OK
// getUserById(postId);  // コンパイルエラー: PostId は UserId に代入不可
// getUserById(1);       // コンパイルエラー: number は UserId に代入不可

// --- 7. 再帰型 ---

// JSON を表現する型
type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };

// 深いネストでも型安全
const config: JsonValue = {
  server: {
    host: "localhost",
    port: 3000,
    features: ["auth", "logging"],
    database: {
      host: "db.example.com",
      credentials: null,
    },
  },
};

console.log("設定:", JSON.stringify(config, null, 2));

// DeepReadonly: ネストされたプロパティもすべて readonly にする
type DeepReadonly<T> = {
  readonly [K in keyof T]: T[K] extends object
    ? T[K] extends Function
      ? T[K]
      : DeepReadonly<T[K]>
    : T[K];
};

interface AppConfig {
  server: {
    host: string;
    port: number;
  };
  features: string[];
}

const appConfig: DeepReadonly<AppConfig> = {
  server: { host: "localhost", port: 3000 },
  features: ["auth"],
};

// appConfig.server.port = 8080;  // コンパイルエラー: readonly
// appConfig.features.push("new");  // コンパイルエラー: readonly 配列

// --- 8. 型安全なイベントシステム ---

interface EventMap {
  login: { userId: string; timestamp: Date };
  logout: { userId: string };
  purchase: { productId: string; amount: number };
}

class TypedEmitter<Events extends Record<string, any>> {
  private handlers = new Map<keyof Events, Function[]>();

  on<K extends keyof Events>(
    event: K,
    handler: (payload: Events[K]) => void
  ): void {
    const existing = this.handlers.get(event) ?? [];
    existing.push(handler);
    this.handlers.set(event, existing);
  }

  emit<K extends keyof Events>(event: K, payload: Events[K]): void {
    const handlers = this.handlers.get(event) ?? [];
    handlers.forEach((h) => h(payload));
  }
}

const emitter = new TypedEmitter<EventMap>();

emitter.on("login", (payload) => {
  // payload は { userId: string; timestamp: Date } と自動推論
  console.log(`${payload.userId} logged in at ${payload.timestamp}`);
});

emitter.on("purchase", (payload) => {
  // payload は { productId: string; amount: number } と自動推論
  console.log(`Product ${payload.productId}: ¥${payload.amount}`);
});

emitter.emit("login", { userId: "user123", timestamp: new Date() });
emitter.emit("purchase", { productId: "p1", amount: 1500 });

// emitter.emit("login", { userId: 123 });  // コンパイルエラー: userId は string であるべき
// emitter.emit("unknown", {});              // コンパイルエラー: "unknown" は EventMap にない
