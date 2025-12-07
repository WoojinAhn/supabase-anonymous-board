"use server";

import { supabaseServer } from "@/lib/supabaseServer";
import { hashPassword, comparePassword } from "@/lib/password";
import type { Post, PostRow } from "@/types/post";
import { revalidatePath } from "next/cache";

function rowToPost(row: PostRow): Post {
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function getPosts(): Promise<Post[]> {
  const { data, error } = await supabaseServer
    .from("posts")
    .select("id, title, content, created_at, updated_at")
    .order("updated_at", { ascending: false });

  if (error) {
    console.error("getPosts error:", error);
    return [];
  }

  return (data as PostRow[]).map(rowToPost);
}

export async function createPost(formData: FormData): Promise<{ ok: boolean; message: string }> {
  const title = (formData.get("title") as string)?.trim();
  const content = (formData.get("content") as string)?.trim();
  const password = (formData.get("password") as string)?.trim();

  if (!title || !content) {
    return { ok: false, message: "제목과 내용을 입력해주세요." };
  }

  if (!password || password.length < 4) {
    return { ok: false, message: "비밀번호를 4자 이상으로 설정해주세요." };
  }

  const passwordHash = await hashPassword(password);

  const { error } = await supabaseServer.from("posts").insert({
    title,
    content,
    password_hash: passwordHash,
  });

  if (error) {
    console.error("createPost error:", error);
    return { ok: false, message: "글 작성에 실패했습니다." };
  }

  revalidatePath("/");
  return { ok: true, message: "작성되었습니다." };
}

export async function updatePost(
  postId: string,
  formData: FormData
): Promise<{ ok: boolean; message: string }> {
  const title = (formData.get("title") as string)?.trim();
  const content = (formData.get("content") as string)?.trim();
  const password = (formData.get("password") as string)?.trim();

  if (!title || !content) {
    return { ok: false, message: "제목과 내용을 입력해주세요." };
  }

  if (!password) {
    return { ok: false, message: "비밀번호를 입력해주세요." };
  }

  // 기존 글 조회
  const { data: existing, error: fetchError } = await supabaseServer
    .from("posts")
    .select("password_hash")
    .eq("id", postId)
    .single();

  if (fetchError || !existing) {
    return { ok: false, message: "글을 찾을 수 없습니다." };
  }

  // 비밀번호 검증
  const isValid = await comparePassword(password, existing.password_hash);
  if (!isValid) {
    return { ok: false, message: "비밀번호가 일치하지 않습니다." };
  }

  // 업데이트
  const { error: updateError } = await supabaseServer
    .from("posts")
    .update({ title, content, updated_at: new Date().toISOString() })
    .eq("id", postId);

  if (updateError) {
    console.error("updatePost error:", updateError);
    return { ok: false, message: "수정에 실패했습니다." };
  }

  revalidatePath("/");
  return { ok: true, message: "수정되었습니다." };
}

export async function deletePost(
  postId: string,
  formData: FormData
): Promise<{ ok: boolean; message: string }> {
  const password = (formData.get("password") as string)?.trim();

  if (!password) {
    return { ok: false, message: "비밀번호를 입력해주세요." };
  }

  // 기존 글 조회
  const { data: existing, error: fetchError } = await supabaseServer
    .from("posts")
    .select("password_hash")
    .eq("id", postId)
    .single();

  if (fetchError || !existing) {
    return { ok: false, message: "글을 찾을 수 없습니다." };
  }

  // 비밀번호 검증
  const isValid = await comparePassword(password, existing.password_hash);
  if (!isValid) {
    return { ok: false, message: "비밀번호가 일치하지 않습니다." };
  }

  // 삭제
  const { error: deleteError } = await supabaseServer
    .from("posts")
    .delete()
    .eq("id", postId);

  if (deleteError) {
    console.error("deletePost error:", deleteError);
    return { ok: false, message: "삭제에 실패했습니다." };
  }

  revalidatePath("/");
  return { ok: true, message: "삭제되었습니다." };
}

