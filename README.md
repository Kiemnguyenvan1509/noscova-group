# NOSCOVA GROUP — Website (Next.js)

Website giới thiệu NOSCOVA GROUP (3 mảng: máy oxy cao áp HPO, vật liệu thép, peptide & skin booster): song ngữ EN/VI, giao diện navy và vàng champagne theo concept "Light from Above".

## Chạy dự án

```bash
npm install
npm run dev      # http://localhost:3000 (màn hình chọn ngôn ngữ)
npm run build && npm start
```

## Công nghệ

- **Next.js 16** (App Router, SSG, Turbopack) + TypeScript
- **Tailwind CSS v4**: design tokens khai báo trong `src/app/(frontend)/globals.css` (`@theme`)
- **Motion** (`motion/react`):
  - Lộ chữ theo từng từ, hiện dần khi cuộn, đếm số
  - Parallax, hàng sản phẩm cuộn ngang theo thanh cuộn
  - Lọc có layout animation, chuyển trang mềm (450ms)
- **Lenis**: cuộn mượt, tự tắt khi người dùng bật `prefers-reduced-motion`
- **next-intl**: đường dẫn `/en`, `/vi`; chuỗi giao diện nằm trong `messages/*.json`. Địa chỉ gốc `/` là màn hình chọn ngôn ngữ, chọn xong sẽ hiện lời chào (Preloader) rồi vào trang chủ

## Cấu trúc

```
src/
  app/(frontend)/(gate)/    Màn hình chọn ngôn ngữ ở "/"
  app/(frontend)/[locale]/  7 trang + trang chi tiết lĩnh vực / sản phẩm / tin tức, template.tsx (chuyển trang)
  app/(frontend)/api/contact/  API form liên hệ → lưu Payload, Turnstile, email
  app/(payload)/         REST /api + GraphQL (Payload, không có giao diện admin)
  app/sitemap.ts, robots.ts
  components/layout/     Header (glass, ẩn khi cuộn xuống), menu mobile, Footer, Preloader, BackToTop, GridLines
  components/motion/     Reveal, SplitText, Counter, Parallax, SmoothScroll
  components/sections/   HeroSlider, BusinessGrid, ProductRail, ProductGrid, NewsList, Accordion, ContactForm…
  content/               Kiểu dữ liệu + nội dung mẫu (nguồn cho script seed)
  payload/               Collections, globals, phân quyền
  payload.config.ts      Cấu hình Payload (Postgres/SQLite, i18n, SEO, email)
  seed/seed.ts           Nạp dữ liệu mẫu vào CMS
```

## Cảm hứng thiết kế

- **Thương hiệu:** tường navy có đèn rọi và chữ champagne (từ ảnh logo), giữ nguyên file logo gốc.
- **Mrittik:** đường lưới dọc, chữ watermark viền mờ phía sau, card chú thích lệch đè lên ảnh, bộ đếm số, nút "UP" dạng ô vuông.
- **Tadao:** lưới ô có số viền lớn, slider hero có thanh tiến trình, dịch vụ dạng accordion, mạng xã hội dạng "FB — IN — YT".

## Trang quản trị `/admin` (tự dựng, theo skill admin-ui-design)

- **Nền tảng:** Next.js gọi Payload Local API qua Server Actions (`src/lib/admin/*`). Mỗi action kiểm tra đăng nhập ở dòng đầu.
- **Đăng nhập:** `/admin/dang-nhap`. Đăng nhập sai nhiều lần sẽ bị khoá 10 phút. Sau 30 phút không thao tác sẽ tự đăng xuất (có cảnh báo trước 60 giây).
- **Cấu hình nội dung:** mọi mục khai báo trong `src/lib/admin/schema.ts`; một bộ form và danh sách dùng chung cho tất cả.
- **Song ngữ:** chuyển tab VI/EN khi nhập.
- **Lưu và đăng:** thanh Lưu dính dưới màn hình. Có Nháp / Đăng lên website. Lỗi báo đúng ô và đúng nguyên nhân.
- **Ảnh:** được thu nhỏ trên trình duyệt trước khi tải lên. Ảnh không còn dùng sẽ được dọn.
- **Trình soạn thảo:** Tiptap, lưu dạng JSON. Website hiển thị bằng `RichContent` theo danh sách thẻ an toàn.
- **Thùng rác:** xoá mềm, khôi phục được trong 30 ngày.
- **Màu:** token `--color-admin-*` trong `src/app/(admin)/admin/admin.css`.

## Payload CMS (chạy ngầm)

- **Payload 3.97** chạy chung app Next.js (Next **16.5.3**, React **19.2.9**, đã ghim cứng phiên bản; Payload 3.97 chỉ nhận Next 16 từ 16.4.5).
- **Ngôn ngữ:** nội dung song ngữ EN/VI (`localization`), giao diện admin có tiếng Việt và tiếng Anh.
- **Phân quyền:** Admin có toàn quyền. Editor sửa được nội dung, không quản lý người dùng hay cài đặt.
- **Collections:** Businesses, Products (nháp/xuất bản, lịch sử phiên bản, thư viện ảnh), Services, Projects, Partners, News, Leadership, Milestones, Contact inquiries (hộp thư), Media, Users.
- **Global:** Site settings (thông tin công ty, slide banner, số liệu, tầm nhìn/sứ mệnh, email nhận liên hệ, GA4/GTM) và Legal (chính sách bảo mật, điều khoản, nội dung banner cookie).
- **Cookie:** banner đồng ý cookie; GA4/GTM chỉ tải sau khi khách đồng ý.
- **SEO:** plugin SEO cho sản phẩm, tin tức, lĩnh vực, dự án.
- **Tự cập nhật website:** sửa nội dung trong admin là website tự revalidate.
- **Dữ liệu frontend:** `src/lib/cms.ts` đọc với `locale: "all"`.

