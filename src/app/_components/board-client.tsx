"use client";

import { useOptimistic, useState, useTransition } from "react";
import type { FormEvent } from "react";
import type { Post } from "@/types/post";
import { createPost, updatePost, deletePost } from "../actions";

type BoardClientProps = {
  initialPosts: Post[];
};

const minPasswordLength = 4;

function formatDate(iso: string) {
  const date = new Date(iso);
  return new Intl.DateTimeFormat("ko-KR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export default function BoardClient({ initialPosts }: BoardClientProps) {
  const [posts, setPosts] = useState<Post[]>(initialPosts);
  const [optimisticPosts, addOptimisticPost] = useOptimistic(
    posts,
    (state: Post[], newPost: Post) => [newPost, ...state]
  );

  const [createForm, setCreateForm] = useState({ title: "", content: "", password: "" });
  const [createMessage, setCreateMessage] = useState<string | null>(null);
  const [createError, setCreateError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const sortedPosts = [...optimisticPosts].sort(
    (a, b) =>
      new Date(b.updatedAt ?? b.createdAt).getTime() -
      new Date(a.updatedAt ?? a.createdAt).getTime()
  );

  const handleCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const title = createForm.title.trim();
    const content = createForm.content.trim();
    const password = createForm.password.trim();

    if (!title || !content) {
      setCreateError("제목과 내용을 입력해주세요.");
      setCreateMessage(null);
      return;
    }

    if (password.length < minPasswordLength) {
      setCreateError(`비밀번호를 ${minPasswordLength}자 이상으로 설정해주세요.`);
      setCreateMessage(null);
      return;
    }

    const formData = new FormData();
    formData.append("title", title);
    formData.append("content", content);
    formData.append("password", password);

    // Optimistic update
    const tempPost: Post = {
      id: `temp-${Date.now()}`,
      title,
      content,
      createdAt: new Date().toISOString(),
    };

    startTransition(async () => {
      addOptimisticPost(tempPost);
      const result = await createPost(formData);

      if (result.ok) {
        setCreateForm({ title: "", content: "", password: "" });
        setCreateError(null);
        setCreateMessage(result.message);
        // 페이지 새로고침으로 최신 데이터 반영 (revalidatePath 트리거)
        window.location.reload();
      } else {
        setCreateError(result.message);
        setCreateMessage(null);
      }
    });
  };

  const handleUpdate = async (
    postId: string,
    title: string,
    content: string,
    password: string
  ): Promise<{ ok: boolean; message: string }> => {
    const formData = new FormData();
    formData.append("title", title);
    formData.append("content", content);
    formData.append("password", password);

    const result = await updatePost(postId, formData);
    if (result.ok) {
      window.location.reload();
    }
    return result;
  };

  const handleDelete = async (
    postId: string,
    password: string
  ): Promise<{ ok: boolean; message: string }> => {
    const formData = new FormData();
    formData.append("password", password);

    const result = await deletePost(postId, formData);
    if (result.ok) {
      window.location.reload();
    }
    return result;
  };

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div>
            <p className="text-sm font-semibold text-indigo-600">새 글 작성</p>
            <h2 className="text-xl font-bold text-slate-900">
              익명으로 글을 남겨보세요
            </h2>
            <p className="text-sm text-slate-500">
              비밀번호는 추후 수정/삭제 확인용으로만 사용됩니다.
            </p>
          </div>
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
            Supabase
          </span>
        </div>

        <form className="space-y-4" onSubmit={handleCreate}>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">
                제목
              </label>
              <input
                type="text"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 shadow-inner focus:border-indigo-500 focus:outline-none"
                placeholder="예: 간단한 질문이 있습니다"
                value={createForm.title}
                onChange={(e) =>
                  setCreateForm((prev) => ({ ...prev, title: e.target.value }))
                }
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">
                비밀번호
              </label>
              <input
                type="password"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 shadow-inner focus:border-indigo-500 focus:outline-none"
                placeholder={`${minPasswordLength}자 이상`}
                value={createForm.password}
                onChange={(e) =>
                  setCreateForm((prev) => ({
                    ...prev,
                    password: e.target.value,
                  }))
                }
              />
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium text-slate-700">
              내용
            </label>
            <textarea
              className="min-h-[140px] w-full resize-y rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 shadow-inner focus:border-indigo-500 focus:outline-none"
              placeholder="무엇이든 남겨보세요."
              value={createForm.content}
              onChange={(e) =>
                setCreateForm((prev) => ({ ...prev, content: e.target.value }))
              }
            />
          </div>
          {createError ? (
            <p className="text-sm text-rose-600">{createError}</p>
          ) : null}
          {createMessage ? (
            <p className="text-sm text-emerald-600">{createMessage}</p>
          ) : null}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-50"
            >
              {isPending ? "등록 중..." : "글 등록"}
            </button>
          </div>
        </form>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-indigo-600">게시글</p>
            <h2 className="text-xl font-bold text-slate-900">
              총 {optimisticPosts.length}개 글이 있어요
            </h2>
          </div>
        </div>
        <div className="space-y-3">
          {sortedPosts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              onUpdate={handleUpdate}
              onDelete={handleDelete}
            />
          ))}
          {sortedPosts.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-white px-4 py-8 text-center text-sm text-slate-500">
              아직 작성된 글이 없습니다. 첫 글을 남겨보세요.
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
}

