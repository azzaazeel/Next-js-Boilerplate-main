Mình đã triển khai đầy đủ phần P9/R9: **collections + related engine giữa blog ↔ skins/markets/collections**.

### 1. Collections

- Thêm bảng `collections` trong Drizzle (`collectionsSchema`) với các field: `slug`, `name`, `shortDescription`, `description`, `imageUrl`, `itemCount`, `releasedYear`, `createdAt`, `updatedAt`.
- Query layer:
  - `features/collections/list-queries.ts` → `listCollections()` trả danh sách collections, sort theo `itemCount desc`.
  - `features/collections/detail-queries.ts` → `getCollectionDetail(slug)`:
    - Lấy collection theo `slug`.
    - Lấy tất cả `skins` có `skins.collection === collection.name` (phase 1 join theo tên, chưa có `collectionId`).
    - Lấy SEO từ `seoContents` với `entityType = 'collection'` + `entitySlug = slug`.
- Routes:
  - `/[locale]/collections` (`app/[locale]/(marketing)/collections/page.tsx`):
    - Dùng namespace `CollectionsPage` cho meta + text.
    - Gọi `listCollections()` và render grid: `name`, `shortDescription`, `itemCount`.
  - `/[locale]/collections/[slug]` (`app/[locale]/(marketing)/collections/[slug]/page.tsx`):
    - Header `SectionHeader` với `collection.name` + phần mô tả.
    - Grid `SkinCard` cho tất cả skins trong collection.
    - Nếu không có skin → hiển thị `CollectionsPage.empty_state`.

### 2. Related engine (blog ↔ entity)

- Tạo `features/related/related-queries.ts` với hàm:
  - `getRelatedArticlesForEntity(entityType, slug)`:
    - Đọc toàn bộ blog từ `getAllBlogPosts()`.
    - `skin` → lọc bài có `relatedSkins` chứa `slug`.
    - `market` → lọc bài có `relatedMarkets` chứa `slug`.
    - `collection` → hook sẵn cho `relatedCollections` (nếu thêm vào frontmatter sau).
    - Trả tối đa 6 bài.
- Tạo block UI `components/related/RelatedArticlesBlock.tsx`:
  - Nhận `entityType` + `slug`, gọi `getRelatedArticlesForEntity`.
  - Nếu có bài → render grid các card nhỏ (category, title, description) link tới `/blog/[slug]`.
  - Nếu không có → return `null` (không chiếm chỗ).

### 3. Tích hợp related vào trang skin

- Sửa `SkinDetailPage` (`app/[locale]/(marketing)/skins/[slug]/page.tsx`):
  - Import `RelatedArticlesBlock`.
  - Sau `SkinSeoContent` render thêm:

    ```tsx
    <RelatedArticlesBlock entityType="skin" slug={skin.slug} />
    ```

- Với seed blog hiện tại, `relatedSkins` trong frontmatter của các bài MDX đã trỏ tới `ak-47-redline`, nên khi mở `/en/skins/ak-47-redline` sẽ thấy section **Related articles** tự động liệt kê các bài blog tương ứng.