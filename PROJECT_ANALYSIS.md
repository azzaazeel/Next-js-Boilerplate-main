# Phân tích chi tiết dự án Next.js Boilerplate

## 1. Tổng quan

**Tên dự án:** next-js-boilerplate  
**Tác giả:** Ixartz  
**Mục đích:** Boilerplate/starter cho Next.js 16+, Tailwind CSS 4, TypeScript — ưu tiên trải nghiệm developer, cấu trúc linh hoạt, chỉ giữ những gì cần thiết.

**Yêu cầu:** Node.js ≥ 20 (README ghi 22+), npm.

---

## 2. Stack công nghệ

### 2.1 Core

| Thành phần | Công nghệ | Ghi chú |
|------------|-----------|--------|
| Framework | Next.js 16.1.6 | App Router |
| UI | React 19.2.4 | Strict Mode |
| Ngôn ngữ | TypeScript 5.9.3 | Strict, no implicit any |
| Styling | Tailwind CSS 4.2.1 | PostCSS, utility-first |
| Compiler | React Compiler (babel-plugin-react-compiler) | Bật ở production |

### 2.2 Authentication & Database

| Thành phần | Công nghệ |
|------------|-----------|
| Auth | Clerk (@clerk/nextjs 6.x) — Sign up/in/out, MFA, social, magic link, passkeys |
| ORM | Drizzle ORM 0.45.x |
| DB dev | PGlite (file: `local.db` hoặc in-memory khi build) |
| DB prod | PostgreSQL (Prisma Postgres / Neon được gợi ý) |
| Driver | `pg` 8.x |

### 2.3 Form & Validation

| Thành phần | Công nghệ |
|------------|-----------|
| Form | React Hook Form 7.x |
| Validation | Zod 4.x |
| Resolver | @hookform/resolvers 5.x |

### 2.4 i18n & Analytics

| Thành phần | Công nghệ |
|------------|-----------|
| i18n | next-intl 4.x — namespace theo page, sync Crowdin |
| Analytics | PostHog |
| Logging | LogTape (@logtape/logtape) — tích hợp Better Stack |

### 2.5 Security & Monitoring

| Thành phần | Công nghệ |
|------------|-----------|
| Security | Arcjet — bot detection, Shield WAF (OWASP) |
| Error monitoring | Sentry (@sentry/nextjs) — Spotlight cho dev |
| Env | @t3-oss/env-nextjs — validate biến môi trường |

---

## 3. Cấu trúc thư mục

```
.
├── .github/                    # GitHub: actions, workflows (CI, release, Crowdin, Checkly)
├── .storybook/                  # Storybook (main, preview, vitest)
├── .vscode/                     # VSCode: settings, launch, tasks, extensions
├── migrations/                  # Drizzle migrations (SQL)
├── public/                      # Static assets, favicon, images
├── src/
│   ├── app/                     # Next.js App Router
│   │   └── [locale]/            # Dynamic locale segment
│   │       ├── layout.tsx       # Root layout (i18n, PostHog, DemoBadge)
│   │       ├── (auth)/          # Clerk layout, sign-in/up, dashboard
│   │       │   ├── (center)/    # sign-in, sign-up
│   │       │   └── dashboard/   # Protected, user-profile
│   │       ├── (marketing)/     # Trang công khai: home, about, counter, portfolio
│   │       └── api/counter/     # API route PUT counter
│   ├── components/              # React components (CounterForm, Hello, Sponsors, …)
│   ├── libs/                    # Cấu hình: Env, I18n, I18nRouting, DB, Arcjet, Logger
│   ├── locales/                 # en.json, fr.json (i18n messages)
│   ├── models/                  # Drizzle schema (Schema.ts)
│   ├── styles/                  # global.css (Tailwind)
│   ├── templates/               # BaseTemplate (layout mẫu)
│   ├── types/                   # I18n types
│   ├── utils/                   # AppConfig, Helpers, DBConnection
│   └── validations/             # Zod schemas (CounterValidation)
├── tests/
│   ├── e2e/                     # Playwright: Counter, I18n, Sanity, Visual
│   └── integration/             # Counter.spec.ts
├── drizzle.config.ts
├── next.config.ts
├── eslint.config.mjs
├── tsconfig.json
├── vitest.config.mts
├── playwright.config.ts
├── knip.config.ts
├── commitlint.config.ts
├── lefthook.yml
└── postcss.config.mjs
```

---

## 4. Routing & Layout

### 4.1 Cấu trúc route

- **Locale:** `[locale]` — mặc định `en`, hỗ trợ `fr`; prefix `as-needed` (không bắt buộc prefix cho default).
- **Nhóm route:**
  - **(marketing):** `/`, `/about`, `/counter`, `/portfolio`, `/portfolio/[slug]`
  - **(auth):** `/sign-in`, `/sign-up`, `/dashboard`, `/dashboard/user-profile/[[...user-profile]]`
- **API:** `/[locale]/api/counter` — PUT để tăng/ghi counter.

### 4.2 Layout hierarchy

1. **Root (`[locale]/layout.tsx`):** `<html>`, NextIntlClientProvider, PostHogProvider, DemoBadge, load `global.css`.
2. **Auth (`(auth)/layout.tsx`):** ClerkProvider (appearance, localization, signIn/signUp/dashboard URLs theo locale).
3. **Marketing/Dashboard:** layout riêng cho từng nhóm (meta có thể đặt ở layout dashboard).

### 4.3 Middleware (`src/proxy.ts`)