### Database

| Môi trường | `DATABASE_URI` | Ghi chú |
|---|---|---|
| Local | để trống, hoặc `file:./noscova.db` trong `.env.development.local` | Dùng SQLite; file `.local` chỉ có tác dụng với `npm run dev` |
| Supabase self-host | `postgresql://postgres.<POOLER_TENANT_ID>:<PASSWORD>@<SUPABASE_HOST>:5432/postgres` | Pooler, **schema `noscova`** (`DATABASE_SCHEMA`) |

Schema `noscova` đã được tạo sẵn trong Supabase "Shared Clients".

**Lần đầu kết nối Postgres:**
1. Điền `DATABASE_URI` vào `.env`.
2. Chạy `npm run dev`: Payload tự tạo bảng trong schema `noscova`.
3. Chạy `npm run seed`.
4. Trước khi lên production, chạy `npm run migrate:create init` rồi commit thư mục `src/migrations`.

### Lệnh

```bash
npm run dev               # website tại http://localhost:3000
npm run seed              # nạp nội dung mẫu song ngữ + ảnh (chỉ chạy khi DB trống)
SEED_FORCE=1 npm run seed # xoá và nạp lại
npm run seed:legal        # nạp chính sách bảo mật / điều khoản mẫu (chỉ điền khi còn trống)
npm run generate:types    # cập nhật src/payload-types.ts
```

### Triển khai trên VPS (aaPanel + Docker)

Supabase chạy cùng VPS và mở pooler ở `127.0.0.1:6643` (transaction mode; session mode 5442 chỉ cho 20 kết nối, không đủ cho build), nên app dùng mạng của máy chủ (`network_mode: host`).

```bash
git clone https://github.com/Kiemnguyenvan1509/noscova-group.git /www/wwwroot/noscova && cd /www/wwwroot/noscova
cp .env.example .env            # điền DATABASE_URI (…@127.0.0.1:6643/postgres), PAYLOAD_SECRET, NEXT_PUBLIC_SITE_URL, SEED_ADMIN_*
sh scripts/vps-seed.sh          # lần đầu: tạo bảng trong schema noscova + dữ liệu mẫu + ảnh vào ./media
docker compose up -d --build    # .env được mount dạng build secret, không lưu vào image
```

- Cập nhật code: đẩy lên nhánh `main` là web tự cập nhật (GitHub gọi webhook "noscova-deploy" trong aaPanel (App Store → WebHook) → `scripts/deploy.sh`). Bản mới được chạy thử trước, lỗi thì web giữ bản cũ. Nhật ký: `.git/deploy.log`.
- Sửa `.env` xong thì chạy tay: `FORCE=1 bash scripts/deploy.sh`.
- File SQL mới trong `scripts/sql` tự chạy một lần trước khi dựng, sau khi đã sao lưu.
- Trong aaPanel, tạo reverse proxy cho domain trỏ tới `http://127.0.0.1:3020`, rồi bật SSL.
- Ảnh upload nằm trong thư mục `media/` của dự án (đã nằm trong bản sao lưu hằng ngày).
- Bản test trên subdomain: đặt `NOINDEX=1` để Google không index; xoá biến này khi lên tên miền chính.

### Sao lưu và khôi phục

aaPanel → Cron chạy `scripts/backup.sh` mỗi ngày, lưu vào `/www/backup/noscova`: dữ liệu (schema `noscova`), ảnh `media/` và `.env`. Giữ 7 ngày gần nhất và các bản Chủ nhật trong 5 tuần.

Khôi phục (thay toàn bộ dữ liệu và ảnh hiện tại bằng bản đã chọn):

```bash
cd /www/wwwroot/noscova && bash scripts/backup.sh          # giữ lại hiện trạng trước
mkdir -p /tmp/khoiphuc && tar -xzf /www/backup/noscova/<file>.tar.gz -C /tmp/khoiphuc
docker exec -i sbshared-db pg_restore -U postgres -d postgres --clean --if-exists --no-owner --single-transaction < /tmp/khoiphuc/db.dump
cp -a /tmp/khoiphuc/media/. media/ && rm -rf /tmp/khoiphuc
FORCE=1 bash scripts/deploy.sh
```

### Form liên hệ

Lưu vào **Contact inquiries**. Có honeypot và rate limit (5 lần / 10 phút / IP). Hai phần sau chỉ bật khi điền biến môi trường:
- **Cloudflare Turnstile:** `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`.
- **Email thông báo qua SMTP:** `SMTP_*`, `CONTACT_TO`.

## Việc tiếp theo

1. Nâng Next.js lên 16.4.5 trở lên: bản 15.4.11 còn lỗ hổng đã công bố và Payload 3.97 không hỗ trợ 15.5.
2. Tạo migration `init` cho Postgres trước khi lên production.
3. Cấu hình SMTP, Turnstile và GA4 thật.
4. Thay nội dung mẫu bằng dữ liệu thật của khách (ảnh thép, peptide; chính sách đã được luật sư duyệt).
