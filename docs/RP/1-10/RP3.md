### Mình đã triển khai tiếp P3 + R3 như sau

- **Bổ sung layer query + mapper đúng kiểu `app = route, features = query + mapper`**  
  - Thêm `features/skins/mapper.ts` với `mapSkinPageData`, nhận raw data (skin, variants, prices, seo, history) và group theo variant, tính `cheapest`, sort theo giá, đồng thời map sang `SkinDetailResponse`-style cho UI/API.  
  - Mở rộng `features/skins/queries.ts`:
    - Import thêm `priceHistoryDailySchema`, `seoContentsSchema`, `and`, `asc`, `inArray`.  
    - Thêm `getSkinPageData(slug)`:
      - Lấy `skin` bằng `db.query.skinsSchema.findFirst` theo `slug`.  
      - Lấy `variants` sort theo `id`.  
      - Lấy `prices` chỉ cho các `variantIds` (sửa theo góp ý R3: dùng `inArray(marketPricesSchema.variantId, variantIds)`), join `markets` để có `marketName`, `marketSlug`, `marketLogo`.  
      - Lấy `seo` với `entityType = 'skin'` + `entitySlug = slug` (sửa theo R3 để tránh trùng với market/collection).  
      - Lấy `history` chỉ theo `variantIds` (không quét cả bảng).  
      - Convert numeric `price` sang string.  
    - Chỉnh `getSkinDetailBySlug` dùng `getSkinPageData` + `mapSkinPageData` rồi flatten tất cả `priceGroups` thành `prices[]` cho API `/api/skins/[slug]` (vẫn giữ hợp đồng trả về `skin` + `prices` đơn giản).

- **Cập nhật schema `seo_contents` cho đúng P3/R3**  
  - Trong `models/Schema.ts` thêm cột `faqJson` cho `seoContentsSchema` để sau này lưu JSON FAQ như P3 định nghĩa.

- **Tách UI của trang skin detail thành các component riêng (theo spirit mục 5–7 P3)**  
  - Thêm `components/tradecs2/SkinHeader.tsx`: nhận `skin` (fullName, weapon, rarity, collection, imageUrl) và render layout ảnh + badge weapon/rarity/collection, dùng `next/image` và Tailwind, không chứa logic domain.  
  - Thêm `components/tradecs2/SkinPriceTabs.tsx`:
    - Nhận `groups` (mỗi group = 1 variant + list rows + cheapest) + `labels` (sectionTitle, lowestLabel, marketColumn, priceColumn, volumeColumn, noPrices) để không hard-code text, hợp với i18n.  
    - Render mỗi variant trong một card với bảng market + giá + volume, highlight cheapest theo label.  
  - Thêm `components/tradecs2/SkinSeoContent.tsx`: nhận `seo` (title, intro, mdxBody), render đơn giản (phase 1: text/HTML thường, sau nâng MDX).  
  - Export tất cả trong `components/tradecs2/index.ts` (`SkinHeader`, `SkinPriceTabs`, `SkinSeoContent`) để dùng thống nhất như bộ TradeCS2 UI.

- **Nâng cấp trang `/[locale]/skins/[slug]` để dùng đúng query + mapper + component**  
  - Trong `app/[locale]/(marketing)/skins/[slug]/page.tsx`:
    - Import `notFound`, `SkinHeader`, `SkinPriceTabs`, `SkinSeoContent`, `getSkinPageData`, `mapSkinPageData`.  
    - `generateMetadata`:
      - Lấy `slug`, gọi `getSkinPageData` + `mapSkinPageData`.  
      - Nếu không có data hoặc không có `skin` → trả `title: t('not_found_title')`.  
      - Ngược lại dùng `t('meta_title', { name: data.skin.name })`, `t('meta_description', { name: data.skin.name })` (bám đúng style i18n).  
    - Page component:
      - Set locale + `t('SkinDetailPage')`.  
      - Gọi `getSkinPageData` + `mapSkinPageData`; nếu không có data/skin → `notFound()`.  
      - Render:
        - `<SkinHeader>` với `fullName = skin.name`, `rarity`, `imageUrl` (weapon/collection tạm để rỗng/null, sẽ map thêm khi enrich schema/mapper).  
        - `<SkinPriceTabs>` với `groups = data.priceGroups` và `labels` lấy từ i18n (`price_section_title`, `lowest_label`, `table_market`, `table_price`, `table_volume`, `no_prices`).  
        - `<SkinSeoContent>` truyền `title`, `intro`, `mdxBody` từ `data.seo` nếu có.  

- **Điều chỉnh nhỏ khác bám P3/R3**  
  - `features/skins/queries.ts` giờ dùng `db.query.skinsSchema`/`skinVariantsSchema`/`seoContentsSchema` đúng pattern Drizzle hiện có trong repo (không tách sang `db/schema/*` để tránh refactor nặng, nhưng vẫn giữ domain model như P3).  
  - Linter chạy sạch trên tất cả file mới/chỉnh sửa.

Nếu bạn muốn bám tiếp P3/P4, bước hợp lý kế tiếp là: (1) mở rộng `SkinHeader` và mapper để map luôn `weapon`, `collection`; (2) bắt đầu dùng `history` để vẽ chart block riêng (`SkinChart`) như P2/P3, hoặc (3) triển khai tương tự cho `markets` (`getMarketPageData`, `MarketHeader`, `MarketPriceTable`).