import BoardClient from "./_components/board-client";
import { getPosts } from "./actions";

export const dynamic = "force-dynamic";

export default async function Home() {
  const posts = await getPosts();

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white/70 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-5">
          <div>
            <p className="text-xs font-semibold uppercase text-indigo-600">
              Supabase Demo
            </p>
            <h1 className="text-2xl font-bold text-slate-900">
              익명 비밀번호 게시판
            </h1>
            <p className="text-sm text-slate-500">
              로그인 없이 글 작성 · 비밀번호로 수정/삭제 확인
            </p>
          </div>
          <div className="hidden rounded-full bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-700 sm:block">
            Supabase 연결됨
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-10">
        <BoardClient initialPosts={posts} />
      </main>
    </div>
  );
}
