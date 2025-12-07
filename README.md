# 익명 비밀번호 게시판

Next.js(App Router) + Supabase를 활용한 익명 게시판입니다.  
로그인 없이 글을 작성하고, 작성 시 입력한 비밀번호로 수정/삭제할 수 있습니다.

## 기술 스택

- **Frontend/Backend**: Next.js 16 (App Router, Server Actions)
- **Database**: Supabase (PostgreSQL)
- **비밀번호 해시**: bcryptjs
- **스타일링**: Tailwind CSS

---

## 1. Supabase 가입 및 프로젝트 생성

### 1-1. 가입
1. [supabase.com](https://supabase.com) 접속
2. GitHub 또는 이메일로 회원가입

### 1-2. 프로젝트 생성
1. 대시보드에서 `New Project` 클릭
2. 프로젝트 이름, **Database Password** 입력 (나중에 psql 접속 시 사용)
3. Region 선택 → `Create new project`

### 1-3. API 키 확인
프로젝트 생성 후, 좌측 메뉴 `Settings → API`에서 확인:

| 항목 | 설명 | 용도 |
|------|------|------|
| **Project URL** | `https://<project-ref>.supabase.co` | Supabase 클라이언트 접속 URL |
| **Publishable key** | `sb_publishable_...` | 브라우저용 (anon 역할) |
| **Secret key** | `sb_secret_...` | 서버 전용 (service role) |

> ⚠️ **Secret key는 절대 클라이언트에 노출하지 마세요.**

---

## 2. 로컬 환경 설정

### 2-1. 저장소 클론 및 의존성 설치

```bash
git clone <repository-url>
cd supabase
npm install
```

### 2-2. 환경변수 설정

프로젝트 루트에 `.env.local` 파일 생성:

```env
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_...
SUPABASE_SERVICE_ROLE_KEY=sb_secret_...
```

---

## 3. Supabase CLI로 테이블 생성

### 3-1. Supabase CLI 설치

```bash
# macOS (Homebrew)
brew install supabase/tap/supabase

# 또는 npm으로 실행 (설치 없이)
npx supabase@latest <command>
```

### 3-2. 액세스 토큰 발급

CLI에서 원격 프로젝트에 접근하려면 액세스 토큰이 필요합니다.

1. [supabase.com/dashboard/account/tokens](https://supabase.com/dashboard/account/tokens) 접속
2. `Generate new token` 클릭
3. 이름 입력 → 생성된 토큰 복사

### 3-3. CLI 로그인

```bash
supabase login --token <your-access-token>
```

성공 시 `You are now logged in. Happy coding!` 출력

### 3-4. 프로젝트 초기화 및 연결

```bash
# 로컬 supabase 설정 초기화 (supabase/ 폴더 생성)
supabase init

# 원격 프로젝트 연결
supabase link --project-ref <project-ref>
```

> **project-ref**: 대시보드 URL에서 확인  
> 예) `https://supabase.com/dashboard/project/vrhneckifnmftaododgx`  
> → project-ref = `vrhneckifnmftaododgx`

### 3-5. 마이그레이션 실행

이미 `supabase/migrations/0001_create_posts.sql`에 테이블 생성 SQL이 있습니다.

```bash
supabase db push
```

성공 시 원격 DB에 `posts` 테이블과 RLS 정책이 생성됩니다.

---

## 4. 개발 서버 실행

```bash
npm run dev
```

http://localhost:3000 접속

---

## 5. 프로젝트 구조

```
src/
├── app/
│   ├── _components/
│   │   └── board-client.tsx   # 게시판 클라이언트 컴포넌트
│   ├── actions.ts             # 서버 액션 (create/update/delete)
│   ├── page.tsx               # 메인 페이지
│   ├── layout.tsx             # 루트 레이아웃
│   └── globals.css            # 전역 스타일
├── lib/
│   ├── supabaseServer.ts      # Supabase 서버 클라이언트
│   └── password.ts            # bcrypt 해시/비교 헬퍼
└── types/
    └── post.ts                # 타입 정의

supabase/
├── config.toml                # Supabase 로컬 설정
└── migrations/
    └── 0001_create_posts.sql  # 테이블 및 RLS 정책
```

---

## 6. 데이터베이스 스키마

### posts 테이블

| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | uuid | PK, 자동 생성 |
| title | text | 글 제목 |
| content | text | 글 내용 |
| password_hash | text | bcrypt 해시된 비밀번호 |
| created_at | timestamptz | 작성 시각 |
| updated_at | timestamptz | 수정 시각 |

### RLS 정책

| 정책 | 동작 | 조건 |
|------|------|------|
| posts_select_public | SELECT | 누구나 |
| posts_insert_public | INSERT | 누구나 |
| posts_update_public | UPDATE | 누구나 (서버에서 비밀번호 검증) |
| posts_delete_public | DELETE | 누구나 (서버에서 비밀번호 검증) |

---

## 7. 주요 흐름

### 글 작성
1. 클라이언트에서 제목/내용/비밀번호 입력
2. 서버 액션 `createPost` 호출
3. 비밀번호 → bcrypt 해시 변환
4. Supabase에 INSERT
5. `revalidatePath`로 목록 갱신

### 글 수정/삭제
1. 클라이언트에서 비밀번호 입력
2. 서버 액션 `updatePost` / `deletePost` 호출
3. DB에서 해당 글의 `password_hash` 조회
4. bcrypt.compare로 비밀번호 검증
5. 일치 시 UPDATE/DELETE 실행

---

## 8. 참고 링크

- [Supabase 공식 문서](https://supabase.com/docs)
- [Supabase CLI 문서](https://supabase.com/docs/guides/cli)
- [Next.js Server Actions](https://nextjs.org/docs/app/building-your-application/data-fetching/server-actions-and-mutations)

---

## License

MIT