type PostCardProps = {
  post: Post;
  onUpdate: (
    postId: string,
    title: string,
    content: string,
    password: string
  ) => Promise<{ ok: boolean; message: string }>;
  onDelete: (
    postId: string,
    password: string
  ) => Promise<{ ok: boolean; message: string }>;
};

function PostCard({ post, onUpdate, onDelete }: PostCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState({
    title: post.title,
    content: post.content,
    password: "",
  });
  const [deletePassword, setDeletePassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const contentPreview =
    post.content.length > 160
      ? `${post.content.slice(0, 160)}…`
      : post.content;

  const updatedLabel = post.updatedAt
    ? `수정됨 · ${formatDate(post.updatedAt)}`
    : `작성 · ${formatDate(post.createdAt)}`;

  const handleUpdate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setMessage(null);
    setIsUpdating(true);

    const result = await onUpdate(post.id, form.title, form.content, form.password);

    setIsUpdating(false);
    if (result.ok) {
      setMessage(result.message);
      setForm((prev) => ({ ...prev, password: "" }));
      setIsOpen(false);
    } else {
      setError(result.message);
    }
  };

  const handleDelete = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setMessage(null);
    setIsDeleting(true);

    const result = await onDelete(post.id, deletePassword);

    setIsDeleting(false);
    if (result.ok) {
      setMessage(result.message);
    } else {
      setError(result.message);
    }
    setDeletePassword("");
  };

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-[1px] hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <h3 className="text-lg font-semibold text-slate-900">{post.title}</h3>
          <p className="text-sm text-slate-600">{contentPreview}</p>
          <p className="text-xs text-slate-400">{updatedLabel}</p>
        </div>
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className="rounded-full border border-slate-200 px-3 py-1 text-xs font-medium text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50"
        >
          {isOpen ? "닫기" : "수정/삭제"}
        </button>
      </div>

      {isOpen ? (
        <div className="mt-4 grid gap-4 border-t border-slate-100 pt-4 md:grid-cols-2">
          <form className="space-y-2" onSubmit={handleUpdate}>
            <p className="text-sm font-semibold text-slate-800">수정하기</p>
            <input
              type="text"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none"
              value={form.title}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, title: e.target.value }))
              }
            />
            <textarea
              className="min-h-[120px] w-full resize-y rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none"
              value={form.content}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, content: e.target.value }))
              }
            />
            <input
              type="password"
              placeholder="작성 시 입력한 비밀번호"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none"
              value={form.password}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, password: e.target.value }))
              }
            />
            <button
              type="submit"
              disabled={isUpdating}
              className="inline-flex w-full items-center justify-center rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
            >
              {isUpdating ? "수정 중..." : "수정하기"}
            </button>
          </form>

          <form className="space-y-2" onSubmit={handleDelete}>
            <p className="text-sm font-semibold text-slate-800">삭제하기</p>
            <input
              type="password"
              placeholder="작성 시 입력한 비밀번호"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:border-rose-500 focus:outline-none"
              value={deletePassword}
              onChange={(e) => setDeletePassword(e.target.value)}
            />
            <button
              type="submit"
              disabled={isDeleting}
              className="inline-flex w-full items-center justify-center rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
            >
              {isDeleting ? "삭제 중..." : "삭제하기"}
            </button>
          </form>
        </div>
      ) : null}

      {error ? <p className="mt-3 text-sm text-rose-600">{error}</p> : null}
      {message ? (
        <p className="mt-3 text-sm text-emerald-600">{message}</p>
      ) : null}
    </article>
  );
}
