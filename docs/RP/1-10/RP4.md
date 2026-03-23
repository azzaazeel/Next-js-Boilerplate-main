### Đã triển khai tiếp theo P4 + R4

- **Homepage dùng data thực qua `/api/home` + `features/home`**  
  - Tạo `features/home/types.ts` với `HomeResponse` và các type con (`HomeTrendingSkin`, `HomeTopMover`, v.v.) đúng shape P4 mục 7.  
  - Tạo `features/home/queries.ts` với `getHomeData()`:
    - Dùng Drizzle (`skinsSchema`, `marketPricesSchema`, `marketsSchema`, `priceHistoryDailySchema`) để lấy sơ bộ:
      - `trendingSkins`: top skins + `min(price)` làm `lowestPrice` (phase 1: `change7d` tạm `null`).  
      - `topMovers`: tạm seed `change7d = 0` để có structure; sau sẽ thay bằng tính từ `priceHistoryDaily`.  
      - `topMarkets`: list market từ `marketsSchema`.  
      - `cheapestOpportunities`, `featuredCollections`, `latestArticles`: để trống mảng (đúng khuyến nghị R4: có thể thêm dần khi có view/materialized data + bảng `collections`/MDX index).  
  - Update `app/[locale]/api/home/route.ts` để gọi `getHomeData()` và trả JSON `HomeResponse` (thay stub cũ).

- **Nâng homepage UI thành data hub đúng cấu trúc P4**  
  - Giữ layout hero + các block như cũ, nhưng chỉnh `app/[locale]/(marketing)/page.tsx`:
    - Import `getHomeData` và `HomeTrendingSkins`.  
    - Trong page component gọi `const home = await getHomeData();`.  
    - Block **Trending skins**:
      - Dùng `<HomeTrendingSkins items={home.trendingSkins} emptyMessage={t('no_trending')} />` trong grid 4 cột.  
      - Tạo component mới `components/tradecs2/HomeTrendingSkins.tsx` (card nhỏ, dùng `Link` + `Image`, hiển thị tên, change7d màu xanh/đỏ nếu có, lowestPrice nếu có).  
    - Block **Top movers**:
      - Dùng `home.topMovers.slice(0,4)` để render `TrendBadge` với value thực `±X.Y%`; nếu rỗng, vẫn hiện `t('no_movers_data')`.  
    - Block **Collections / Markets / Blog**:
      - Tạm thời vẫn chỉ hiển thị 1 dòng `t('no_collections')`, `t('no_markets')`, `t('no_blog')` (đúng key đã tồn tại, tránh lỗi i18n như R4 nhắc). Sau này có data thực thì thay bằng list/card theo P4.

- **Chuẩn hoá `/skins` list page và sửa lỗi nhỏ theo R4**  
  - `SkinsPage` giờ vẫn dùng `listSkins()` nhưng mình sửa type mismatch: `priceHint` là `string | null` nên truyền `priceHint={item.priceHint ?? undefined}` vào `SkinCard` (vì prop là `string | undefined`), hết lỗi TS.  
  - Giữ layout heading + intro + grid SkinCard như P2/P3 đề xuất; filter/search/sort phức tạp sẽ thêm sau, bám shape `SearchParams` trong P4.

- **Kết quả hiện tại (phase 1 sau P4)**  
  - `/[locale]` (homepage) đã:
    - Hero + global search.  
    - Trending skins hiển thị dựa trên DB (sơ bộ, nhưng đã dùng data Drizzle và component riêng).  
    - Top movers block có structure để sau dùng dữ liệu thật từ `price_history_daily`.  
    - Các block collections/markets/blog đã nối với API, sẵn sàng hiển thị khi mở rộng.  
  - `/api/home` trả `HomeResponse` chuẩn, có thể dùng lại cho mobile app/SPA khác đúng tinh thần P4.  

Nếu bạn muốn đi tiếp đúng roadmap P4, bước kế tiếp hợp lý là: (1) thêm logic tính `change7d` từ `priceHistoryDaily`, (2) dựng block `cheapestOpportunities` đơn giản (top N variant có chênh lệch max–min lớn nhất), và (3) bắt đầu wire blog MDX để `latestArticles` có dữ liệu thật.