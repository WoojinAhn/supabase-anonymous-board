export type Post = {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt?: string;
};

export type PostWithSecret = Post & {
  password: string; // 클라이언트 mock 전용 (실제 DB에서는 password_hash)
};

export type PostRow = {
  id: string;
  title: string;
  content: string;
  password_hash: string;
  created_at: string;
  updated_at: string;
};
