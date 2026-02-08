// =============================================
// TypeScript オブジェクト・インターフェース編
// =============================================

// --- interface でオブジェクトの形を定義 ---
interface User {
  readonly id: number; // readonly: 変更不可
  name: string;
  email: string;
  age: number;
  role?: string; // ? : オプショナル
}

const user: User = {
  id: 1,
  name: "田中太郎",
  email: "tanaka@example.com",
  age: 25,
};

console.log("ユーザー:", user);

// user.id = 2;  // コンパイルエラー: readonly プロパティは変更不可
// user.phone = "090-xxxx";  // コンパイルエラー: User に phone は定義されていない

// --- type でオブジェクトの形を定義 ---
type Product = {
  id: string;
  name: string;
  price: number;
  category: "electronics" | "books" | "clothing"; // リテラル型で制限
  createdAt: Date;
};

function createProduct(
  name: string,
  price: number,
  category: Product["category"]
): Product {
  return {
    id: Math.random().toString(36).slice(2),
    name,
    price,
    category,
    createdAt: new Date(),
  };
}

const product = createProduct("ノートPC", 150000, "electronics");
console.log("商品:", product);

// createProduct(150000, "ノートPC", "electronics");
// → コンパイルエラー: number は string に代入不可（引数の順番ミスを検出）

// createProduct("本", 1500, "food");
// → コンパイルエラー: "food" は category に許可されていない

// --- interface の拡張（extends） ---
interface BaseEntity {
  id: number;
  createdAt: Date;
  updatedAt: Date;
}

interface Employee extends BaseEntity {
  name: string;
  department: string;
  salary: number;
}

// --- type の合成（交差型 &） ---
type Timestamps = {
  createdAt: Date;
  updatedAt: Date;
};

type Article = Timestamps & {
  title: string;
  body: string;
  author: string;
};

// --- ネストされたオブジェクト ---
interface Company {
  name: string;
  address: {
    city: string;
    zip: string;
  };
  employees: Employee[];
}

const company: Company = {
  name: "テック株式会社",
  address: {
    city: "東京",
    zip: "100-0001",
  },
  employees: [
    {
      id: 1,
      name: "田中",
      department: "開発",
      salary: 500000,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: 2,
      name: "佐藤",
      department: "営業",
      salary: 450000,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ],
};

console.log("都市:", company.address.city);
// company.adress?.zip;  // コンパイルエラー: 'adress' は Company に存在しない（タイポ検出）

// --- ユーティリティ型の実践 ---
// 更新リクエスト: id は必須、他はオプショナル
type UpdateUserRequest = Pick<User, "id"> & Partial<Omit<User, "id">>;

function updateUser(request: UpdateUserRequest): User {
  const existing: User = {
    id: request.id,
    name: "既存の名前",
    email: "existing@example.com",
    age: 20,
  };
  return { ...existing, ...request };
}

const updated = updateUser({ id: 1, name: "新しい名前" });
console.log("更新後:", updated);

// --- インデックスシグネチャ ---
interface Dictionary {
  [key: string]: string;
}

const translations: Dictionary = {
  hello: "こんにちは",
  goodbye: "さようなら",
  thanks: "ありがとう",
};

console.log("翻訳:", translations["hello"]);
