import type { PostWithSecret } from "@/types/post";

export const MOCK_POSTS: PostWithSecret[] = [
  {
    id: "d1b7b816-3d3f-4b0f-a5d7-9c45b96b2c01",
    title: "첫 번째 글 - 데모용",
    content: "Supabase 연동 전, 화면 확인을 위한 데모 글입니다.",
    password: "1234",
    createdAt: "2024-11-20T12:00:00.000Z",
  },
  {
    id: "2f0e076c-83fa-4c27-91e0-90e5e7328d6f",
    title: "익명 게시판 가이드",
    content:
      "작성 시 비밀번호를 남기면 추후 수정/삭제가 가능합니다. DB 연동 후에는 해시로 저장됩니다.",
    password: "abcd",
    createdAt: "2024-12-01T09:24:00.000Z",
    updatedAt: "2024-12-02T15:00:00.000Z",
  },
  {
    id: "7e5f5c71-6cce-4e3d-a60f-60c27d965e0c",
    title: "스팸 방지 아이디어",
    content:
      "IP 해시와 간단한 rate limit 정도만 추가해도 도배를 줄일 수 있습니다.",
    password: "pw-demo",
    createdAt: "2024-12-05T18:42:00.000Z",
  },
];

