### Đã triển khai tiếp P6 + R6 cho `/markets`

- **Thêm layer `features/markets` để query list markets**  
  - `features/markets/types.ts`:  
    - `MarketsSearchParams` (q, type, crypto, instantSell, sort, page) đúng ý P6 nhưng phase 1 mới dùng `q`, `sort`, `page`.  
    - `MarketListItem` với các field hiện có trong schema hiện tại: `id`, `slug`, `name`, `logoUrl`, `feePercent`, `isActive`.  
  - `features/markets/queries.ts`:
    - `listMarkets(params)` dùng Drizzle (`marketsSchema` + `db`) để:
      - Filter theo `q` (ilike `name`).  
      - Paginate (`PAGE_SIZE = 24`), tính `page` từ `searchParams`.  
      - Sort theo `sort`: `fee_asc`, `inventory_desc` (tạm dùng `id`), `trust_desc`/`updated` (tạm `id desc`).  
      - Trả `{ items: MarketListItem[], total, page, pageSize }`.

- **Nâng cấp trang `/[locale]/markets` từ placeholder thành list page thật**  
  - `app/[locale]/(marketing)/markets/page.tsx`:
    - Nhận thêm `searchParams: Promise<MarketsSearchParams>`.  
    - Gọi `listMarkets(searchParams)` để lấy data; tính `totalPages`.  
    - Header vẫn dùng i18n (`MarketsPage`), cộng thêm dòng thống kê: `X markets tracked`.  
    - Thêm form filter (server component):
      - Ô `q` (search market).  
      - Select `type` (`p2p` | `bot` | `hybrid` | all).  
      - Select `sort` (`trust_desc`, `fee_asc`, `inventory_desc`, `updated`).  
      - Nút `Apply filters`.  
    - List markets:
      - Grid card (2–3 cột) với:
        - Tên market, trạng thái Active/Inactive.  
        - Logo (nếu có).  
        - Box “Fee” hiển thị `%` nếu có, và box “Type” (tạm `Unknown` trong phase 1 vì schema chưa đủ).  
        - Link tới `/markets/[slug]`.  
    - Pagination đơn giản `Prev / Next` build URL bằng `URLSearchParams`, giữ lại filter hiện tại.

- **Phù hợp với P6 nhưng không phá schema hiện tại**  
  - Mình **chưa thay đổi `marketsSchema`** (chưa thêm các score/flags mới) để tránh lệch migrations; list page đang dùng những cột đã có (`name`, `slug`, `logo`, `feePercent`, `isActive`).  
  - Sau này nếu bạn mở rộng DB đúng như P6 (marketType, trustScore, safetyScore, supportsCrypto...), chỉ cần mở rộng `MarketListItem`, `listMarkets` và card UI để hiển thị thêm.