- **Arcjet:** Nếu có `ARCJET_KEY` thì verify request (bot detection, WAF); từ chối trả 403.
- **Clerk:** Bảo vệ route `/dashboard(.*)`, redirect chưa đăng nhập về `/{locale}/sign-in`.
- **next-intl:** `createMiddleware(routing)` xử lý locale.
- **Matcher:** Tất cả pathname trừ `_next`, `_vercel`, `monitoring`, và file có dấu chấm (static).

---

## 5. Database

### 5.1 Schema (Drizzle)

- **Bảng `counter`:**
  - `id` (serial, PK)
  - `count` (integer, default 0)
  - `updatedAt`, `createdAt` (timestamp)

### 5.2 Kết nối

- **DB.ts:** Singleton qua `globalThis` để tránh nhiều instance khi hot reload (chỉ gán global ở non-production).
- **DBConnection:** Tạo connection từ `Env.DATABASE_URL` (pg).
- **Migrations:** Drizzle Kit — `db:generate`, `db:migrate`; dev chạy `db-server:file` hoặc `db-server:memory` (PGlite).

---

## 6. Biến môi trường (Env.ts)

- **Server:** `ARCJET_KEY` (optional), `CLERK_SECRET_KEY`, `DATABASE_URL`.
- **Client:** `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `NEXT_PUBLIC_LOGGING_LEVEL`, Better Stack, PostHog.
- **Shared:** `NODE_ENV`.
- Toàn bộ đọc qua `Env` đã validate, không đọc trực tiếp `process.env` trong app (middleware dùng `process.env` để giảm bundle).

---

## 7. Quy ước code (AGENTS.md / workspace)

- **TypeScript:** Strict, không `any` tùy tiện; named exports; import type cho Zod.
- **React:** Một tham số `props` (không destructure), `React.ReactNode`; không dùng `useMemo`/`useCallback` (để React Compiler lo).
- **Pages:** Default export tên kết thúc `Page`; locale: `params: Promise<{ locale: string }>`, `setRequestLocale(locale)`.
- **i18n:** Không hard-code chuỗi user-facing; namespace page kết thúc `Page`; server `getTranslations`, client `useTranslations`.
- **Styling:** Tailwind v4, component dùng chung, responsive.
- **Tests:** `*.test.ts` cạnh code; `*.spec.ts` / `*.e2e.ts` trong `tests/`; Vitest + Playwright.
- **Git:** Conventional Commits (`type: summary`), không scope.
- **Import:** Absolute `@/` cho src.

---

## 8. Scripts chính (package.json)

| Script | Mục đích |
|--------|----------|
| `dev` | Chạy db-server (PGlite file) + Next + Spotlight |
| `build` | db:migrate rồi build Next (production DB) |
| `build-local` | DB in-memory + build (CI/local, không cần DB thật) |
| `lint`, `check:types`, `check:deps`, `check:i18n` | Chất lượng code, type, dependency, i18n |
| `test` | Vitest |
| `test:e2e` | Playwright |
| `db:generate`, `db:migrate`, `db:studio` | Drizzle schema/migration/studio |
| `storybook`, `storybook:test` | Storybook dev và test |

**Lưu ý:** AGENTS.md chỉ cho phép dùng: `build-local`, `lint`, `check:types`, `check:deps`, `check:i18n`, `test`, `test:e2e`.

---

## 9. Testing

- **Unit:** Vitest, file `*.test.ts(x)` cạnh implementation.
- **Integration:** `tests/integration/*.spec.ts`.
- **E2E:** Playwright, `tests/e2e/*.e2e.ts` (Counter, I18n, Sanity, Visual).
- **Checkly:** `*.check.e2e.ts` cho monitoring as code (production).
- **Storybook:** Addon a11y, docs, Vitest; test với `storybook:test`.

---

## 10. CI/CD (GitHub Actions)

- **CI workflow:** Build (Node 22, 24), cache `.next`, lint, type check, test, E2E (Chromatic/Playwright), coverage (Codecov), commitlint trên PR.
- **Release:** semantic-release (conventional commits) trên branch `main`.
- **Crowdin:** Sync bản dịch.
- **Checkly:** Chạy check monitoring.

---

## 11. Các điểm tùy biến (FIXME / README)

- Favicon, apple-touch-icon trong `public/`.
- `src/utils/AppConfig.ts` — tên app, locale, Clerk locales.
- `src/templates/BaseTemplate.tsx` — theme/layout mặc định.
- `next.config.ts` — cấu hình Next.
- `.env` — biến môi trường mặc định.

---

## 12. Bảo mật & triển khai

- **Arcjet:** Bot detection (cho phép search engine, preview, monitor), Shield WAF.
- **Clerk:** Toàn bộ auth (session, redirect).
- **Sentry:** Source maps qua tunnel `/monitoring` (tránh ad-blocker).
- **Deploy:** Cần `DATABASE_URL`, `CLERK_SECRET_KEY` (và tùy chọn Sentry, PostHog, Arcjet, Better Stack). Migrations chạy trong bước build.

---

## 13. Tóm tắt

Dự án là một **Next.js 16 boilerplate** production-oriented với:

- **App Router** + **i18n** (next-intl), **Clerk** auth, **Drizzle + PostgreSQL/PGlite**.
- **TypeScript** strict, **Tailwind v4**, **React 19**, **React Compiler** (production).
- **DevEx:** ESLint (Antfu + Next + Tailwind + a11y + Playwright + Storybook), Commitlint, Lefthook, Knip, i18n-check.
- **Ops:** Sentry, PostHog, LogTape/Better Stack, Arcjet, Checkly, Crowdin, semantic-release.

Phù hợp để bắt đầu dự án SaaS hoặc web app đa ngôn ngữ, có auth và database ngay từ đầu, với sẵn pipeline CI và quy ước code rõ ràng (AGENTS.md).
