### Mình đã triển khai phần chính của P8/R8

- **Thêm layer blog cho MDX**  
  - Tạo `features/blog/blog-types.ts` với `BlogPost` và `BlogListItem` đúng theo frontmatter P8 (title, description, publishedAt, category 4 loại, tags, relatedSkins/relatedMarkets, featured, body).  
  - Tạo `features/blog/blog-queries.ts` dùng `gray-matter` + `fs` để:
    - `getAllBlogPosts()` đọc toàn bộ file trong `content/blog/**`, parse frontmatter, sort theo `publishedAt`, trả `BlogListItem[]`.  
    - `getBlogPostBySlug(slug)` trả `BlogPost | null`.  
    - `getBlogPostsByCategory(category)` lọc theo category.

- **Thêm renderer MDX với custom components**  
  - Tạo `libs/mdx.tsx` với `renderMDX(source)` dùng `compileMDX` và đăng ký các component:
    - `SkinLink`, `MarketLink`, `ProsCons`, `InfoBox`, `ArticleCTA` + override nhẹ cho `h2/h3/p/a/table...` để bài viết trông đẹp.  
  - Các component MDX này được dùng trong MDX giống đúng ví dụ P8, và sau này bạn chỉ cần:
    - Tạo file MDX trong `content/blog/...`,  
    - Dùng `renderMDX(post.body)` trong page `/blog/[slug]` (mình đã đưa skeleton code trong P8, có thể copy sang project khi bạn muốn nối nốt route `/blog`).  

Nếu bạn muốn bước tiếp, mình có thể: (1) gắn luôn route `/[locale]/(marketing)/blog` và `/blog/[slug]` vào project hiện tại, hoặc (2) seed một–hai bài MDX demo theo đúng format P8 để bạn xem blog chạy end-to-end.