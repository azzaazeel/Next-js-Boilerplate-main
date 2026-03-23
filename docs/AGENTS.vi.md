# AGENTS (Hướng dẫn cho agent)

## Nguyên tắc
- Rõ ràng và nhất quán hơn là khéo léo. Thay đổi tối thiểu. Bám sát pattern hiện có.
- Giữ component/hàm ngắn; tách nhỏ khi giúp cấu trúc rõ hơn.
- Dùng TypeScript mọi nơi; không dùng `any` trừ khi cô lập và thật sự cần.
- Không dùng `try/catch` không cần thiết. Ưu tiên narrowing thay vì casting.
- Chỉ dùng named exports (không default export, trừ trang Next.js).
- Import tuyệt đối qua `@/` trừ khi cùng thư mục.
- Tuân thủ cấu hình ESLint; không format lại code không liên quan.
- Với Zod chỉ import type: `import type * as z from 'zod';`.
- Để compiler suy luận kiểu trả về trừ khi ghi chú kiểu làm rõ hơn.
- Dùng object options khi có 3+ tham số, flag tùy chọn, hoặc tham số dễ nhầm.
- Debug theo giả thuyết: 1–3 nguyên nhân, kiểm tra cái khả dĩ nhất trước.

## Hiệu quả token
- Bỏ qua phần tóm tắt trừ khi kết quả không rõ hoặc cần thêm thông tin.

## Lệnh
Chỉ dùng các script `bun run`: `build-local`, `lint`, `check:types`, `check:deps`, `check:i18n`, `test`, `test:e2e`.

## Git commit
Conventional Commits: `type: summary` không dùng scope. Summary là câu ngắn, cụ thể nói rõ thay đổi gì, ở đâu hoặc tại sao, không dùng cụm chung chung. Loại: `feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert`. Thêm footer `BREAKING CHANGE:` khi cần.

## Biến môi trường
Mọi biến env được kiểm tra trong `Env.ts`; không đọc trực tiếp `process.env`.

## Styling
Dùng utility Tailwind v4. Tái dùng component dùng chung. Responsive. Không thêm class thừa.

## React
- Không dùng `useMemo`/`useCallback` (React compiler xử lý). Hạn chế `useEffect`.
- Một tham số `props` với kiểu inline; truy cập dạng `props.foo` (không destructuring).
- Dùng `React.ReactNode`, không dùng `ReactNode`.
- Event handler ngắn viết inline; chỉ tách ra khi phức tạp.

## Trang (Pages)
- Default export đặt tên kết thúc bằng `Page`. Alias props (nếu dùng lại) kết thúc bằng `PageProps`.
- Trang locale: `props: { params: Promise<{ locale: string }> }` → `await props.params` → `setRequestLocale(locale)`.
- Escape ký tự glob trong lệnh shell cho đường dẫn Next.js.
- Trang dashboard (sau auth): khai báo meta một lần trong layout, không trong từng trang.

## i18n (next-intl)
- Không hard-code chuỗi hiển thị cho user. Namespace trang kết thúc bằng `Page`.
- Server: `getTranslations`; Client: `useTranslations`.
- Key theo ngữ cảnh (`card_title`, `meta_description`). Dùng `t.rich(...)` cho markup.
- Dùng sentence case cho bản dịch.
- Thông báo lỗi: ngắn, không tạo nhiều biến thể kiểu "thử lại".

## JSDoc
- Mỗi block bắt đầu bằng `/**` ngay trên symbol.
- Mô tả ngắn, sentence case, thì hiện tại, nói rõ mục đích.
- Thứ tự: mô tả → `@param` → `@returns` → `@throws` (chỉ khi có throw).

## Test
- `*.test.ts` cho unit test; `*.spec.ts` cho integration; `*.e2e.ts` cho Playwright.
- `*.test.ts` đặt cùng với code; `*.spec.ts` và `*.e2e.ts` trong thư mục `tests/`.
- `describe` ngoài cùng = chủ đề; `describe` lồng nhau để nhóm kịch bản/ngữ cảnh.
- Tiêu đề `it`: ngắn, ngôi thứ ba, hiện tại, dạng `động từ + tân ngữ + ngữ cảnh`. Sentence case, không chấm cuối.
- Bỏ "should/works/handles/checks/validates". Nói rõ cái gì, không nói cách làm.
- Tránh mock trừ khi cần thiết.
