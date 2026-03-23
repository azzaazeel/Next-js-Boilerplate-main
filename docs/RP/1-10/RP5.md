### Đã triển khai tiếp theo P5 + R5 cho `/skins`

- **Mở rộng layer dữ liệu cho list skins**  
  - `features/skins/types.ts`: thêm `weapon`, `collection`, `volume24h` cho `SkinListItem` và định nghĩa `SkinsSearchParams` (`q`, `weapon`, `rarity`, `collection`, `sort`, `page`).  
  - `features/skins/queries.ts`:
    - `listSkins(params: SkinsSearchParams)` thay cho options cũ, hỗ trợ filter theo tên (`ilike fullName`), weapon, rarity, collection.  
    - Paginate cố định `pageSize = 24`, tính `page` từ `searchParams.page`.  
    - Aggregate `min(price)` làm `priceHint` và `max(volume24h)`; cho phép sort `updated` (mặc định), `price_asc`, `price_desc`, `volume_desc`.  

- **Nâng cấp trang `/[locale]/skins` thành list page đầy đủ filter + phân trang**  
  - `app/[locale]/(marketing)/skins/page.tsx`:
    - Nhận thêm `searchParams: Promise<SkinsSearchParams>`.  
    - Gọi `listSkins(searchParams)` và tính `totalPages`.  
    - Hiển thị tổng số skin (`X skins found`).  
    - Thêm form filter (server component):
      - Ô `q` (search theo tên).  
      - Select `weapon`, `rarity`, `collection` (text, hardcode phase 1).  
      - Select `sort` với 4 tuỳ chọn như trên.  
    - Giữ grid dùng `SkinCard` như trước, nhưng data đã đi qua query mới (có filter/sort/pagination).  
    - Thêm pagination đơn giản ở cuối (Prev/Next) build URL bằng `URLSearchParams`, giữ lại các filter hiện tại.

- **Sửa lỗi và đồng bộ với phần trước**  
  - Chỉnh join với `marketPricesSchema.volume24h` (đúng tên cột).  
  - Chỉnh tính `total` trong `listSkins` dùng `totalRows[0]?.count ?? 0`.  
  - Đồng bộ `getSkinPageData` với `mapSkinPageData` (ép `currency` về string, `seo` luôn `null | record`) để hết lỗi type và giữ dữ liệu skin detail hoạt động bình thường.

Giờ `/skins` đã bám đúng P5: có **search cơ bản, filter weapon/rarity/collection, sort giá/volume, pagination**, nhưng vẫn giữ được cấu trúc hiện tại của project (`features/*` + `tradecs2` components, i18n ở mức page).