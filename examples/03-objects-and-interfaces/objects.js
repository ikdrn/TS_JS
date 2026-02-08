// =============================================
// JavaScript オブジェクト編
// =============================================

// --- 基本的なオブジェクト ---
const user = {
  id: 1,
  name: "田中太郎",
  email: "tanaka@example.com",
  age: 25,
};

console.log("ユーザー:", user);

// プロパティの追加が自由にできてしまう
user.role = "admin"; // 元のオブジェクトに定義されていないプロパティ
console.log("role追加後:", user);

// --- オブジェクトを作る関数 ---
function createProduct(name, price, category) {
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

// 引数の順番を間違えてもエラーにならない
const badProduct = createProduct(150000, "ノートPC", "electronics");
console.log("引数ミス:", badProduct); // name が数値、price が文字列に

// --- オブジェクトのネスト ---
const company = {
  name: "テック株式会社",
  address: {
    city: "東京",
    zip: "100-0001",
  },
  employees: [
    { name: "田中", department: "開発" },
    { name: "佐藤", department: "営業" },
  ],
};

// 深いプロパティへのアクセス（タイポに気づけない）
console.log("都市:", company.address.city);
console.log("郵便番号:", company.adress?.zip); // "adress" はタイポ → undefined

// --- オブジェクトの分割代入 ---
function displayUser(user) {
  const { name, age, email } = user;
  console.log(`${name} (${age}歳) - ${email}`);
}

displayUser({ name: "佐藤", age: 30, email: "sato@example.com" });
displayUser({ name: "鈴木" }); // age と email が undefined でもエラーにならない
