// =============================================
// 実務例: 型なしの API クライアント（JavaScript）
// =============================================

// --- API クライアント ---
class ApiClient {
  constructor(baseUrl) {
    this.baseUrl = baseUrl;
  }

  async get(path) {
    const res = await fetch(`${this.baseUrl}${path}`);
    if (!res.ok) {
      throw new Error(`HTTP error: ${res.status}`);
    }
    return res.json(); // 戻り値の型が不明
  }

  async post(path, body) {
    const res = await fetch(`${this.baseUrl}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body), // body の型チェックなし
    });
    if (!res.ok) {
      throw new Error(`HTTP error: ${res.status}`);
    }
    return res.json();
  }
}

// --- ユーザーサービス ---
class UserService {
  constructor(apiClient) {
    this.api = apiClient;
  }

  async getUser(id) {
    const user = await this.api.get(`/users/${id}`);
    // user の形が不明。プロパティ名のタイポに気づけない。
    return user;
  }

  async createUser(name, email, age) {
    // 引数の型チェックがない。数値と文字列を間違えてもエラーにならない。
    const user = await this.api.post("/users", { name, email, age });
    return user;
  }

  async getUserPosts(userId) {
    const posts = await this.api.get(`/users/${userId}/posts`);
    // posts が配列かどうかも不明
    return posts;
  }
}

// --- 使用例（型の問題が潜むコード） ---
async function main() {
  const api = new ApiClient("https://api.example.com");
  const userService = new UserService(api);

  try {
    // 正しい使い方
    const user = await userService.getUser(1);
    console.log(`名前: ${user.name}`);

    // 間違った使い方（実行時まで気づけない）
    const badUser = await userService.createUser(25, "tanaka@example.com", "田中");
    // ↑ name と age が逆になっているが、JSではエラーにならない

    // レスポンスの形を間違えて参照（実行時にundefined）
    const posts = await userService.getUserPosts(1);
    console.log(`投稿数: ${posts.count}`); // posts.length のはずが posts.count に
  } catch (error) {
    console.error("エラー:", error.message);
  }
}

// main();  // 実行にはAPIサーバーが必要
console.log("=== JS版: 型チェックなし ===");
console.log("このファイルは構造の比較用です。");
console.log("型がないため、引数の間違いやレスポンスのタイポに気づけません。");
