
Đã triển khai xong theo **P1.md** và **R1.md**. Tóm tắt:

## 1. Data model (Bước 3 P1)

Trong **`src/models/Schema.ts`** đã thêm 6 bảng:

- **skins** – skin cơ bản (slug, weapon, skinName, fullName, rarity, collection, exteriorSupport, stattrak/souvenir, min/max float, image)
- **skin_variants** – biến thể (exterior, isStattrak, isSouvenir, variantSlug, displayName)
- **markets** – sàn (name, slug, feePercent, logo, isActive)
- **market_prices** – giá hiện tại theo variant + market (price, currency, volume24h, liquidityScore)
- **price_history_daily** – lịch sử theo ngày (variantId, marketId, date, avgPrice, salesCount), PK (variantId, marketId, date)
- **seo_contents** – nội dung SEO (entityType, entitySlug, title, intro, mdxBody)

Migration: **`migrations/0001_flawless_synch.sql`**. Chạy `npm run db:migrate` khi có DB.

## 2. Routes (Bước 4 P1)

Đã tạo đủ route trong **`src/app/[locale]/(marketing)/`**:

- `/` – trang chủ (6 block)
- `/search` – tìm kiếm
- `/skins` – danh sách skins
- `/skins/[slug]` – chi tiết skin
- `/markets` – danh sách markets
- `/markets/[market]` – chi tiết market
- `/collections/[slug]` – collection
- `/blog` – danh sách bài
- `/blog/[slug]` – bài viết

## 3. Design system (Bước 10 P1, R1)

Thư mục **`src/components/tradecs2/`** với 8 component:

- **SkinCard**, **PriceTable**, **PriceBadge**, **TrendBadge**, **MarketLogo**, **SectionHeader**, **SearchBar**, **ArticleCard**

Export qua **`src/components/tradecs2/index.ts`**.

## 4. Trang chủ (Bước 5 P1)

**`(marketing)/page.tsx`** có 6 block:

1. Hero + SearchBar  
2. Trending skins (placeholder)  
3. Top gainers/losers (TrendBadge mẫu)  
4. Popular collections (placeholder)  
5. Top markets (placeholder)  
6. Latest blog (placeholder)  

Dữ liệu thật sẽ gắn khi có API/DB.

## 5. Navigation & i18n

- **Layout (marketing)**: nav mới: Home, Search, Skins, Markets, Blog, About (và Sign in / Sign up).
- **`src/locales/en.json`** và **`fr.json`**: thêm namespace cho Index, SearchBar, SearchPage, MarketsPage, MarketDetailPage, SkinsPage, SkinDetailPage, CollectionDetailPage, BlogPage, BlogPostPage; RootLayout có thêm search/skins/markets/blog_link.

## 6. API contract (Bước 11 P1)

Stub trong **`src/app/[locale]/api/`**:

- **GET** `/api/home` – homepage data
- **GET** `/api/skins` – danh sách skins
- **GET** `/api/skins/[slug]` – skin + variants + prices
- **GET** `/api/skins/[slug]/history` – lịch sử giá
- **GET** `/api/markets` – danh sách markets
- **GET** `/api/search?q=...` – tìm skins

Trả về JSON rỗng/placeholder; sau sẽ nối DB hoặc backend thật.

## 7. AppConfig (R1)

- **`AppConfig.name`** đổi thành **`TradeCS2`**.
- **BaseTemplate** description đổi thành mô tả TradeCS2.

---

**Cách chạy:** `npm run dev` (hoặc `bun run dev` nếu dùng bun). Trang chủ và các route trên đã sẵn sàng; khi backend/DB có dữ liệu, chỉ cần thay stub bằng fetch/query thật.