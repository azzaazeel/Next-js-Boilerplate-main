### Tóm tắt những gì đã triển khai tiếp theo P2 + R2

- **Tạo layer `features/skins` đúng spec P2**  
  - Thêm `src/features/skins/types.ts` với các type: `SkinListItem`, `SkinDetail`, `SkinPriceRow`, `SkinDetailResponse` để tách rõ DTO khỏi Drizzle schema.  
  - Thêm `src/features/skins/queries.ts` dùng Drizzle (`db` + `skinsSchema`, `skinVariantsSchema`, `marketPricesSchema`, `marketsSchema`) để:
    - `listSkins({ page, pageSize })`: query danh sách skin, join sang `market_prices` để lấy `min(price)` làm `priceHint`, trả về `{ items, total, page, pageSize }`.
    - `getSkinDetailBySlug(slug)`: tìm skin theo `slug` và lấy bảng giá theo market (join `skin_variants` → `market_prices` → `markets`), map thành `SkinDetailResponse` với `skin` + `prices` (dùng được ngay cho `PriceTable`).

- **Nâng cấp API `/api/skins` theo hướng “app chỉ route, logic dồn về features”**  
  - `src/app/[locale]/api/skins/route.ts`: bỏ stub, gọi `listSkins()` từ `features/skins/queries` và trả JSON `{ items, total, page, pageSize }`.  
  - `src/app/[locale]/api/skins/[slug]/route.ts`: bỏ stub, gọi `getSkinDetailBySlug(slug)` và trả `{ slug, skin, prices }` (đúng tinh thần tách core market data ra API).

- **Biến trang `/skins` thành list thực, dùng DB + component TradeCS2**  
  - `src/app/[locale]/(marketing)/skins/page.tsx`:
    - Import thêm `SkinCard` và `listSkins`.  
    - Trong server component, sau khi set locale + `t`, gọi `const { items } = await listSkins();`.  
    - Nếu rỗng thì hiển thị `t('empty_state')` như cũ; nếu có data thì render grid Tailwind (`sm:grid-cols-2`, `md:grid-cols-3`, `lg:grid-cols-4`) với `SkinCard` cho từng skin: `slug`, `name`, `imageUrl`, `rarity`, `priceHint`.  
  → Trang `/skins` giờ đã là “hub skins” đọc trực tiếp từ schema Drizzle, khớp cấu trúc đề xuất trong P2 (route chỉ render, query nằm ở `features/skins`).

- **Biến trang `/skins/[slug]` thành skin detail có PriceTable thật**  
  - `src/app/[locale]/(marketing)/skins/[slug]/page.tsx`:
    - Import `getSkinDetailBySlug`.  
    - Trong page, sau khi set locale, gọi `const detail = await getSkinDetailBySlug(slug);`.  
    - Tiêu đề: ưu tiên `detail.skin?.name`, fallback `slug.replace(/-/g, ' ')`.  
    - Block price table: `<PriceTable rows={detail.prices} emptyMessage={t('no_prices')} />`.  
    - Nếu `detail.skin === null` (không tìm thấy), hiển thị `t('empty_state')`.  
  → Trang skin detail giờ đã theo đúng phần “Skin detail page nên chia component thế nào” trong P2 (mới đi bước đầu: header + price table; sau có thể tách thêm `SkinHeader`, `SkinVariantTabs`, `SkinChart`, v.v.).

Nếu bạn muốn bước tiếp theo, mình có thể: (1) bổ sung `collectionsSchema` + query/route `/markets` và `/markets/[slug]` theo đúng cây P2, hoặc (2) triển khai tiếp các component con cho skin detail (`skin-header`, `skin-price-table`, `skin-chart`, …) để bám sát hơn spec P2.