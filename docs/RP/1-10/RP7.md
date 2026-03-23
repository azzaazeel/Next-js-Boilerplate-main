### Tóm tắt triển khai P7 (blog MDX)

- **Thêm kiểu dữ liệu blog**  
  - File `features/blog/blog-types.ts`:
    - `BlogPost`: đủ các field trong P7 (`title`, `description`, `publishedAt`, `category` 4 loại, `author`, `cover`, `tags`, `relatedSkins`, `relatedMarkets`, `featured`, `body`).  
    - `BlogListItem`: `BlogPost` trừ `body` (dùng cho list).

- **Thêm query layer đọc MDX từ `content/blog`**  
  - File `features/blog/blog-queries.ts` (đúng theo spec P7, nhưng an toàn hơn):
    - `BLOG_DIR = process.cwd() + '/content/blog'`.  
    - `walkDir(dir)`: duyệt đệ quy thư mục, lấy tất cả file `.md`/`.mdx` (có check `fs.existsSync` để không lỗi khi chưa có thư mục).  
    - `getAllBlogPosts()`:
      - Đọc tất cả file, parse frontmatter bằng `gray-matter`.  
      - Map thành `BlogPost`, sort theo `publishedAt` mới nhất trước, rồi trả về `BlogListItem[]` (không có `body`).  
    - `getBlogPostBySlug(slug)`:
      - Tìm file theo slug, parse, trả `BlogPost` (kèm `body`), hoặc `null` nếu không có.  
    - `getBlogPostsByCategory(category)`:
      - Lọc từ `getAllBlogPosts()` theo `category`.

Giờ bạn chỉ cần:

- Tạo thư mục `content/blog/...` với các file `.mdx` dùng frontmatter như trong P7.  
- Khi muốn, ta có thể chỉnh lại các route `/[locale]/(marketing)/blog` và `/blog/[slug]` để gọi trực tiếp `getAllBlogPosts` / `getBlogPostBySlug` thay vì placeholder hiện tại.