// =============================================
// 実務例: 型安全な API クライアント（TypeScript）
// =============================================

// --- 共通の型定義 ---

interface User {
  id: number;
  name: string;
  email: string;
  age: number;
  createdAt: string;
}

interface Post {
  id: number;
  userId: number;
  title: string;
  body: string;
  publishedAt: string;
}

interface CreateUserRequest {
  name: string;
  email: string;
  age: number;
}

interface ApiError {
  code: string;
  message: string;
  details?: Record<string, string>;
}

// Result 型: 成功と失敗を型で表現
type Result<T, E = ApiError> =
  | { ok: true; data: T }
  | { ok: false; error: E };

// --- 型安全な API クライアント ---
class ApiClient {
  constructor(private baseUrl: string) {}

  async get<T>(path: string): Promise<Result<T>> {
    try {
      const res = await fetch(`${this.baseUrl}${path}`);
      if (!res.ok) {
        return {
          ok: false,
          error: {
            code: `HTTP_${res.status}`,
            message: `HTTP error: ${res.status}`,
          },
        };
      }
      const data: T = await res.json();
      return { ok: true, data };
    } catch (e) {
      return {
        ok: false,
        error: {
          code: "NETWORK_ERROR",
          message: e instanceof Error ? e.message : "Unknown error",
        },
      };
    }
  }

  async post<TResponse, TBody>(
    path: string,
    body: TBody
  ): Promise<Result<TResponse>> {
    try {
      const res = await fetch(`${this.baseUrl}${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        return {
          ok: false,
          error: {
            code: `HTTP_${res.status}`,
            message: `HTTP error: ${res.status}`,
          },
        };
      }
      const data: TResponse = await res.json();
      return { ok: true, data };
    } catch (e) {
      return {
        ok: false,
        error: {
          code: "NETWORK_ERROR",
          message: e instanceof Error ? e.message : "Unknown error",
        },
      };
    }
  }
}

// --- 型安全なユーザーサービス ---
class UserService {
  constructor(private api: ApiClient) {}

  async getUser(id: number): Promise<Result<User>> {
    return this.api.get<User>(`/users/${id}`);
  }

  async createUser(request: CreateUserRequest): Promise<Result<User>> {
    // request の型が保証されている
    // name が string、email が string、age が number でなければコンパイルエラー
    return this.api.post<User, CreateUserRequest>("/users", request);
  }

  async getUserPosts(userId: number): Promise<Result<Post[]>> {
    return this.api.get<Post[]>(`/users/${userId}/posts`);
  }
}

// --- 使用例（型安全なコード） ---
async function main(): Promise<void> {
  const api = new ApiClient("https://api.example.com");
  const userService = new UserService(api);

  // ユーザー取得
  const userResult = await userService.getUser(1);

  if (userResult.ok) {
    // userResult.data は User 型として型安全にアクセスできる
    console.log(`名前: ${userResult.data.name}`);
    console.log(`メール: ${userResult.data.email}`);
    // console.log(userResult.data.phone);  // コンパイルエラー: User に phone はない
  } else {
    // エラーハンドリングも型安全
    console.error(`エラーコード: ${userResult.error.code}`);
    console.error(`メッセージ: ${userResult.error.message}`);
  }

  // ユーザー作成（型安全）
  const createResult = await userService.createUser({
    name: "田中",
    email: "tanaka@example.com",
    age: 25,
  });
  // ↓ これはコンパイルエラーになる（JS版では気づけなかった間違い）
  // await userService.createUser({
  //   name: 25,                      // エラー: number は string に代入不可
  //   email: "tanaka@example.com",
  //   age: "田中",                    // エラー: string は number に代入不可
  // });

  // 投稿取得
  const postsResult = await userService.getUserPosts(1);

  if (postsResult.ok) {
    // postsResult.data は Post[] 型
    console.log(`投稿数: ${postsResult.data.length}`); // .count ではなく .length
    postsResult.data.forEach((post) => {
      // post は Post 型。title, body 等に型安全にアクセスできる
      console.log(`  - ${post.title}`);
    });
  }
}

// main();  // 実行にはAPIサーバーが必要
console.log("=== TS版: 型安全 ===");
console.log("このファイルは構造の比較用です。");
console.log("型があるため、引数の間違いやレスポンスのタイポをコンパイル時に検出できます。");
