# Nhật ký — Antigravity OS

Mới nhất ở trên. Đọc tệp này **trước khi bắt tay vào việc**, đừng suy lại từ đầu
từ mã nguồn.

Sổ này KHÔNG chép lại git log — git đã ghi từng thay đổi và lý do rồi. Sổ giữ
đúng phần git không giữ được: trạng thái bắc qua nhiều phiên, việc nằm ngoài
kho, và những kết luận đã kiểm chứng để khỏi kiểm lại.

⚠️ `docs/luu-tru/implementation-status-2026-07.md` (trước ở `docs/`) tự nhận là
"sổ chạy" nhưng dừng ở 2026-07-23. Nó là ảnh chụp kiến trúc, KHÔNG phải nhật
ký — đừng tin phần trạng thái trong đó.

Kho anh em: `D:\vinhomes_ha_long_xanh` (halongxanh360.vn) — nơi bài được đăng tới.

---

**Lệnh của chị 13/09 (giữa vòng 76): chạy tới hết VÒNG 80 thì DỪNG và báo cáo
chi tiết những gì đã làm.** ĐÃ DỪNG sau vòng 80 (báo cáo gửi trong hội thoại
13/09). Phiên sau chỉ chạy tiếp khi chị nói.

## 28/12/2026 (vòng 106) — Đăng nhập được khi mở link từ Zalo

Một người không rành công nghệ mở link từ Zalo và kẹt ở màn Google "Không tìm thấy
tài khoản này"; mỗi lần quay ra nhắn tin lại phải làm lại từ đầu. Màn đó là của
Google, không sửa được, nên sửa phần trước và sau nó:

- **Nhận ra khung web trong ứng dụng** (`domain/auth/trinh-duyet-nhung.ts`): trang
  đăng nhập mời "Mở bằng Chrome" (Safari trên iPhone) trước, kèm cách bấm tay khi
  nút không chạy. Vẫn còn đường đăng nhập tại chỗ.
- **Gỡ rối cho màn Google** (`login/cua-google.tsx`): tự mở khi người dùng từ Google
  quay lại mà chưa vào được.
- **Đưa biểu tượng ra màn hình** (`manifest.ts`, `bat-dau/dua-ra-man-hinh.tsx`): một
  nút, chỉ hiện trên điện thoại khi Chrome cho phép. iPhone chưa mời.
- Phiên đăng nhập 7 → 90 ngày; lượt sang Google 10 → 30 phút. Nút thoát trên điện
  thoại nằm trong ô "Tài khoản" có chữ, thay cho một biểu tượng trần.

**Chưa thử trên máy thật:** địa chỉ `intent:` / `x-safari-https:` có được Zalo cho
chạy không, và tên đúng của dòng "mở bằng trình duyệt" trong menu Zalo.

## 24/12/2026 (vòng 105) — Địa chỉ gốc là trang giới thiệu, ai mở cũng xem được

Người quen của chủ dự án hỏi vì sao mỗi lần vào xem lại phải xin quyền. Đo được:
địa chỉ chính `antigravity-seo-automation.vercel.app` mở bình thường, còn MỌI địa
chỉ phụ do Vercel sinh ra (có thêm chữ và số, kể cả bản xem trước của PR) nằm sau
Vercel Authentication, người ngoài phải xin duyệt. Đó là mặc định của Vercel và
nên giữ: bản xem trước là mã chưa duyệt. Cách đúng là chỉ gửi địa chỉ chính. Chưa
xác nhận được người đó đã mở link nào.

Địa chỉ chính trước đây lại đẩy thẳng sang màn đăng nhập, nên gửi đi cũng chẳng có
gì để xem. Giờ `/` là trang giới thiệu công khai (`src/app/page.tsx`), đã đăng nhập
thì vẫn vào thẳng Trang chủ. Dán link vào Zalo, Facebook có ảnh và mô tả
(`opengraph-image.png`). `robots.txt` chỉ mở đúng trang gốc cho máy tìm kiếm.

## 23/12/2026 (vòng 104) — Email mỗi sáng, và soát số liệu trước khi đăng

**Soát số liệu** (`domain/bai-viet/so-lieu.ts`, `soat-so-lieu.tsx`): giá, ngày, con
số trong bài được tô vàng; đúng thì bấm vào, sai thì sửa. Số nào người dùng đã tự
nhập trong mô tả doanh nghiệp thì không tô. Máy không kết luận số nào đúng. Đăng
thẳng lên trang khi còn chỗ chưa soát thì hỏi lại một lần; bản nháp thì không hỏi.
Dấu "đã soát" nằm trên trình duyệt của người đọc, không phải trong CSDL. Số viết
bằng chữ ("hai triệu") thì chưa bắt được.

**Email buổi sáng** (`lich-dang/thu-sang.server.ts`): cron thứ hai lúc 07:00-07:59,
báo bài viết xong, bài hỏng, hoặc hết chủ đề. Một người một thư. Chống gửi hai lần
bằng cách đánh dấu lượt TRƯỚC khi gửi, câu lệnh chỉ ăn khi bản ghi chưa ai sửa.
Nút trong thư đi qua `/api/v1/mo` để đăng nhập xong vào đúng bài (danh sách trắng ở
`duong-ve.ts`). Ngừng nhận: GET chỉ hỏi, POST mới tắt, vì bộ quét thư tự mở link.

**Bật email** cần hai biến trên Vercel: `EMAIL_GUI_TAI_KHOAN` (địa chỉ Gmail) và
`EMAIL_GUI_MAT_KHAU` (mật khẩu ứng dụng, tạo ở myaccount.google.com/apppasswords,
cần xác minh 2 bước). Thiếu thì app không gửi gì và không hiện ô email. Đã thử gửi
từ bản build tới một máy chủ thư giả (cổng 465). CHƯA thử với Gmail thật; có nút
"Gửi thư mẫu" trong lịch tự viết để thử.

`nodemailer` ghim 10.6.4: mọi bản dưới 10.1.4 có lỗ hổng đã công bố, còn dòng 11
mới ra ngày 22/12.

## 22/12/2026 (vòng 103) — Người không biết kỹ thuật vẫn làm được

**Khoá AI.** Gợi ý mặc định đổi từ DeepSeek (phải nạp tiền) sang Google Gemini
(miễn phí, không cần thẻ), kèm chỉ dẫn từng nút và nút Dán (`lay-khoa-google.tsx`).
Khoá Gemini mới luôn đi với `gemini-3.5-flash-lite`: bản Flash đầy đủ chỉ được
khoảng 20 lượt/ngày ở mức miễn phí, bản Lite khoảng 500 (số người dùng đọc được,
Google không công bố). Đừng đổi về bản đầy đủ nếu chưa đo lại.

**Chưa có website.** Cột `website` vẫn bắt buộc, nên ghi địa chỉ giữ chỗ
(`chua-co-website.ts`). Chỗ nào ĐỌC địa chỉ để hiện hoặc đưa cho AI phải qua
`webThat`/`tenMienHien`.

**Nối WordPress một nút** (`wordpress-mot-cham.ts`): đưa sang màn chấp thuận có
sẵn của WordPress rồi quay lại đúng bài đang mở. Mật khẩu ứng dụng về trên địa
chỉ (WordPress quy định), nên callback đọc xong chuyển hướng ngay. Bước tìm màn chấp
thuận đã thử với ba trang thật của wordpress.org, nhờ đó sửa được lỗi mất thư mục
con (`ten-mien.vn/blog`) ở cả lúc nối lẫn lúc đăng. Bấm đồng ý và đăng bài thật
thì CHƯA thử.

**Báo lỗi AI**: câu dễ hiểu ở ngoài, mã lỗi gấp trong "Chi tiết kỹ thuật"
(`loi-ai-de-hieu.ts`, `CauLoi`).

**Còn khó cho người thường:** đưa website tự dựng lên mạng vẫn cần GitHub và
Cloudflare. Lịch tự viết chưa tự đăng sang WordPress, bài nằm chờ ở Bài viết.

## 22/12/2026 (vòng 102) — Thiết kế lại giao diện: xoay quanh BÀI VIẾT, không quanh module

**Vấn đề gốc.** Một bài viết xong nằm rải ở tám kết quả rời; đọc, sửa, đăng phải
đi ba trang. Menu bản Đơn giản và bản Đầy đủ gọi cùng một trang bằng hai tên.

**Giờ:**
- Năm mục giống nhau ở cả hai bản: Trang chủ, Bài viết, Website, Trò chuyện,
  Công cụ (`dieu-huong.ts`). Bản Đầy đủ chỉ thêm nhóm "Nâng cao". Điện thoại có
  thanh dưới.
- `/outputs` gom job thành bài theo `upstreamJobIds` (`gom-bai.ts`), không thêm
  bảng nào. `/outputs/[id của job thân bài]` là nơi đọc, sửa, chọn tiêu đề, đăng.
  Mảnh không thuộc bài nào nằm ở tab "Kết quả khác".
- `/cong-cu` thay cho danh mục module ở bản Đơn giản. Cài đặt gom ba tab, gồm
  Khoá AI và Kết nối. Trang website chia bốn tab theo neo, neo cũ vẫn đúng.
- Biểu mẫu chỉ bày ô cần nghĩ; ô điền sẵn và ô tuỳ chọn nằm trong "Tuỳ chỉnh thêm".

**Phải nhớ:** tiêu đề bài lấy dòng ĐẦU của `headlines`, cùng một hàm với lúc đăng
(`van-ban-bai.ts`). Tách hai bản là trang hiện một tiêu đề, web nhận tiêu đề khác.

## 22/12/2026 (vòng 101) — Giữ 100 suất cấp quyền Google cho chủ dự án

App chưa được Google thẩm định thì TỔNG CỘNG 100 người, cả đời dự án, cấp được
quyền Drive/Sheets/Search Console; không đặt lại được. Đăng ký vừa mở (vòng 100)
nên người lạ có thể dùng hết suất đó. Giờ chỉ workspace gốc nối được, chặn ở máy
chủ chứ không chỉ giấu nút. Thẩm định xong: `GOOGLE_DA_THAM_DINH=1`. Đăng nhập
thường chỉ xin tên + email nên không bị giới hạn này.

## 22/12/2026 (vòng 100) — Ai có Gmail cũng vào được; người mới chỉ còn hai bước

**Chủ dự án chốt:** bỏ cách đăng nhập rườm rà, ai cũng đăng nhập được; thêm tự
động hoá, bớt thao tác. Làm trên nhánh + PR, chưa gộp.

**Đăng nhập.** Trước: chỉ email được thêm tay mới vào được. Giờ mỗi email Google
đã xác minh tự có tài khoản + workspace RIÊNG (`mo-tai-khoan.server.ts`). Công
tắc đóng: `DANG_KY_MOI=dong`. Người bị khoá không vào lại được, kể cả bằng tài
khoản Google khác cùng email.

**Hai lỗ hổng chỉ thành nguy hiểm khi người lạ vào được, đã vá:**
- Module đăng bài rơi về `VINHOMES_*` khi dự án chưa nối website, tức người lạ
  đăng được bài lên halongxanh360. Giờ chỉ workspace GỐC (cũ nhất) được dùng.
- Khối địa chỉ và ảnh của bộ dựng web đặt chữ trần vào thuộc tính JSX; một dấu
  `"` là thoát ra thành mã, mà bản xem thử chạy mã đó trên máy chủ. Mọi thuộc
  tính giờ qua `chu()`. `ve-trang-ma-la.test.ts` nhét chữ phá vào mọi khuôn khối.
- Địa chỉ người dùng gõ (quét web, WordPress, trang tự code) bị chặn nếu trỏ về
  mạng nội bộ (`fetch-cong-khai.ts`). Còn hở: DNS đổi giữa lúc kiểm và lúc gọi.

**Hạn mức** (`han-muc.ts`): 150 bước, 200 tin nhắn, 20 lần sitemap mỗi ngày, 20
dự án, 100 tài khoản mới/ngày. Workspace gốc miễn. CHƯA tính: phân tích
Analytics, kiểm khoá AI, quét website.

**Người mới.** Hai bước ngay tại Bắt đầu (`khoi-dong-nhanh.tsx`): tên + địa chỉ
website, rồi dán khoá AI (tự nhận ra hãng, lưu và kiểm trong một nút).

**Tự động hoá.** Nút "Bật tự viết mỗi ngày" (`bat-nhanh.server.ts`): AI chọn chủ
đề, các ô còn lại lấy từ hồ sơ dự án. Dự án chưa nối website thì lịch dừng sau
bước viết và để bài ở "Bài đã viết", thay vì ngày nào cũng báo hỏng ở bước đăng.
Cron đã bật thì giao diện thôi nhắc dán crontab.

**Đo 22/12:** `/api/v1/lich-dang/cron` trên trang thật vẫn trả 503 — Vercel chưa
có `CRON_SECRET` (A2).

## 30/09/2026 (vòng 99) — Soát khả năng tiếp cận CHÍNH Antigravity: 2 lỗi nghiêm trọng, 17 chỗ → 0

**Đóng vòng 98 trước:** trang thật trả `xemTruoc ok 122ms` và `anh ok 2×1 168ms`
— lần đầu tiên biết chắc `sharp` chạy được trên Vercel, thay vì cho là thế.

**Vòng này:** halongxanh360 — trang cho khách — đã soát tới 100 điểm từ 13/09.
Còn Antigravity, màn chủ dự án ngồi làm việc MỖI NGÀY, **chưa bao giờ đo**.

**Đo:** `scripts/soat-tiep-can.mjs` (mới, `npm run soat:tiep-can`) — axe-core,
chỉ luật WCAG 2.1 A/AA, chạy trên BẢN DỰNG THẬT và **sau khi đăng nhập** (thứ
Lighthouse không tự làm được; mật khẩu đọc từ tệp gieo, không in ra). 12 trang.
Kết quả: **2 loại vi phạm, đều mức nghiêm trọng, 17 chỗ.**

**1 · Tương phản chữ — 16 chỗ / 5 trang.** Hai nguyên nhân tách bạch:
- `text-muted-foreground/60` → `#9fa1af` trên nền trắng = **2,56**. Trớ trêu:
  đầu `globals.css` đã có hẳn một ghi chú "TƯƠNG PHẢN CHỮ MỜ" kể chuyện token
  này từng gây 392 lượt trượt và đã được chỉnh lên 5,98 — **rồi bộ sửa `/60`
  chồng lên phá đúng cái vừa sửa**. Kho có 23 chỗ như thế (/50 /60 /70 /80),
  bỏ hết phần `/NN`. Thêm luật vào chính ghi chú ấy: không bao giờ làm mờ
  token này nữa; muốn nhạt hơn thì tạo token mới CÓ ĐO.
- Huy hiệu xanh `--success` chế độ sáng: `#0a7d54` cho **4,49** trên nền
  `bg-success/10` — hụt đúng 0,01, tức bản cũ chưa bao giờ có biên an toàn.
  Tính lại và đổi sang `#097049` (5,30).

**2 · Vùng cuộn không dùng được bằng bàn phím — /pipelines.** Sơ đồ các bước
rộng hơn màn hình nên cuộn ngang; ai không dùng chuột thì không có cách nào
xem phần bị khuất. Thêm `tabIndex` + `role`/nhãn.

**3 · Thứ tự tiêu đề (Lighthouse bắt, axe bỏ qua vì là luật "nên làm"):** trang
đăng nhập nhảy từ `h1` thẳng xuống `h3`. `CardTitle` nhận thêm prop `bac` —
mặc định vẫn `h3` (phần lớn thẻ nằm dưới `h2` của mục), trang đăng nhập dùng
`h2`.

**Đo lại:** 12 trang · **0 vi phạm WCAG A/AA**. Lighthouse trang đăng nhập:
**Accessibility 98 → 100**, Best Practices 100. (SEO 63 là ĐÚNG Ý: công cụ nội
bộ phải chặn lập chỉ mục — không phải lỗi.) Chụp lại hai trang ở chế độ SÁNG
để chắc chữ phụ không thành nặng nề: chữ đọc được, ô nhập vẫn phân biệt rõ với
giá trị thật.

Cổng: tsc 0 · eslint 0 · vitest 568/568 · build 0 · **e2e 16/16**.
Gói mới: `@axe-core/playwright` (devDependency, MPL-2.0); `npm audit` 0.

## 30/09/2026 (vòng 98) — Tự kiểm bộ xử lý ẢNH; và gỡ nút thắt khiến mọi tệp `*.server.ts` không kiểm được

**Đóng vòng 97 trước:** CSP đã lên trang thật (đo: header đủ, có nonce, kèm
HSTS của Vercel và `X-Frame-Options: DENY`), phép tự kiểm xem thử vẫn đạt.

**Vòng này — cùng loại rủi ro, nhưng lần này đã xảy ra THẬT:** `sharp` là thư
viện NHỊ PHÂN, ngày 13/09/2026 nó hỏng **riêng trên Vercel** trong khi ở máy
vẫn chạy ("Failed to load external module sharp-…"), làm 500 cả trang dự án và
trang Bắt đầu. Đã chữa bằng nạp muộn + `createRequire` + khai
`outputFileTracingIncludes` — nhưng **không cổng kiểm nào chạm tới ba thứ đó**.
Nếu hỏng lại, triệu chứng giờ êm hơn nhiều (nạp muộn nên không sập trang):
website dựng cho khách **không có ảnh nào**, và không ai biết cho tới khi nhìn
trang đã giao.

- `lib/google/tu-kiem-anh.server.ts`: thu một PNG 4×2 nhúng sẵn xuống cạnh dài
  2px qua ĐÚNG hàm thật `thuAnhChoWeb` — chạm đủ phần nhị phân (giải mã, xoay,
  đổi mã WebP) mà xong trong vài mili giây. Cố ý KHÔNG tạo ảnh vào bằng chính
  `sharp`: `sharp` hỏng thì phép kiểm sẽ chết ở bước dựng dữ liệu và câu lỗi
  nói về chuyện khác.
- `/api/v1/health` nhận `?kiem=xem-truoc` · `?kiem=anh` · `?kiem=tat-ca`; tên
  lạ trả **400 kèm danh sách tên đúng** (gõ sai tên mà vẫn "ok" là cách chắc
  chắn để tin nhầm là đã kiểm). Hỏng → 503.
- **Đã chứng minh:** đổi `require("sharp")` thành tên gói không tồn tại → phép
  thử đỏ đúng chỗ, câu lỗi "Cannot find module"; phục hồi → xanh.

**Nút thắt gỡ được, đáng giá hơn cả phép kiểm trên:** gói `server-only` ném lỗi
khi bị nhập ngoài ngữ cảnh máy chủ — rào chắn lúc DỰNG, đúng và cần. Nhưng
vitest chạy trong Node, không dựng gói nào, nên rào ấy khiến **mọi tệp
`*.server.ts` không viết phép thử được**. Riêng phiên hôm nay đã vấp BA lần
(vòng 94 phải bỏ dấu `server-only`, vòng 96 phải tách mã sang tầng miền, vòng
98 thì tắc hẳn). Thay bằng bản rỗng CHỈ trong `vitest.config.ts`
(`tests/gia-lap/server-only.ts`); `next build` vẫn dùng gói thật nên rào chắn
nguyên vẹn. Từ giờ tầng máy chủ kiểm được.

Đo trên bản dựng thật: `?kiem=tat-ca` → `xemTruoc ok 60ms`, `anh ok 2×1 57ms`;
tên lạ → 400; không tham số → 200 nhẹ như cũ.

Cổng: tsc 0 · eslint 0 · **vitest 568/568 (78 tệp)** · build 0.

## 30/09/2026 (vòng 97) — Content-Security-Policy: món nợ hoãn hai tuần, làm xong và ĐO trên bản dựng thật

`next.config.ts` ghi từ 18/09: "Cố ý CHƯA có CSP… làm sau, riêng một vòng, có
kiểm." Đây là vòng đó. Antigravity giữ khoá AI (mã hoá) và phiên đăng nhập của
chủ dự án; CSP là lớp phòng sau — chữ lạ lọt vào trang thì trình duyệt vẫn
không chạy.

⚠️ **Next 16 đổi `middleware.ts` thành `proxy.ts`** (tệp cũ đã khai tử). Đọc
`node_modules/next/dist/docs/01-app/02-guides/content-security-policy.md` +
`03-file-conventions/proxy.md` trước khi viết, đúng luật AGENTS.md.

**Ba quyết định, đều vì một sự thật đo được — không phải chép mẫu trong tài liệu:**
1. `style-src` phải có `'unsafe-inline'` và **không được có nonce**. Kho có
   **53 chỗ** viết `style={{…}}`; CSP chặn cả thuộc tính `style="…"`, nên mẫu
   trong tài liệu (`style-src 'self' 'nonce-…'`) sẽ vỡ giao diện 53 chỗ. Và hễ
   style-src có nonce thì trình duyệt BỎ QUA `'unsafe-inline'` — đặt cả hai là
   tự vô hiệu hoá thứ vừa cho phép.
2. `script-src` dùng nonce + `'strict-dynamic'` (chặt thật: `'self'` bị bỏ qua).
3. `'unsafe-eval'` và `ws:` chỉ nới ở chế độ dev (React dùng eval để dựng vết
   lỗi, HMR nối WebSocket); `upgrade-insecure-requests` chỉ bật ở bản thật —
   bật ở máy thì `http://localhost` bị ép sang https và hỏng hết.
   `connect-src` suy gốc TỪ DSN Sentry thay vì gõ cứng tên miền: không đặt DSN
   thì không mở thêm gốc nào.

**Đo lần 1 trên BẢN DỰNG THẬT** (e2e chạy `next dev` nên KHÔNG kiểm được chính
sách bản thật — khác nhau ở đúng những chỗ trên). Đi 15 trang, bắt console:
- 14 trang thật: 200, React gắn được sự kiện, 0 lỗi — **nonce chạy đúng**;
- nhưng **1 vi phạm mỗi trang**, cùng một mã băm: đoạn script **chống nháy màu
  nền** trong `layout.tsx`. CSP chặn nó → cái nháy tối→sáng quay lại. Đúng kiểu
  hỏng thầm lặng: trang vẫn chạy, chỉ xấu đi ở chỗ không ai nghĩ để kiểm;
- `/_not-found`: **13 vi phạm, React không gắn nổi sự kiện** — trang 404 dựng
  sẵn lúc build nên không có nonce, mất sạch JavaScript.

**Sửa một chỗ, xong cả hai:** `layout.tsx` đọc `headers()` lấy `x-nonce` và
gắn vào thẻ script ấy. Đọc `headers()` cũng đưa CẢ ứng dụng sang dựng động —
mà nonce chỉ có khi dựng động — nên trang 404 cũng có nonce. Sau đó chỉ còn
`/robots.txt` là tĩnh (không có script).

**Đo lần 2:** 15/15 trang · HTTP đúng · React gắn sự kiện kể cả trang 404 ·
**0 vi phạm CSP · 0 lỗi trang**. Khung xem thử website (iframe) vẫn chạy, đổi
tab được, và giữ CSP riêng chặt hơn của nó (`default-src 'none'`) — vì tuyến
`api/` được loại khỏi proxy, cố ý.

Cổng: tsc 0 · eslint 0 · **vitest 567/567** · build 0 · **e2e 16/16**.

## 30/09/2026 (vòng 96) — Màn hình đang dẫn chủ dự án vào đúng cái lỗi; sửa, và kiểm được phần trước giờ chưa ai kiểm

Vòng 4. Đo trước: `npm audit --omit=dev` cả hai kho → **0 lỗ hổng** (10 ngày
sau đợt vá, không có gì mới). Nên chuyển sang thứ đang chặn nhiều nhất: A8.

**Lỗi tìm ra:** màn Trò chuyện khi chưa có bảng hiện đúng một dòng — *"Chủ dự
án chạy `npm run db:neon:migrate` một lần (VIEC-CAN-LAM.md, A8)"*. **Làm y như
thế thì HỎNG**: kịch bản đòi `DATABASE_URL` trỏ vào Postgres của Neon, mà
`.env` trên máy chủ dự án trỏ vào SQLite. Chúng tôi đã đính chính trong
VIEC-CAN-LAM từ 19/09 (commit `c140a10`) — nhưng **màn hình vẫn đưa câu cũ**
suốt từ 15/09. Bản đính chính nằm trong một tệp .md mà người gặp lỗi chưa chắc
mở. Mà A8 đang chặn cả Trò chuyện, dựng web bằng lời, lẫn cửa vào mới ở màn
Bắt đầu (vòng 95).

**Sửa:** màn Trò chuyện giờ hiện đủ ba bước ngay tại chỗ — lấy `DATABASE_URL`
ở Vercel (kèm câu "đừng dán giá trị đó vào chat với ai"), hai dòng PowerShell
trong khối mã, đóng cửa sổ sau khi xong; cộng hai câu đọc lỗi thường gặp
(thiếu `DATABASE_URL` / `42P07 already exists`). Câu lỗi cho tuyến API cũng
sửa để không còn đưa câu lệnh cụt. Ô vàng ở màn Bắt đầu trỏ sang đây thay vì
trỏ vào tên một tệp.

**Nhân đó, vá một lỗ kiểm thử:** `thieuBangTroChuyen` và `LOI_CHUA_MIGRATE`
nằm trong tệp `*.server.ts` mang dấu `server-only` nên **phép thử không nhập
được** — chạy từ 15/09 tới giờ mà chưa có một phép thử nào, kể cả hàm soi lỗi
vốn dựa vào hình dạng lỗi của HAI nhà cung cấp cơ sở dữ liệu (Postgres 42P01
nằm ở `cause` vì Drizzle bọc lỗi; SQLite là câu "no such table"). Tách sang
`domain/tro-chuyen/chua-migrate.ts` (thuần), tệp server re-export lại nên
không tuyến nào phải đổi. Thêm 5 phép thử, trong đó có phép giữ điều quan
trọng nhất: **không nuốt lỗi khác thành lời nhắc chạy migration** (thiếu bảng
`projects` là lỗi thật, không phải "chạy migration đi"), và phép chặn câu lỗi
quay về dạng câu lệnh cụt.

Kiểm mắt: bỏ hai bảng khỏi `local.db` để dựng lại ĐÚNG trạng thái trang thật
của chủ dự án, mở `/tro-chuyen`, chụp — hướng dẫn hiện đủ, không lỗi; phục hồi
cơ sở dữ liệu từ bản sao.

Cổng: tsc 0 · eslint 0 · **vitest 559/559** · build 0 · e2e (trò chuyện + trang
mở được) 4/4.

## 30/09/2026 (vòng 95) — Màn Bắt đầu mời ĐÚNG cách dễ nhất, và tự biết khi cách ấy chưa bật

**Đóng rủi ro vòng 94 trước:** trang thật trả
`{"ok":true,"buoc":"xong","mili":122}` — **bộ xem thử CHẠY ĐƯỢC trên Vercel**,
122 ms. Lần đầu tiên biết chắc, thay vì suy từ việc cổng kiểm ở máy xanh.

**Vấn đề vòng này:** chị nói "phần dựng web mẫu vẫn quá khó hiểu". Vòng 90 đã
sắp lại THẺ trong trang dự án, nhưng **màn Bắt đầu — thứ chị nhìn đầu tiên —
vẫn đẩy thẳng vào `/pipelines?luong=website_draft`**, đúng màn điền biểu mẫu
bị chê; và đoạn mô tả vẫn nhảy sang "bấm Đẩy lên GitHub", bỏ qua bước xem thử.
Tức là bản sửa vòng 90 chưa tới được nơi người dùng bắt đầu.

**Làm:**
- Nút chính → `/tro-chuyen` ("Kể cho trợ lý, nó dựng luôn"); màn Quy trình
  lùi thành liên kết phụ "hoặc tự điền từng ô".
- Mô tả viết lại theo đúng thứ tự thật: kể bằng lời → **xem thử ngay tại chỗ**
  → chưa ưng thì nói điều muốn đổi → ưng rồi mới đưa lên mạng. Kèm giá: lần
  đầu ~4 lượt gọi AI, sửa chữ 1 lượt.
- Nhãn từng website đã dựng: "Đưa lên mạng" → "Xem thử · đưa lên mạng".

**Chỗ suýt làm hỏng, và cách tránh:** cách dễ nhất nằm trong Trò chuyện, mà
Trò chuyện **chưa chạy được trên trang thật** cho tới khi chị làm A8 (tạo hai
bảng trên Neon). Mời thẳng vào một màn đang hỏng thì còn khó hiểu hơn màn cũ.
Nên trang tự ĐO: thử đọc danh sách cuộc trò chuyện, bắt đúng lỗi "thiếu bảng"
(`thieuBangTroChuyen`, cùng hàm các tuyến trò chuyện đang dùng) →
- có bảng: mời Trò chuyện;
- chưa có: giữ nguyên đường cũ + một ô vàng nói thẳng "còn một cách dễ hơn,
  chưa bật — cần chạy một lệnh một lần, việc A8".
Lỗi KHÁC (Neon ngủ, mạng chập) không được làm hỏng trang Bắt đầu → coi như
dùng được, màn Trò chuyện tự báo lỗi của nó. Làm xong A8 là trang tự đổi,
không phải sửa mã.

Kiểm: thêm một phép e2e trong `moi-trang-mo-duoc.spec.ts` (nút chính trỏ
`/tro-chuyen`, có liên kết phụ, có chữ "xem thử ngay tại chỗ", KHÔNG có nhánh
"chưa bật" — cơ sở dữ liệu e2e đã có bảng). Cổng: tsc 0 · eslint 0 ·
vitest 554/554 · build 0 · e2e trang mở được 2/2.

## 30/09/2026 (vòng 94) — Tự kiểm bộ xem thử, gọi được TỪ NGOÀI: `/api/v1/health?kiem=xem-truoc`

Chị bảo biến việc cải tiến thành vòng lặp. Vòng đầu chọn chỗ RỦI RO NHẤT chứ
không chọn chỗ dễ nhất.

**Rủi ro:** bộ xem thử (vòng 90) đọc ba tệp CSS gốc của Tailwind bằng `fs` lúc
chạy. Trên máy luôn có; trên Vercel chúng chỉ có mặt nhờ một dòng
`outputFileTracingIncludes` mà KHÔNG cổng kiểm nào chạm tới. Dòng ấy sai là
tính năng chết âm thầm — mọi cổng vẫn xanh, chỉ khi chị bấm "xem thử" mới lộ.
Và không ai kiểm hộ được: tuyến xem thử đòi đăng nhập nên từ ngoài chỉ thấy
401, mà **401 chứng minh tuyến CÓ, không chứng minh nó CHẠY**.

**Đo trước:** trang thật `antigravity-seo-automation.vercel.app` — health 200,
tuyến xem thử trả 401 HTML (tức bản vòng 90–93 đã lên Vercel). Phần vẽ nằm SAU
bước đăng nhập nên vẫn chưa ai biết nó chạy được không.

**Làm:**
- `lib/dung-web/tu-kiem-xem-truoc.ts` — chạy ĐÚNG đường thật: `dungCayTep`
  (kiến trúc nhỏ nhất: 1 trang, 2 khối) → `veTrangTinh`. Không phải bản mô
  phỏng nên không trôi khỏi mã thật được. Hỏng → `{ok:false, buoc, loi}` đã
  **che đường dẫn máy chủ**.
- `/api/v1/health?kiem=xem-truoc` gọi nó; hỏng trả **503** (bộ theo dõi ngoài
  đọc mã trạng thái, không đọc thân). Không chạy mặc định: Playwright và Vercel
  gõ health liên tục.
- ⚠️ **`next.config.ts`: gộp CSS Tailwind vào khoá toàn cục `"/*"`** (tài liệu
  Next: `'/*'` là "global key"), bỏ khoá riêng cho tuyến xem thử. Lý do là chỗ
  suýt sai: khai báo gắn theo TỪNG tuyến, mà phép tự kiểm nằm ở tuyến KHÁC —
  khai riêng thì nó báo xanh bằng dòng của chính nó trong khi tuyến xem thử
  thật đang hỏng vì dòng kia. Dùng chung một dòng thì không có xanh giả. Đã
  đọc `node_modules/next/dist/docs/…/output.md` trước khi sửa.

**Chứng minh phép kiểm có tác dụng** (không chỉ chạy xanh): tạm trỏ
`thuMucTailwind()` vào thư mục không tồn tại → phép thử ĐỎ đúng chỗ, câu lỗi ra
`ENOENT … open '<đường dẫn>'` — bắt được lỗi VÀ che được đường dẫn, một lượt
chứng cả hai. Phục hồi, `git status` sạch.

Bẫy trong vòng: phép thử bộ lọc đường dẫn đỏ vì mẫu Windows dừng ở dấu cách,
mà thư mục dự án là `D:\Dự án cô Giang` — hai dấu cách → chỉ xoá `D:\Dự`, lộ
phần còn lại. Đi theo từng đoạn ngăn bởi `\` thay vì "tới dấu cách". (Và lại
dính bẫy heredoc ăn dấu gạch chéo — phải sửa bằng công cụ sửa tệp.)

Cổng: tsc 0 · eslint 0 · **vitest 554/554** · build 0; đọc `.nft.json` của CẢ
HAI tuyến: đều mang đủ 4 tệp CSS.

Vòng sau: đợi Vercel dựng xong rồi gõ
`/api/v1/health?kiem=xem-truoc` trên trang thật — đây là lần đầu tiên biết
chắc bộ xem thử chạy được trên Vercel hay không.

## 20/09/2026 (vòng 93) — "Chưa ưng — sửa" trên thẻ website mở Trò chuyện gắn sẵn dự án; trợ lý biết dự án đã có bản dựng

Nối hai phần vòng 90–91. Nút "Chưa ưng — sửa" trên thẻ "Website dựng sẵn" dẫn
sang màn Quy trình (điền form, chọn bước) — thừa khi Trò chuyện đã sửa được.
- Nút giờ là **"Chưa ưng — nói điều muốn sửa"** → `/tro-chuyen?duAn=<id>`;
  màn Quy trình giữ làm liên kết phụ ("muốn tự chỉnh từng bước").
- `tro-chuyen/page.tsx` đọc `?duAn=` ở máy chủ → client chọn sẵn dự án cho
  cuộc mới (bỏ qua nếu không thuộc workspace).
- Ngữ cảnh dự án trong lời dặn thêm `webDaDung` (đọc `docHopDongWeb`, hỏng
  thì coi như chưa có): "ĐÃ CÓ bản dựng website «X» (trang: …) — ra khối với
  tenWebsite giữ nguyên, yeuCauSua đúng điều họ muốn, đừng dựng lại từ đầu
  khi chỉ sửa chữ". Kết hợp `phamViChay` (có bản + có yêu cầu sửa → chỉ bước
  Chữ): một lần sửa chữ = 1 lượt gọi thay vì 4.

Kiểm: phép thử lời dặn mới; tsc 0 · eslint 0 · vitest 551/551 · build 0 ·
e2e `day-github` + `tro-chuyen` 3/3. Bấm thật (Playwright, khoá giả tạm, xoá
ngay sau): thẻ → `/tro-chuyen?duAn=project_local_demo` → ô chọn = dự án đó,
đầu khung "Dự án: Dự án SEO mẫu".

## 20/09/2026 (vòng 92) — Cập nhật danh mục model AI của cả 4 hãng (màn Khoá AI) theo tài liệu chính thức

Chị nhắc (19/09): "nhớ thêm phần cập nhật model AI trong API Keys liên tục,
đã ra các models mới của cả 4 providers". Đúng: danh mục tra lần cuối 07/2026,
lệch cả bốn.

Tra ngày 20/09/2026 (WebFetch trang tài liệu chính thức, tên + giá lấy nguyên
văn, ghi nguồn trong `src/domain/ai/ai-model-catalog.ts`):
- Anthropic: claude-fable-5-1 · claude-opus-5 · claude-sonnet-5 · claude-haiku-4-5
  (Haiku 4.5 nghỉ hưu không sớm hơn 15/10/2026); còn dùng: sonnet-4-6, opus-4-8.
- OpenAI: gpt-6-astra · gpt-5.6-sol · gpt-5.6-terra · gpt-5.6-luna; gpt-5 /
  -mini / -nano TẮT 11/12/2026 → bỏ khỏi danh mục; gpt-5.5, gpt-5.4 giữ.
- DeepSeek: deepseek-flash (V4.1) · deepseek-v4-pro. Tên cũ deepseek-v4-flash
  vẫn nhận (chuyển tiếp sang V4.1) → khoá chị đã lưu với tên cũ KHÔNG hỏng,
  nhưng mặc định và danh mục đổi sang tên mới.
- Gemini: gemini-3.8-flash · 3.7 · 3.6 · 3.5-flash-lite · 3.1-flash-lite ·
  2.5-flash-lite · 3.1-pro-preview.
- Bậc 💲 tính lại theo giá token RA (≤2,5 / ≤6 / ≤15 / >15 USD một triệu).

Đổi mặc định: DEEPSEEK_MODEL → deepseek-flash, GEMINI_MODEL → gemini-3.8-flash
(OPENAI gpt-5.6-terra và ANTHROPIC claude-sonnet-5 đã đúng từ trước); bốn
chỗ fallback cứng "deepseek-v4-flash" trong giao diện → "deepseek-flash";
placeholder ô tự nhập; màn Khoá AI ghi "danh sách tra ngày 20/09/2026".

Kiểm: `tests/unit/ai-model-catalog.test.ts` — id không trùng, MẶC ĐỊNH của
từng hãng phải nằm trong danh mục (đổi một bên quên bên kia là đỏ), tên đã
nghỉ hưu không còn. tsc 0 · eslint 0 · vitest 550/550 · build 0. Không đụng
giao diện có e2e → không chạy lại cả bộ e2e.

**Để "liên tục"**: việc này là tra tài liệu, không tự động hoá được an toàn
(tên model sai là hỏng mọi lượt gọi). Ghi vào VIEC-CAN-LAM mục nhắc: mỗi
tháng một lần chị nói "cập nhật model" là tôi tra lại; hoặc khi thấy lỗi
"model không tồn tại" ở màn Khoá AI.

## 19/09/2026 (vòng 91) — Trò chuyện DỰNG ĐƯỢC website luôn: model ra khối lệnh, Antigravity chạy và cho xem thử ngay dưới tin

Chị bảo (18/09): "cải tiến để các mô hình cũng có thể làm được luôn trong phần
trò chuyện". Dừng giữa vòng theo lệnh chị (18/09 tối), làm nốt 19/09.

### Cách làm — một khối chữ, không "function calling"
- Trò chuyện chạy bằng khoá của người dùng ở BỐN hãng, mỗi hãng một API gọi
  hàm khác nhau. Thay vào đó lời dặn hệ thống dạy model: khi đủ (1) tên,
  (2) mục đích/khách/việc muốn khách làm → trả lời 2–4 câu rồi kết thúc bằng
  đúng MỘT khối ```antigravity {"hanhDong":"dung-website",…}```. Thiếu thì
  hỏi MỘT lượt. KHÔNG nói "đã dựng xong". Muốn sửa → ra lại khối với
  `yeuCauSua`, `phamVi` "chu" (1 lượt gọi, giữ trang/màu) hoặc "tat-ca".
- `domain/tro-chuyen/hanh-dong.ts` (không zod — chạy cả trình duyệt):
  `tachHanhDong` bóc khối (nhiều khối → khối cuối; CRLF ok; hỏng → câu lỗi
  cho người dùng), `docHanhDong` (cắt giới hạn, mã màu phải `#…`),
  `phamViChay`. Lưu NGUYÊN câu trả lời (kể cả khối) — không thêm cột, không
  migration; trình duyệt bóc khi vẽ.
- `TroChuyenService.ganDuAn` + `PATCH /api/v1/tro-chuyen/[id] {projectId}`:
  gắn dự án vào cuộc đang có (thẻ tạo/chọn dự án giữa cuộc).
- `lib/modules/chay-job.client.ts`: tạo job + chờ có trần (rút từ runner; hai
  trần và cách báo lỗi giữ nguyên bài học 15/09).
- `app/(app)/tro-chuyen/dung-web-trong-chat.tsx`: thẻ dưới bong bóng. Chạy Ở
  TRÌNH DUYỆT từng bước như màn Quy trình (4 lượt gọi có thể vài phút — không
  nhét vào tuyến gửi tin). Dùng ĐÚNG nhà cung cấp/model của lượt trả lời.
  `nganh` hai nghĩa: chữ cho Ý định, `suyBoKhoi(...)` cho Kiến trúc. Tự chạy
  CHỈ với tin vừa nhận (`tinVuaNhan` ở client; ref chặn StrictMode chạy đôi);
  tin cũ mở lại chỉ hiện nút "Dựng ngay/Dựng lại". Chưa gắn dự án → chọn dự
  án có sẵn hoặc tạo mới tên `tenWebsite` (cần tên miền dự kiến — cùng luật
  màn Tạo dự án). Xong → `XemTruocWeb` + "Ưng ý — đưa lên mạng" (về trang dự
  án) / "Cần sửa: gõ vào chat". Hỏng → "Chạy tiếp từ bước hỏng".
- `tro-chuyen/page.tsx` truyền `websiteDraftModuleKeys` → `{key,title,fieldKeys}`.
  Gợi ý mở đầu + đoạn mô tả màn đổi theo.

### Bẫy đã gặp trong vòng
- eslint React Compiler: không đọc `ref.current` lúc vẽ (thêm state
  `daTuChay` song song ref), không gọi hàm có setState đồng bộ trong effect
  (`docTrangThai` thành hàm thuần mạng, nơi gọi tự `setTt`).
- `local.db` ở máy chưa có bảng trò chuyện → màn Trò chuyện hiện câu "chưa
  migrate" (đúng thiết kế) — chạy `npm run db:migrate` một lần. Trên Neon vẫn
  là việc A8 của chị.
- Khung xem thử trắng 1–3 s: CSS font Google trong `<head>` chặn vẽ. Sửa ở
  `ve-trang-tinh.ts`: đưa thẻ `<link>` font xuống cuối body (chữ hiện ngay
  bằng font hệ thống, `display=swap` đổi sau). Có phép thử.

### Kiểm
- Đơn vị: `tro-chuyen-hanh-dong.test.ts` (7), service `ganDuAn`, lời dặn có
  khối mẫu JSON hợp lệ. vitest 547/547.
- e2e mới trong `tro-chuyen.spec.ts`: câu trả lời giả mang khối → bong bóng
  KHÔNG lộ khối, thẻ hiện "Dựng website «…»", cuộc chưa gắn dự án → "Tạo dự
  án và dựng" (khoá tới khi có URL) / "Dùng dự án này" → gắn thật ở máy chủ
  (đọc lại qua API) → tự chạy bước 1 (tuyến job chặn ở trình duyệt, trả hỏng
  ngay — không một lượt gọi model) → "Chạy tiếp từ bước hỏng". Cả bộ
  **16/16 một lượt** (3,1 phút). Lượt đầu chết vì máy chủ dev biên dịch lạnh
  >240 s (trường hợp đã biết, chạy lại là qua).
- Kiểm mắt (Playwright, seed đọc từ tệp): thẻ trong chat — 4 bước tick →
  khung xem thử bản điện thoại → nút Ưng ý. Console không lỗi.
- Cổng cuối: tsc 0 · eslint 0 · vitest 547/547 · build 0. (e2e 16/16 chạy
  TRƯỚC sửa font — sửa đó chỉ đổi chuỗi HTML phía máy chủ, có phép thử đơn vị;
  không chạy lại cả bộ.)

### Việc chị hỏi thêm, xếp sau
- **Cập nhật model AI ở màn API Keys** (19/09): 4 hãng đã ra model mới. Tra
  tài liệu chính thức từng hãng, không đoán tên → vòng 92.
- **AI search** (Bing Copilot / Google AI Overview) có dẫn halongxanh360
  không — ảnh Bing 18/09 cho thấy câu trả lời AI dẫn `vinhomeglobalgate.com`
  → vòng 93, ở kho halongxanh.
- Bản dựng giả `gieo-web-thu` vẫn trong `local.db` (máy tôi); nhổ:
  `npx tsx scripts/gieo-web-thu.ts --nho`.

## 18/09/2026 (vòng 90) — Xem thử website NGAY trong Antigravity (cả trên Vercel), luồng "xem → ưng → mới đưa lên mạng"

Chị hỏi (kèm ảnh thẻ "Website dựng sẵn"): phần dựng web mẫu quá khó hiểu; có
cách nào **xem trực tiếp website mà chưa cần đẩy đi đâu**, chỉ khi ưng mới tới
bước đó không — "chắc gì tạo bản mẫu phát là ưng luôn". Câu thứ hai (giữa
vòng): model trong Trò chuyện cũng phải **dựng được luôn** (vòng 91).

### Vì sao trước đó không xem được
Bản xem thử cũ (`infrastructure/dung-web/moi-truong-may.ts`) chạy `next dev`
thật → chỉ có khi Antigravity chạy trên máy; bản Vercel (bản chị dùng) trả
501. Nghiên cứu 09/09 (`docs/nghien-cuu-xem-truoc-va-skills.md`) kết luận
phải mượn sandbox — nhưng bỏ sót một điều: **mã trang khách được ghép từ khuôn
khối cố định**, không phải model viết tự do, nên không cần `npm install`.

### Cách làm — `src/lib/dung-web/ve-trang-tinh.ts`
1. **sucrase** dịch TSX sinh ra → JS (chỉ bỏ kiểu, dịch JSX). Bộ nạp mô-đun
   trong bộ nhớ: `@/x` → tệp trong cây, `next/link` → `<a>`, `next/script` →
   rỗng, `*.css` → rỗng, `react` → `preact/compat`.
2. **preact-render-to-string** chạy layout + trang → HTML.
3. **tailwindcss (API JS v4, gói kho đang dùng)** biên dịch đúng những lớp có
   trong HTML, đọc 3 tệp CSS gốc của Tailwind bằng `fs` (khai
   `outputFileTracingIncludes`, đã kiểm `.nft.json` của tuyến có đủ 3 tệp).
   Đo: 26 ms lần đầu, ~7 ms sau; cả trang < 50 ms.
4. Tuyến `GET /api/v1/projects/:id/dung-web/xem-truoc/trang/[[...duong]]`:
   trang, `anh/<tên>` (ảnh trong cây, đã nhớ 5 phút từ Drive), `icon.svg`.
   Trả HTML kể cả khi lỗi (iframe cần chữ người đọc được, không phải JSON).
   CSP: `default-src 'none'`, `form-action 'none'`, `frame-ancestors 'self'`,
   script chỉ một đoạn mang nonce (báo trang đang xem cho khung ngoài qua
   postMessage + chặn gửi biểu mẫu). `X-Frame-Options: SAMEORIGIN` cho đúng
   tuyến này (luật sau ghi đè `DENY` toàn cục trong `next.config.ts`).
5. Bản dựng xem thử (`xem-truoc-tinh.server.ts`): số điện thoại chưa lưu →
   **số giữ chỗ 0000 000 000** thay vì từ chối (chị cần NHÌN trước, số thật chỉ
   bắt buộc lúc đưa lên mạng); không tải font tự lưu (link Google); nhớ 20 s
   theo dự án; `?moi=1` bỏ nhớ.

**Hai ngõ cụt đã thử, để khỏi thử lại:**
- `react-dom/server` trong tuyến API Next 16: bị chặn LÚC BIÊN DỊCH ("You're
  importing a component that imports react-dom/server"), và `useState` cũng
  bị chặn (tuyến API thuộc lớp RSC).
- Né bằng `createRequire` lúc chạy: tiến trình Next chạy Node với điều kiện
  `react-server` → `require("react")` trả bản RSC không có `useState`
  ("React.useState is not a function"). → Preact.
- `createRequire(import.meta.url)`: trong gói Turbopack `import.meta.url` là
  đường giả `[project]/…` → ENOENT. Dùng `process.cwd()` làm gốc.

### Giao diện
- `components/dung-web/xem-truoc-web.tsx`: iframe + tab trang + Điện thoại
  (390 px)/Máy tính + Xem lại + Tab mới. Src iframe KHÔNG đi theo tab đang tô
  (khách bấm liên kết trong khung thì khung tự chuyển rồi; đặt lại src là tải
  hai lần và nháy).
- Thẻ "Website dựng sẵn" sắp lại: khung xem thử lên đầu → hàng "Bản này thế
  nào? [Chưa ưng — sửa] [Ưng ý — đưa lên mạng]" → phần số điện thoại/GitHub/
  .zip CHỈ mở khi đã ưng (mở sẵn nếu đã lưu số) → chi tiết kỹ thuật gấp vào
  `<details>`. "Sửa" dẫn `/pipelines?luong=website_draft&duAn=<id>` — thêm
  `?duAn=` cho trang Quy trình chọn sẵn dự án.
- Kiểm bằng mắt (Playwright, tài khoản seed đọc từ tệp, không in): 3 trạng
  thái thẻ + trang xem thử bản điện thoại vẽ trọn (mở đầu, bảng giá, câu hỏi,
  biểu mẫu, chân trang, thanh gọi nổi); postMessage đổi tab đúng; CSP/XFO đúng
  header; console không lỗi. Ảnh ở scratchpad phiên (không đưa vào kho).

### Kiểm
`tests/unit/ve-trang-tinh.test.ts` 7 phép — gồm phép **"MỌI khuôn khối trong
danh mục đều vẽ được"** (khối mới dùng gói bộ nạp không biết thì đỏ ở đây,
không phải lúc chị bấm). Cổng: tsc 0 · eslint 0 · vitest 539/539 · build 0 ·
e2e 14/15 lượt đầu (phép GitHub hỏng ĐÚNG vì luồng mới — khung GitHub nằm sau
nút Ưng ý; sửa phép theo luồng mới, chạy lại riêng: đạt). Gói mới: `preact`,
`preact-render-to-string`, `sucrase` (đều MIT); `tailwindcss` chuyển sang
`dependencies` vì giờ dùng lúc chạy. `npm audit --omit=dev`: 0.

### Đang dở / vòng sau
- Vòng 91: Trò chuyện — model ra khối lệnh `antigravity` (JSON) cuối câu trả
  lời khi đủ thông tin; Antigravity bắt, chạy 4 bước dựng web bằng khoá của
  chị, hiện `XemTruocWeb` ngay dưới tin + nút Ưng ý/Cần sửa. Không dùng
  function-calling từng hãng → 4 nhà cung cấp đều làm được.
- Chị hỏi thêm (giữa vòng, kèm ảnh Bing): kiểm **AI search** (Bing Copilot /
  Google AI Overview) có dẫn nội dung halongxanh360 không — ảnh cho thấy câu
  trả lời AI của Bing "bảng giá vin global gate" dẫn `vinhomeglobalgate.com`,
  không phải trang mình. Làm sau vòng 91 (ở kho halongxanh).
- Bản dựng giả `gieo-web-thu` đang nằm trong `local.db` (máy tôi) để thử tiếp;
  nhổ bằng `npx tsx scripts/gieo-web-thu.ts --nho` khi xong.

## 18/09/2026 (vòng 89) — Bảo mật: vá lỗ hổng nghiêm trọng trong Next (RCE qua tối ưu ảnh), thêm header còn thiếu; đo lại tình trạng lưu lượng

Chủ dự án hỏi còn phải làm gì về **bảo mật** (cả hai) và **lưu lượng** (halongxanh),
vì 1–2 tuần rồi "chưa thấy tiến triển".

### Bảo mật — đo trước khi nói
- `npm audit --omit=dev` (đọc): Antigravity **9 lỗ hổng** (1 critical, 5 high, 3
  moderate); halongxanh **3** (1 critical, 2 high). Critical ở cả hai là **Next.js
  ≤ 16.3.2**: *"Unauthenticated Remote Code Execution in Image Optimization API
  when AVIF files…"* (GHSA-2xp9-vwfh-vxw4) và RCE trên máy chủ Windows
  (GHSA-p293-qw3h-jr36). halongxanh đang 16.3.0 và **có bật `/_next/image`** (đã
  thấy nó chạy khi đo hiệu năng) — tức lỗ hổng chạm được từ ngoài. High: `sharp`
  < 0.35.4 (libheif), `nanoid`, `brace-expansion`, `browserslist`, `fast-uri`.
- Header trang thật: halongxanh có X-Frame-Options/nosniff/Referrer/Permissions
  nhưng **không có HSTS** — Caddyfile CÓ khai (`max-age=86400`, cố ý 1 ngày theo
  "thang tăng" đã ghi rõ trong tệp), bản đang chạy cũ hơn → A1 đưa lên.
  Antigravity trên Vercel **chỉ có HSTS** (Vercel tự thêm) — thiếu chống nhúng
  iframe, nosniff, Referrer-Policy, Permissions-Policy.
- Tuyến API nhạy cảm Antigravity không kèm phiên: `/api/v1/workspace`,
  `/projects`, `/ai/keys`, `/tro-chuyen`, `/auth/session`, `/github/token`,
  và POST `/projects`, `/tro-chuyen` — **đều 401**. Đúng.

### Đã làm
- Antigravity: `next` 16.2.11 → **16.3.5**; `sharp` ghim 0.35.3 → **0.35.4** (cả
  `dependencies` lẫn `overrides`); `npm audit fix` cho phần còn lại → **0 lỗ
  hổng**. Kiểm riêng lockfile vẫn có `@img/sharp-linux-x64` 0.35.4 và đủ 27 gói
  `@img/*` — đường Vercel (sự cố 13/09) không gãy lại.
- Antigravity `next.config.ts`: `headers()` cho mọi đường dẫn — `X-Frame-Options:
  DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy:
  strict-origin-when-cross-origin`, `Permissions-Policy`. **Cố ý chưa có CSP**:
  Next chèn script nội tuyến, CSP đúng cách cần nonce theo yêu cầu — vòng riêng.
- halongxanh: `next` 16.3.0 → **16.3.5**, `sharp` → 0.35.4, `nanoid` vá → **0 lỗ
  hổng**.

### Bẫy tự mắc: `npm audit fix --omit=dev` XOÁ devDependencies
Sau lệnh đó ở halongxanh, `npm run typecheck` và `lint` trả mã 1 với dòng
`'tsc' is not recognized` — không phải lỗi mã, là `node_modules/.bin/tsc` và
`eslint` đã bị npm gỡ vì cờ `--omit=dev` áp cho cả bước cài lại. Ở Antigravity
không lộ vì sau đó tôi chạy `npm install` đầy đủ khi nâng sharp. Chữa: `npm
install` → tsc 0, lint 0, lockfile vẫn 473 gói dev. Ghi vào bộ nhớ: `--omit=dev`
chỉ dùng cho `npm audit` (đọc), không cho `fix`.

### Lưu lượng halongxanh — sự thật
- Trang thật **không có bộ đếm lượt truy cập** (không `gtag`, không GA); chỉ có bộ
  đếm chuyển đổi tự dựng (gọi/Zalo/biểu mẫu → `/api/su-kien`) và log máy chủ.
  Hỏi "sao chưa tiến triển" mà không có số lượt vào là hỏi trong bóng tối.
- Đối chiếu 10 đòn bẩy trong `KE-HOACH-LEN-TIM-KIEM.md` (10/09): **9/10 là việc
  của chủ dự án** (Bing Webmaster, Zalo OA — chị hoãn, Google Business — chặn
  bởi tên sàn/chứng chỉ, chứng chỉ trên trang, đăng tin sàn, ảnh công trường,
  video, báo chí, redeploy), đòn bẩy thứ 10 (bài đuôi dài) là máy viết — chặn
  bởi A2 + C2. **Chưa đòn bẩy nào chạy.** Tuần 1–2 của một tên miền mới, không
  nội dung mới, không liên kết: 2 lượt hiện trên Google là số đúng với đầu vào.
- Bên halongxanh (vòng 28): thêm GA4 **fail-closed** qua `NEXT_PUBLIC_GA_ID`
  (Dockerfile ARG/ENV + compose build args + environment + `.env.example`);
  chuyển đổi đã đếm gửi song song sang GA. Chưa đặt biến → không tải một byte
  nào của Google. `kiem-bien-moi-truong` qua: 7 biến.

## 17/09/2026 (vòng 88) — Rà chuyển động theo luật của emilkowalski/skills; sơ đồ đường ống theo luật diagram-design

Chủ dự án bảo nghiên cứu hai kho kỹ năng rồi cải tiến cả hai dự án.

### Hai kho đã đọc (đọc luật gốc, không đọc bản tóm tắt)
- **github.com/emilkowalski/skills** — `skills/animate/SKILL.md` + `skills/review-animations/STANDARDS.md`.
  Luật bắt được bằng máy: cấm `transition: all`; cấm `ease-in` cho giao diện;
  giao diện dưới 300ms (modal/drawer tới 500ms); chỉ chuyển động `transform` và
  `opacity`, cấm `width/height/top/left/margin/padding`; `:hover` phải bọc
  `@media (hover: hover) and (pointer: fine)`; phải có nhánh
  `prefers-reduced-motion`, và **"giảm chuyển động nghĩa là NHẸ HƠN, không phải
  BẰNG KHÔNG"**.
- **github.com/cathrynlavery/diagram-design** — `skills/diagram-design/SKILL.md`.
  "Deletion is the highest-quality move"; trần 9 nút / 12 mũi tên / 2 phần tử
  nhấn; nét 1px, **không đổ bóng**; toạ độ chia hết cho 4; hợp đồng trợ năng
  `role="img"` + `<title>` là con đầu + `<desc>` tả nội dung.

### Ba lỗi thật ở Antigravity, đã sửa
1. **`button.tsx` dùng `transition-all`** — áp cho MỌI nút trong app. Đổi thành
   sáu thuộc tính nút thật sự đổi (`color,background-color,border-color,box-shadow,transform,opacity`).
   Giữ 150ms: đúng dải phản hồi nút 100–160ms.
2. **Thanh tiến độ chuyển động `width`** (`pipeline-runner.tsx`) — thuộc tính bố
   cục, mỗi khung hình bắt tính lại bố cục. Đổi sang `transform: scaleX()` +
   `origin-left`, bỏ `transition-all`, 500ms → 250ms. Nhìn y hệt vì dải màu vẫn
   co theo bề ngang.
3. **`prefers-reduced-motion` tắt cả vòng xoay "đang tải"** — luật chung đặt
   `animation-duration: 0.01ms !important` cho mọi thứ, mà `animate-spin` đang
   dùng ở **24 tệp**. Người bật giảm chuyển động nhìn vòng xoay đứng im thì không
   biết máy còn chạy hay đã treo. Thêm ngoại lệ: quay chậm 1,5s thay vì tắt.

### Một báo động giả của chính tôi — phép đo sai, không phải mã sai
Sau khi đổi thanh tiến độ sang `duration-250`, tôi grep CSS đã dựng tìm `250ms`
→ **0 kết quả**, và suýt kết luận lớp đó không hợp lệ. Kiểm lại chính phép đo
bằng một lớp chắc chắn đúng (`duration-150`) → **cũng 0**. Hoá ra **Tailwind v4
rút gọn sang giây**: CSS thật ghi `.duration-250{--tw-duration:.25s}`. Lớp chạy
tốt. Cùng bài học vòng 25 bên halongxanh: kiểm cách đo trước khi tin kết quả đo.

### Một nghi ngờ KHÔNG thành lỗi
`hover:scale` xuất hiện ở 6 tệp halongxanh. Nhưng **Tailwind v4 tự bọc `hover:`
trong `@media (hover: hover)`** — kiểm phiên bản trước khi kết luận: cả hai kho
đều `tailwindcss: ^4`. Không phải vi phạm, không sửa.

### Sơ đồ đường ống đăng bài (diagram-design)
`docs/so-do-duong-ong.html` — tệp HTML **tự chứa**, mở offline được, kèm
`docs/so-do-duong-ong.png` để chủ dự án dán vào tin nhắn. Năm nút (dưới trần 9),
đúng một màu nhấn cho mắt xích đang tắc, nét 1px, không đổ bóng, toạ độ chia hết
cho 4, `role="img"` + `title` + `desc`.

Kịch bản kết xuất (`scratchpad`) **tự chặn**: nếu thiếu `role="img"`, thiếu
`<title>` ở vị trí con đầu, thiếu `<desc>`, hoặc quá 9 nút thì thoát với mã lỗi
và KHÔNG xuất ảnh — cổng kiểm cho chính cái hình.

### Cổng
tsc 0 · eslint 0 · vitest 532/532 (71 tệp) · `next build` 0 · **e2e 15/15 trong
MỘT lượt trọn, mã thoát 0** — lần đầu trong phiên này (những vòng trước máy chủ
dev đều chết giữa chừng).

## 17/09/2026 (vòng 87) — Trò chuyện nói ra lượng dùng thật của từng lượt

**Vì sao:** màn Trò chuyện chạy bằng khoá của chính người dùng, mỗi tin là một
lượt gọi tính tiền — mà màn hình không hề nói dùng bao nhiêu. Số liệu đã được
LƯU sẵn từ vòng 81 (`inputTokens`, `outputTokens`, `durationMs`, `provider`),
chỉ chưa bao giờ được đưa ra. Cũng là dữ liệu chủ dự án cần để định giá gói
tháng (câu hỏi còn treo).

**Làm gì**
- `domain/tro-chuyen/dung-luong.ts` (thuần): `dinhDangToken` (820 · 1,3k · 1,05tr),
  `dinhDangThoiGian` (4,3 giây · 1 phút 12 giây), `dongDungLuong` (dòng phụ dưới
  mỗi câu trả lời), `congDungLuong` + `cauTongDungLuong` (câu tổng đầu khung).
- `xemTin` gửi thêm `provider`/token/thời gian xuống trình duyệt.
- Màn: dòng phụ 11px dưới mỗi câu trả lời của trợ lý; câu tổng dưới tiêu đề khung.

**Hai quyết định cố ý, ghi vào đầu tệp lõi**
1. **KHÔNG quy ra tiền.** Mỗi nhà một bảng giá, giá đổi theo thời gian, token vào
   và ra khác đơn giá. Một con số tiền đoán bừa còn tệ hơn không hiện gì — chủ dự
   án sẽ tin nó khi tính giá gói.
2. **Không hiện "0 token" khi nhà cung cấp không trả số.** Thiếu thì bỏ trống.

**Một lỗi tự bắt được trước khi nó ra tới màn:** hàm kiểm `!== null`, nhưng dữ
liệu về từ JSON có thể **thiếu hẳn trường** (`undefined`) — khi đó `undefined !==
null` là đúng, và màn sẽ hiện "0 token (vào 0 · ra 0)": đúng cái lời nói dối tệp
này vừa tuyên bố sẽ tránh. Đổi sang `laSo()` (kiểm `typeof === "number"` và hữu
hạn), thêm 2 phép thử cho dữ liệu thiếu trường.

**Một chỗ tôi viết kỳ vọng sai:** phép thử đòi 900 + 350 = "1,2k"; đúng phải là
**1,3k** (1,25 làm tròn lên). Mã đúng, kỳ vọng sai — đã sửa kỳ vọng, không sửa mã.

**Phép thử:** `tests/unit/tro-chuyen-dung-luong.test.ts` 13 ca; e2e
`tro-chuyen.spec.ts` giờ trả lời giả kèm token và đòi màn hiện đúng hai dòng.

**Cổng:** tsc 0 · eslint 0 · vitest **532/532** (71 tệp) · `next build` 0 · e2e
**15 phép đạt qua HAI lượt** (lượt đủ: 7 xanh rồi máy chủ dev chết,
`ERR_CONNECTION_REFUSED`, lần này log KHÔNG có dòng hết bộ nhớ; gieo lại, chạy
riêng 4 tệp đỏ → 8/8, gồm phép Trò chuyện chứa hai dòng kiểm mới). Cùng mẫu vòng
83 và 85. Đáng ghi: ở lượt đủ, phép Trò chuyện **chưa hề chạy** — nếu chỉ nhìn
"7 passed" mà kết luận thì phần mới coi như chưa được kiểm.

## 17/09/2026 (vòng 86) — Chạy thật tuyến cron, bốn ca, trên Vercel và ở máy

Phép thử đơn vị nói mã đúng; vòng này đo chính tuyến đang chạy.

**Trên Vercel (bản `8939336` đã lên):**
- `GET /api/v1/lich-dang/cron` không kèm gì → **503** đúng thân
  `{"error":{"code":"CRON_CHUA_BAT","message":"Cron chưa bật: đặt biến CRON_SECRET…"}}`.
- Kèm một mã bịa → vẫn **503**, không phải 401: chưa đặt biến thì không có gì để
  so, và câu trả lời không hé lộ gì. Đúng ý fail-closed.

**Ở máy, bản `next build` thật + `CRON_SECRET` thử (CSDL e2e, không có lịch nào
nên không tốn lượt AI nào):**

| Ca | Kỳ vọng | Đo được |
|---|---|---|
| Thiếu header, biến ĐÃ đặt | 401 | 401 `CRON_UNAUTHORIZED` |
| Sai mã | 401 | 401 |
| Đúng mã | 200, không gõ ai | 200 `{"soDuAn":0,"ketQua":[]}` |
| Gọi bằng `POST` | từ chối | 405 |

**Chưa kiểm được:** một lượt chạy thật có lịch thật — phải chờ chủ dự án đặt
`CRON_SECRET`. Đã bổ sung vào mục 24 cách chị tự kiểm ngay trong ngày: Vercel →
Settings → Cron Jobs → bấm **Run**, rồi xem thẻ Lịch đăng có ghi "(cron Vercel)".

## 16/09/2026 (vòng 85) — Đường ống đăng bài chưa từng ra bài; thêm nhịp gõ từ cron Vercel để bỏ việc A2

### Đo trang thật halongxanh360.vn (không cần đăng nhập)
- Mọi trang 200, 0,1–0,35 s. **Bản vòng 23 ĐÃ deploy** (ba mô tả meta đo được
  143/154/152 ký tự — đúng bản đã rút). Vòng 24 (16/09) chưa — đúng dự kiến.
- **`/tin-tuc` trắng**: 0 liên kết bài, ô "Chưa có bài viết nào". **Sitemap 31
  địa chỉ, 0 bài.** Sitemap không có `<lastmod>` — **cố ý**, có ghi chú trong
  `src/app/sitemap.ts` ("KHÔNG ĐẶT lastModified CHO TRANG TĨNH"); đúng cách.
- Kết luận: từ 12/09 (lập lịch) tới nay đường ống chưa chạy lần nào. Chuỗi:
  nhịp gõ (crontab VPS — A2 chưa dán) → viết → đẩy sang website → khách duyệt
  (C2) → lên trang. Nghẽn ở mắt xích đầu.

### Vì sao chọn cron Vercel, và bằng chứng
- Tôi không tự gõ nhịp trên bản chạy thật: tiêu tiền AI của chủ dự án, và mã
  kích hoạt tôi không giữ.
- Tuyến `POST …/tick` nhận `Bearer <mã>`; mã lưu mã hoá theo dự án. **`tuGoTiep`
  có thật** (`lich-dang.server.ts`): xong mỗi bước máy chủ tự gọi HTTP sang chính
  nó cho bước kế → **một nhịp/ngày là đủ để đi hết 9 bước**.
- Tài liệu Vercel (docs/cron-jobs, cập nhật 08/2026 — đọc bằng WebFetch, không
  đoán): gọi **GET** tới đường dẫn trong `vercel.json`, user-agent
  `vercel-cron/1.0`, header `x-vercel-cron-schedule`; đặt `CRON_SECRET` thì gửi
  `Authorization: Bearer <CRON_SECRET>`; **Hobby: một lần/ngày, sai số ±59
  phút**; Pro: mỗi phút; **không thử lại khi lỗi**, có thể lỡ nhịp hoặc gọi
  trùng → việc phải chịu được gọi hai lần (đã thế: khoá chống trùng tất định).

### Làm gì
- `src/lib/lich-dang/cron.ts` — `kiemMaCron(header, secret)` thuần: chưa đặt
  biến hoặc biến < 16 ký tự → `chua-bat`; sai/thiếu → `sai`; so sánh thời gian
  hằng. Tách khỏi tệp tuyến vì App Router cấm xuất thêm hàm từ route.
- `src/app/api/v1/lich-dang/cron/route.ts` — `GET`: `chua-bat` → **503 kèm câu
  phải làm gì** (không phải 401 câm); `sai` → 401; đúng → `goNhipTatCa` rồi
  `after(chay)` cho từng dự án; `maxDuration` 300.
- `lich-dang.server.ts` — `NguonGo` thêm `"cron"`; `laMayChuGo()`; **`lanGoVpsCuoi`
  ghi cho cả `cron`** — không thì trang Bắt đầu tưởng "chưa ai gõ" và gõ chồng
  (tiêu tiền AI hai lần); `goNhipTatCa({goc})`: liệt kê `project_integrations`
  loại `lich_dang` đang `configured` + dự án `active`, giải mã mã tại chỗ, gọi
  đúng `goNhip` với nguồn `cron`; dự án giải mã hỏng → `sai-ma`, đi tiếp.
- Thẻ lịch: nhãn nguồn `cron: "cron Vercel"`; hai câu "Máy chủ (VPS)" → "(VPS
  hay cron Vercel)".
- `vercel.json`: `crons: [{ path: "/api/v1/lich-dang/cron", schedule: "0 12 * * *" }]`
  = **19:00 giờ Việt Nam**. ⚠️ Bẫy: lịch chỉ mở lượt khi giờ VN ≥ `gioChay`;
  cron phải SAU giờ hẹn. Thẻ khuyên 6:00 nên ổn; ghi rõ ở mục 24.
- **Fail-closed**: chưa đặt `CRON_SECRET` thì cron gọi cũng bị từ chối → đưa
  lên trước không tiêu gì; kích hoạt là quyết định của chủ dự án (A2 cách mới).

### Phép thử
- `tests/unit/lich-dang-cron.test.ts` 4 ca (chưa bật / ngắn / sai 6 kiểu / đúng).
- `tests/integration/lich-dang.test.ts` thêm 1 ca chạy thật trên SQLite: chưa
  lịch → `[]`; có lịch → `da-tao` cho `p1`, chạy `chay()` ra đúng 1 job; trạng
  thái ghi nguồn `cron`, `lanGoVpsCuoi` = lúc gõ, **`goTuTrang` null** (lưới an
  toàn im). 21/21 hai tệp.

### Cổng
tsc 0 · eslint 0 · vitest **519/519** (70 tệp) · `next build` 0 (có
`/api/v1/lich-dang/cron`) · e2e **15 phép đạt qua HAI lượt**: lượt đủ 9 xanh
rồi máy chủ dev chết sau phép 9 (log lần này không có dòng hết bộ nhớ, RAM
trống 4,5 GB), 6 phép sau `ERR_CONNECTION_REFUSED`; gieo lại và chạy riêng 3
tệp đó → 6/6. Cùng mẫu vòng 83; không trỏ về mã. Cổng 3100 lại bị dự án khác
chiếm → `E2E_PORT=3219`.

### Chưa làm / giới hạn
- Chưa kiểm được trên Vercel thật (cần `CRON_SECRET` của chủ dự án + một ngày).
- Gói Vercel của chủ dự án chưa rõ (Hobby hay Pro); lịch đặt theo Hobby.
- Bài ra vẫn chờ khách duyệt (C2) — chưa gửi khoá duyệt thì `/tin-tuc` vẫn trắng.

## 16/09/2026 (vòng 84) — Kiểm bản đã đẩy trên Vercel; vòng này việc chính ở halongxanh

- **Vercel sau `d99c763`:** `/api/v1/health` 200, `/login` 200 và đúng trang
  Antigravity, `/bat-dau` · `/tro-chuyen` · `/projects` 307 về `/login`. Phần sau
  đăng nhập không kiểm được từ đây (không có tài khoản thật).
- Việc chính vòng này ở kho halongxanh (vòng 25): kiểm kỹ `/lien-he` và `/du-an`,
  loại ba hướng tối ưu bằng số đo, **không giữ thay đổi mã nào**. Bài học đo ghi ở
  sổ bên đó — đáng đọc trước khi tối ưu hiệu năng ở bất kỳ kho nào: **một lượt
  Lighthouse không kết luận được** (cùng bản dựng ra 82 rồi 78), FCP ≠ LCP, và
  trang tắt JS không chạy hẹn giờ trong trang.
- Cổng 3100 lúc cuối vòng đã trống — dự án "TopHSA" tự tắt, không phải do tôi.

## 16/09/2026 (vòng 83) — Tối ưu có số đo: zod (64 KB nén) bị gửi thừa xuống trình duyệt ở 4 trang

Chị bảo "kiểm tra kĩ lại rồi tiếp tục tối ưu, cả Antigravity lẫn halongxanh".
Phần halongxanh ghi ở sổ bên kia (vòng 24, commit `de7d124`).

**Cổng:** tsc 0 · eslint 0 · vitest 514/514 · `next build` 0 · e2e: **cả 15 phép
đều đạt trên mã cuối, nhưng qua HAI lượt, không phải một lượt trọn** — xem mục
"e2e và bộ nhớ" dưới.

### Cách đo
Bản `next build` thật, `next start` ở cổng **3218** (3100 đang bị một dự án
khác chiếm — xem dưới), CSDL e2e, đăng nhập chủ sở hữu. Ba hồ sơ: máy bàn không
bóp; điện thoại bóp 1,6 Mbps / trễ 150 ms / CPU chậm 4× có cache; và điện thoại
bóp **tắt cache** (giữ cookie) — lượt vào lạnh thật.

### Số đo TRƯỚC khi sửa
| Trang | Máy chủ trả HTML | JS (máy bàn) | FCP điện thoại lạnh |
|---|---|---|---|
| `/login` | — | 237 KB | 1.236 ms |
| `/bat-dau` | 82 ms | **307–311 KB** | **1.892 ms** |
| `/tro-chuyen` | 32 ms | 244 KB | 1.424 ms |
| `/projects` | 32 ms | 238 KB | 1.404 ms |
| `/automations` | 35 ms | 238 KB | 1.704 ms |

Lượt có cache (chuyển trang trong phiên) mọi trang FCP 350–880 ms — Antigravity
nhìn chung ổn; chỗ lệch rõ nhất là `/bat-dau`, chậm hơn `/projects` ~0,5 s lạnh.

### Tìm ra gì
- `/bat-dau` kéo thêm **một gói riêng 285 KB thô / 64 KB nén** mà `/projects`
  không có. Bản dựng rút gọn tên nên không đọc được đường dẫn.
- **Giả thuyết đầu của tôi SAI**: tưởng là sổ đăng ký 24 module (lời nhắc toàn
  chữ, nén 4,5×). Tìm trong gói: **0** mã `RIS_`, nhưng có `__zod_globalConfig`
  → là **thư viện zod**. Dòng `import "@/domain/modules/registry"` nằm ở
  `page.tsx` phía máy chủ, vô hại.
- Chuỗi thật: `bat-dau/go-ho-lich.tsx` (client) chỉ cần bảng câu chữ
  `CAU_GO_TU_TRANG` → import từ `luoi-an-toan.ts` → dòng 1 tệp đó import GIÁ TRỊ
  từ `./lich-dang` → `lich-dang.ts` định nghĩa lược đồ zod ngay đầu tệp. Lấy một
  hằng số là kéo cả zod.
- Lần rà đầu tôi lọc import dạng `@/` và `zod`, **bỏ sót import tương đối `./`**
  — nên lúc đầu tưởng không client component nào chạm zod.
- Bản dựng xác nhận gói zod đi kèm **4 trang**: `/bat-dau`,
  `/projects/[projectId]`, `/automations/sitemap`, `/projects/new`.
  - `/projects/new`: `project-form.tsx` dùng zod THẬT để kiểm biểu mẫu → giữ.
  - `/automations/sitemap`: `sitemap-result.tsx` gọi `parseSitemapStructure` —
    hàm cần zod thật; trang nâng cao ít dùng → để vòng sau.
  - `login-form.tsx` → `actions.ts` là **báo động giả** của công cụ rà: đó là
    server action, Next thay bằng tham chiếu. Số đo `/login` 237 KB xác nhận.

### Sửa
- `src/domain/lich-dang/cau-go-tu-trang.ts` — `LyDoGoTuTrang` + `CAU_GO_TU_TRANG`,
  không import gì. `luoi-an-toan.ts` xuất lại.
- `src/domain/lich-dang/lich-dang-thuan.ts` — `BUOC_LICH_DANG`, `CHUYEN_MUC_LICH`,
  `LuotLich`, `NguonChuDe`, giờ Việt Nam, xử lý chủ đề, `BuocTienDo`. `lich-dang.ts`
  import lại để dùng và **xuất lại** → mọi đường import cũ (máy chủ, phép thử)
  giữ nguyên.
- `tom-tat.ts`, `go-ho-lich.tsx`, `lich-dang-card.tsx` lấy từ phần thuần; kiểu
  `CauHinhLich` lấy bằng `import type` (bị xoá khi biên dịch).
- Rà lại 5 bước import: cả 5 tệp liên quan sạch zod.
- Luật ghi vào đầu hai tệp mới: **tệp mà client component import thì không được
  import GIÁ TRỊ từ mô-đun có zod.**

### Số đo SAU khi sửa — và phần nào KHÔNG kết luận được
Bản dựng mới (đọc `page_client-reference-manifest.js`, tìm `__zod_globalConfig`
trong từng gói): `/bat-dau` **0 gói zod**, JS client nén ~98 → **~34 KB**;
`/projects/[projectId]` **0 gói zod**, ~57 KB. `/automations/sitemap`,
`/projects/new` vẫn có — đúng dự kiến.

Điện thoại lạnh (cache tắt, 1,6 Mbps, CPU 4×), cùng máy chủ, cùng kịch bản:

| Trang | JS tải trước | JS tải sau | FCP trước | FCP sau |
|---|---|---|---|---|
| **`/bat-dau`** | 311 KB | **246 KB** | 1.892 ms | 1.792 ms |
| `/projects/project_local_demo` | (chưa đo trước) | 270 KB | — | 1.656 ms |
| *đối chứng* `/login` | 237 KB | 237 KB | 1.236 ms | 1.132 ms |
| *đối chứng* `/projects` | 242 KB | 242 KB | 1.404 ms | 1.392 ms |
| *đối chứng* `/automations` | 242 KB | 242 KB | 1.704 ms | 1.612 ms |

- **Chắc chắn:** `/bat-dau` bớt **65 KB JS mỗi lượt vào lạnh (−21 %)** — ít byte
  phải tải và phân tích hơn; lợi rõ nhất trên máy yếu, mạng tính theo dung lượng.
- **KHÔNG kết luận FCP nhanh hơn:** −100 ms ở `/bat-dau` nằm trong dao động của
  chính các trang KHÔNG sửa (`/login` −104 ms, `/automations` −92 ms giữa hai
  lượt). Muốn tách được thì phải chạy nhiều lượt lấy trung vị — chưa làm.
- `/projects/[projectId]` không có số "trước" nên không nêu mức cải thiện; chỉ
  nói được là gói zod đã rời trang đó.

### Cổng e2e bị chặn bởi một dự án khác
Cổng 3100 trên máy đang là `next start -p 3100` của trang "ProgrammingEdu ×
TopHSA" — không phải của tôi, tôi không tắt (trong lúc làm nó còn tự khởi động
lại, PID đổi 6392 → 19920). `playwright.config.ts` giờ đọc `E2E_PORT` (mặc định
vẫn 3100): `E2E_PORT=3219 npm run test:e2e`.

### e2e và bộ nhớ — vì sao không có một lượt 15/15 trọn
- **Lượt 1** (9 đỏ): phép đăng nhập đứng ở `/login` 30 giây — chuyển sang
  `/bat-dau` phải chờ biên dịch lần đầu (`next build` vừa xoá cache dev), mà
  `toHaveURL` dùng trần `expect` 30 giây chứ không phải trần điều hướng. Tám phép
  sau: `ERR_CONNECTION_REFUSED` — máy chủ dev chết, log không có lỗi.
- **Lượt 2** (10 xanh, 5 đỏ): log in ra nguyên nhân —
  **`memory allocation of 16777216 bytes failed`**, ngay sau `GET /projects/new`.
  Turbopack (dev) hết bộ nhớ hệ thống; các phép sau mất kết nối. Phép bản Nâng
  cao đỏ trước đó vì `/analytics` treo quá 90 giây (trang này gọi `googleapis.com`,
  lượt thường 4,6–10 s) — trùng lúc máy đang cạn bộ nhớ.
- **Lượt 3** (gieo lại dữ liệu, chỉ 3 tệp vừa đỏ): **6/6 xanh**, không hết bộ nhớ.
- Kiểm riêng: `/analytics` không import gì trong phần sửa, kể cả qua một bước.
  Phép `day-github` (trang chi tiết dự án, có `lich-dang-card`) và bản Đơn giản
  (mở `/bat-dau`, `/tro-chuyen`) xanh ngay ở lượt 2.
- Kết luận có giới hạn: mọi phép đều đạt trên mã cuối; lý do các lượt đỏ có bằng
  chứng trong log và không trỏ về mã. Nhưng chưa có một lượt trọn — muốn có thì
  phải chạy lúc máy rảnh bộ nhớ (RAM trống sau khi máy chủ chết: 5,3/15,9 GB).

## 15/09/2026 (vòng 82) — Rà lại mã vừa đẩy: một lỗi thật, và một phép thử tự dối mình

Vòng 81 đẩy 8.665 dòng. Vòng này đọc lại chính nó thay vì thêm tính năng.

### Lỗi thật tìm được: lượt thành công nuốt mất tin của lượt hỏng
Sau một lượt AI lỗi, tin người dùng **đã nằm trong cơ sở dữ liệu** nhưng trên
màn nó mới chỉ là *tin tạm* (`tam-N`). Nếu người dùng không bấm *Gửi lại* mà gõ
tin mới, và lượt đó thành công, nhánh thành công lọc bỏ mọi `tam-*` — **tin cũ
biến mất khỏi màn** dù vẫn còn trong cơ sở dữ liệu (tải lại trang thì hiện lại).

Chữa: sau mỗi lượt lỗi, lấy lại tin từ máy chủ (`taiLaiTin`) để mọi tin trên màn
đều mang id thật. Kèm một dọn dẹp: cuộc vừa tạo cho chính lượt đó mà tin không
vào được (lỗi không phải của AI) thì xoá đi, đừng để lại cuộc rỗng tên "Cuộc
trò chuyện mới" trong danh sách.

### Phép thử vòng 81 tự dối mình — chỗ này đáng nhớ hơn cả cái lỗi
Câu kiểm "tin của người dùng vẫn hiện trên màn" viết là
`getByText(TIN_A)`. Nhưng **tiêu đề cuộc lấy từ chính tin đầu**, nên chuỗi đó
cũng nằm ở danh sách bên trái. Phép thử xanh kể cả khi bong bóng tin đã biến
mất. Đã sửa thành `locator("ol li").filter({hasText})` — chỉ tính bong bóng
trong khung trò chuyện.

**Cách chứng minh một phép thử có tác dụng: gỡ bản sửa ra, chạy lại, phải ĐỎ.**
Đã làm đúng thế: bản chưa sửa → ✗ đúng dòng then chốt; bản đã sửa → ✓. Dùng
`next dev` thay vì `next build` nên hai lượt thử chỉ mất vài phút.

### Đưa vào kho thành e2e chính thức
`tests/e2e/tro-chuyen.spec.ts` (phép thứ 15). Lượt 1 gọi **thật** ra nhà cung
cấp bằng khoá **giả** → 401 thật → đo đường lưu-trước-khi-gọi. Lượt 2 chặn ở
trình duyệt và **trả lời giả** → có một lượt thành công mà không tốn tiền, và
đó chính là lượt bắt được lỗi trên. Khoá giả cố ý **không bắt đầu bằng `sk-`**
để máy quét bí mật khỏi báo động giả, và phép thử đòi câu lỗi không chứa khoá.

### Hai chỗ khác đã kiểm, không phải lỗi
- `lietKeTin` lấy N tin **mới nhất** (`desc` + `limit`) rồi `reverse()` — nên cả
  lịch sử gửi cho model lẫn "Gửi lại" đều bám đúng tin cuối, không phải tin đầu.
- Bốn nhà cung cấp đều nhận `messages`; `prompt` không bị gửi trùng. 24 module
  cũ không truyền `messages` nên đường của chúng không đổi.

### Đo trên mạng
`/tro-chuyen` trên Vercel trả 307 về `/login` (tuyến có thật, không phải 404) —
bản đẩy đã lên. Phần sau đăng nhập không kiểm được từ đây vì không có tài khoản
thật. `npm run kiem:neon` từ chối kết luận về Neon vì máy này không có URL Neon
— đúng như nó phải làm. **A8 vẫn là việc của chủ dự án.**

### Phép thử chập chờn đã chữa
Mục "xoá cuộc" chờ cứng 1,5 giây → đỏ một lượt rồi xanh lượt sau. Đổi sang chờ
điều kiện (đếm lại tới khi danh sách giảm). Chạy hai lượt liên tiếp: 17/17 cả hai.

### Trần thời gian e2e: chữa gốc, thôi đổ cho "chạy lại là đạt"
Cùng một kiểu hỏng giả đã xảy ra 13/09 (hai lần) và 15/09 (hai lần nữa). Lần này
tìm ra nguyên nhân cụ thể: **`next build` và `next dev` dùng chung thư mục
`.next`**, nên chạy `npm run test:e2e` NGAY SAU một lượt build là máy chủ dev
phải biên dịch lại từ đầu. Hậu quả đo được:
- lượt 1: `Timed out waiting 120000ms from config.webServer` — cả bộ đỏ mà
  không phép thử nào kịp chạy;
- lượt 2: `page.goto /dashboard` quá 60 giây — đỏ đúng một phép, vì đúng một
  lần biên dịch trang đầu.

Sửa trong `playwright.config.ts`: `webServer.timeout` 120 → **240 giây**,
`navigationTimeout` 60 → **90 giây**, `timeout` mỗi phép 120 → **180 giây**. Đây
là chi phí biên dịch của máy dev trên ổ đĩa chậm, không phải trang chạy chậm —
Next tự in "Slow filesystem detected" mỗi lượt khởi động.

**Nhưng nới trần chưa đủ — lượt sau vẫn hết giờ ở 240 giây, và lần này log nói
rõ hơn nhiều:**

```
[WebServer]  GET /api/v1/health 404 in 79ms
```

Máy chủ **đang chạy**, trả lời trong 40–150 ms, nhưng **không biết tuyến
`/api/v1/health`** — tuyến có thật (`src/app/api/v1/health/route.ts`) và vẫn
chạy trên Vercel. Tức là **cache `.next` đã hỏng**, không phải chậm.

Nguyên nhân tìm ra ở lượt sau, in ngay trong log máy chủ:

```
[WebServer] Persisting failed: Unable to write SST file 00000019.sst
```

Turbopack giữ một cache bền (SST) trong `.next`. Tiến trình bị **giết giữa lúc
đang ghi** cache đó thì tệp dở dang, và lần khởi động sau bảng tuyến lệch khỏi
mã nguồn — trang có thật vẫn 404. Ở đây thủ phạm là chính tôi: mỗi lần phiên
làm việc kết thúc, tiến trình nền bị dọn, đúng lúc `next dev` đang ghi cache.
(`next build` và `next dev` dùng chung thư mục `.next` làm chuyện này dễ xảy ra
hơn, nhưng không phải nguyên nhân gốc.)

Chữa: `rm -rf .next` rồi chạy lại — sau đó **15/15 đạt, mã thoát 0**.

**Dấu hiệu phân biệt, ghi để khỏi lần mò lại:**
- hết giờ mà log **không có dòng nào** → máy chủ đang biên dịch thật (chậm);
- hết giờ mà log **đầy `404 in <vài chục>ms`** → cache hỏng, xoá `.next`.

Ghi thêm: **thứ tự cổng nên là e2e TRƯỚC `next build`**, hoặc chấp nhận lượt e2e
đầu sau build sẽ chậm.

## 15/09/2026 (vòng 81) — Màn Trò chuyện: hỏi AI bằng lời thường ngay trong Antigravity

Chị bảo: *"giá hiện tại tôi đang dùng là Claude Pro (22 đô/tháng tính cả thuế).
làm khung trò chuyện trước đi."*

**Điều phải nói trước, vì nó đổi cách làm:** gói **Claude Pro KHÔNG chạy được
Antigravity**. Pro là quyền dùng *ứng dụng* Claude (web/desktop), không kèm khoá
API; Điều khoản Anthropic cấm dùng tài khoản ứng dụng cho phần mềm khác. Nên màn
Trò chuyện chạy bằng **khoá AI chị đã tự lưu trong Antigravity** (BYOK) —
DeepSeek/OpenAI/Gemini/Anthropic, khoá nào có thì dùng, mỗi tin là một lượt gọi
tính vào tài khoản của chủ khoá. Thứ tự ưu tiên: DeepSeek → Anthropic → OpenAI →
Gemini (rẻ trước).

### Làm gì
- `/tro-chuyen` — danh sách cuộc bên trái (điện thoại: gập lại thành một dòng
  bấm ra), khung tin ở giữa, ô nhập dưới cùng. Enter gửi, Shift+Enter xuống
  dòng, có chặn gửi nhầm khi đang gõ dấu tiếng Việt (`isComposing`).
- Ba gợi ý mở đầu theo đúng ngành của chị (sàn môi giới bất động sản), gắn cuộc
  vào một dự án để trợ lý biết tên/website/giọng văn của dự án đó.
- Lời dặn trợ lý nói thẳng: **không bịa số**, có ngày hôm nay, và **"CHƯA tự
  chạy được việc"** — nó chỉ đường tới `/pipelines?luong=website_draft`,
  `/bat-dau`, `/projects`, `/analytics`, `/ai-keys` chứ không tự bấm. Đường dẫn
  trong câu trả lời tự thành liên kết bấm được.
- Ba tầng giới hạn để một cuộc dài không đội tiền: 4.000 ký tự mỗi tin, 24.000
  ký tự lịch sử, tối đa 30 lượt gần nhất (cắt từ mới về cũ, bỏ lượt trợ lý mở
  đầu lơ lửng, gộp hai lượt cùng vai liền nhau).

### Hai chỗ dễ hỏng, đã xử trước
- **Gọi AI hỏng thì mất chữ đã gõ.** Nên tin của người dùng được **lưu trước**
  khi gọi model; hỏng thì màn hiện lỗi kèm nút *Gửi lại* (gửi lại không nhân đôi
  tin). Đã bấm thử thật: lỗi hiện ra *"AI provider từ chối yêu cầu. (HTTP 401)…
  Tin nhắn của bạn đã được lưu — bấm Gửi lại để thử tiếp"*, tải lại trang tin
  vẫn còn, tiêu đề cuộc lấy từ tin đầu.
- **Khoảng giữa lúc Vercel dựng mã và lúc chị chạy migration.** Bảng chưa có mà
  vào `/tro-chuyen` sẽ là lỗi 500 — thay vào đó bắt đúng mã lỗi Postgres `42P01`
  (và `no such table` của SQLite) rồi trả **503 kèm câu phải làm gì**. Đây là
  **A8** trong `VIEC-CAN-LAM.md`: `npm run db:neon:migrate`, một phút.

### Đã chứng minh
- Bấm thử trên **bản dựng thật** (`next build` rồi chạy, CSDL e2e, khoá DeepSeek
  **giả** — khoá thật là tiền của chị): **13/13 mục đạt** — vào từ thanh bên, ô
  nhập mở khi có khoá, AI lỗi → tin vẫn lưu + nút *Gửi lại*, câu lỗi **không lộ
  khoá**, mở lại thấy tin cũ, điện thoại 412 px **không tràn ngang**, mọi nút
  ≥ 24 px, console sạch.
- Hai tệp migration sinh ra **chỉ tạo hai bảng mới**, không đụng bảng nào đang
  có: `drizzle/0007_green_tenebrous.sql`, `drizzle-postgres/0005_dashing_maverick.sql`.
- Khoá giả lưu qua API rồi **xoá ngay sau khi thử** — CSDL e2e không giữ lại.
- Cổng: tsc 0 · eslint 0 · vitest **514/514** (69 tệp) · `next build` 0 · e2e
  **14/14**. Lượt e2e đầu hỏng 2 phép (`auth-foundation`, `day-github`) — Next
  in "Slow filesystem detected", biên dịch trang đầu quá trần 120 giây; chạy
  lại cả bộ trên cache ấm: 14/14, mã thoát 0. Đúng loại hỏng giả đã ghi trong
  `playwright.config.ts` ngày 13/09, không phải do mã mới.

### Hai lỗi của tôi trong vòng này, ghi để khỏi lặp
- **Lại chạy cổng qua ống dẫn** (`npm run test:e2e | tail -40`): `tail` nuốt mã
  thoát nên vỏ báo "exit 0" trong khi 2 phép đang đỏ, và `tail` còn cắt mất lý
  do hỏng. Đã có luật này từ 13/09 mà vẫn tái phạm. Cách đúng: `lệnh > tệp 2>&1;
  echo $?`.
- **Đè PDF lên bản Markdown**: `md-sang-pdf.mjs` nhận `<vào> <ra>`, tôi truyền
  hai tệp `.md` nên `BAN-GIAO-PHIEN.md` bị ghi đè bằng PDF của
  `VIEC-CAN-LAM.md`. Khôi phục bằng `git checkout --` rồi gõ lại bốn sửa đổi
  (chúng chưa commit nên git chỉ cứu được bản cũ). Đọc chữ ký tham số trước khi
  chạy kịch bản có ghi ra tệp.

### Chưa làm (cố ý)
- Trợ lý **chưa tự chạy việc** từ khung chat (dựng web, đăng bài). Bước sau, và
  phải có màn xác nhận trước khi nó tiêu tiền hay đẩy bài.
- **Chưa trả lời nhỏ giọt từng chữ** (streaming) — đợi cả câu rồi hiện.
- **Giá gói tháng và hạn mức** vẫn chờ chị quyết (mục 8, `docs/nghien-cuu-dung-website.md` 6.3).

## 15/09/2026 — Vì sao màn Phân tích không thấy truy vấn; Bing chưa lập chỉ mục trang

Chị gửi ảnh: Search Console đã kết nối (`sc-domain:halongxanh360.vn`, 14/08 →
10/09): 1 lượt bấm, 2 lượt hiển thị, vị trí TB 3,0; bảng trang 6 dòng, mỗi dòng
1 lượt hiển thị; bảng truy vấn ghi "chưa có truy vấn nào". Tìm "halongxanh360"
trên Bing ra halongxanh360.com.

- **Bảng truy vấn trống KHÔNG phải lỗi.** Google ẩn truy vấn chưa được vài chục
  người gõ trong 2–3 tháng: không có dòng trong bảng hay API, nhưng VẪN tính vào
  tổng (Search Central Blog 10/2022, "A deep dive into Search Console performance
  data filtering and limits"). Có 2 lượt hiển thị → cả 2 truy vấn đều bị ẩn.
- **Bảng trang cộng ra 6 > thẻ Hiển thị 2 cũng không phải lỗi:** theo trang thì
  mỗi trang một lượt, theo website thì một lượt cho cả ô kết quả (Search Console
  Help, "Impressions, position, and click data").
- **Chỗ sai là câu chữ của Antigravity**: "chưa có truy vấn nào" khiến người đọc
  tưởng hỏng, và tóm tắt gửi AI nói "chưa truy vấn nào có lượt hiển thị" — model
  dễ khuyên nhầm "không ai tìm". Sửa:
  - `tinhAnDanh` (miền) = tổng − cộng các dòng truy vấn; `null` khi số dòng chạm
    trần (1000) vì hiệu số sẽ lẫn truy vấn chưa lấy về. 4 phép thử.
  - Máy chủ lấy hết truy vấn Google công bố (trần 1000) rồi mới cắt top 15.
  - Ô trống nói rõ "Google đã hiện website N lần nhưng ẩn hết truy vấn…"; ghi chú
    dưới hai bảng khi bảng trang cộng lớn hơn tổng, hoặc có phần truy vấn ẩn.
  - Tóm tắt gửi AI ghi rõ phần bị ẩn, kèm "KHÔNG kết luận là không ai tìm".
- **Bing chưa lập chỉ mục.** Tìm chính xác `"halongxanh360.vn"` trên Bing
  (15/09): 0 kết quả từ tên miền này; đầu trang là halongxanh360.com (một mẫu
  giao diện CRM, trùng tên), vinhomehalongxanh.vn, halongxanhland.com. Bot Bing
  và Google tải trang được (200, 0,2–0,3 s). Không thấy `BingSiteAuth.xml` hay
  thẻ `msvalidate` — xác minh Bing có thể qua DNS hoặc nhập từ Search Console,
  chưa biết. Tệp khoá IndexNow trả 200. Việc chị: A7 trong `VIEC-CAN-LAM.md`.
- Tìm trên Google từ máy tôi bị trang chặn bot → không đo được thứ hạng Google từ
  đây; số thật là Search Console. Có vị trí TB 3,0 nghĩa là khi Google hiện thì
  trang đứng trang 1 — chỉ là còn quá ít lượt tìm.
- **Ý tưởng "trò chuyện nhờ tạo web" (MCP): CHƯA làm, chưa có dòng mã nào.**
  `docs/nghien-cuu-dung-website.md` mục 6: cửa MCP bị chủ dự án phản đối (vẫn
  phải thêm connector trong Claude; trạng thái chẻ đôi giữa Claude và
  Antigravity); cửa chính 6.3 là trò chuyện NGAY TRONG Antigravity chạy trên
  khoá của chủ dự án và bán gói tháng — trạng thái "Cần làm", còn chờ chị quyết
  giá gói và thứ tự làm (mục 8).
- Cổng: tsc 0 · eslint 0 · vitest **493/493** (65 tệp).

## 13/09/2026 18:40 — SỰ CỐ VERCEL: `sharp` không nạp được → 500 trang dự án/dashboard/lịch đăng

- Chị chụp Logs Vercel 18:16: `Failed to load external module sharp-20c6a5da84e2135f`
  ở GET trang dự án và POST `/api/v1/lich-dang/…` mỗi 10 phút. Nghĩa là lịch
  đăng chưa từng chạy được trên Vercel — hàng chờ trống, `/tin-tuc` thật đang
  "Chưa có bài viết nào".
- Cơ chế (đọc từ build ở máy): Next 16 Turbopack coi sharp là gói ngoài ESM →
  tạo liên kết `.next/node_modules/sharp-<băm>` → `node_modules/sharp`, nạp bằng
  `externalImport` = `import("sharp-<băm>")`. `pino`, `better-sqlite3` cũng có
  liên kết băm nhưng nạp bằng `externalRequire` (`require`) và chạy tốt trên
  Vercel. Lockfile có đủ `@img/sharp-linux-x64` 0.35.3 + libvips 1.3.2 — không
  phải thiếu gói nhị phân.
- Sửa hai lớp: `c0c8dc1` nạp sharp muộn trong `thuAnhChoWeb` (màn không đụng
  ảnh không chết theo); `a5a8351` nạp bằng `createRequire(import.meta.url)("sharp")`
  → Turbopack dịch thành `externalRequire("sharp-<băm>")` cùng đường với pino;
  `next.config` `outputFileTracingIncludes` cho sharp/@img/detect-libc/semver.
  Kiểm ở máy: hết shim `[externals]_sharp` ESM; require băm từ chunk phân giải
  tới `node_modules/sharp/dist/index.cjs` và thu ảnh được; 29 test liên quan đạt.
- CHƯA xác nhận trên Vercel lúc ghi (cần chị đăng nhập tải lại). `/ready` đã
  cho thấy bản ≥ `78603d2` lên lúc 18:40.
- Bài học: lỗi này có từ khi thêm chọn ảnh (chon-anh, ~11/09) mà không ai
  thấy vì A5 (xem bảng Deployments / mở trang dự án trên Vercel) chưa làm; tôi
  chỉ đo `/login` và `/api/v1/health` (không kéo sharp) nên báo "bản thật ok" —
  sai. Từ nay kiểm bản thật phải gồm một trang cần đăng nhập.
- Chạy thử kịch bản: halongxanh360 5/5 (bước 3 bộ chọn kịch bản sai, trang
  đúng); chị đã deploy bản sáng nay. Antigravity bước 6–8 đạt trên bản build ở
  máy (zip 250 KB/0,5 s từ job gieo sẵn); 9–10 cần tài khoản của chị.

## 13/09/2026 — ĐỢT KIỂM TRƯỚC KHI GẶP KHÁCH (sau vòng 80, theo lệnh mới của chị)

Chị chốt: B1 là việc của chị (không phải khách); C1 có tin tức nhưng làm sau
halongxanh360; C2 người duyệt bài là KHÁCH; C3 chọn B giữ nguyên; D1/D2 bỏ.
Rồi yêu cầu: rà kỹ cả hai sản phẩm, báo lỗi/trục trặc để chị chạy thử lần cuối
chiều 13/09 mang cho khách. Báo cáo đầy đủ:
`docs/kiem-truoc-khi-gap-khach-13-09.md` (+PDF). Tóm tắt điều git không giữ:

**halongxanh360 (kho `D:inhomes_ha_long_xanh`, 2 commit `d5ed3e5`, `c586ce3`
— CHƯA deploy, chị chạy `./trien-khai.sh`):**
- Trang thật ĐÃ là bản có sửa 13/09 (chân trang /60, sizes 46vw) → chị đã
  deploy đợt trước mà chưa báo; A1 chỉ còn đợt sáng nay.
- 31/31 URL sitemap 200; quét trình duyệt điện thoại: 0 ảnh vỡ, 0 thiếu alt,
  0 chữ lộ, console sạch. "FAILED /tin-tuc?_rsc" trong kịch bản quét là tải
  trước bị huỷ khi đóng trang — dương tính giả.
- `/tin-tuc` lạnh 8,4 s (Neon ngủ) → bộ nhớ đệm trong tiến trình
  (`docBaiViet`/`docMotBai`): trả ngay bản đang có, làm mới ở nền, ghi/duyệt/gỡ
  xoá đệm; `kiem-dem-bai.ts` 6 ca. `trien-khai.sh` đã tự mở /tin-tuc sau khi bật.
- Lighthouse điện thoại trang thật: trang chủ 73 (LCP 5,5 s — chị chọn giữ),
  các trang khác 89–92; a11y/bp/seo 100 trừ phân khu 90, quỹ căn 97, tài liệu
  96 → sửa (`ClipReveal as="li"` ở 4 chỗ, 3 chỗ chữ mờ) → bản build 100/100/100.
- Mô tả 201–232 ký tự → 143–154; tiêu đề phân khu tuyệt đối với tên ngắn.
- Tìm kiếm ngoài (không phải Google VN) chưa thấy tên miền; số thật ở Search
  Console (tới 11/09: 16/31 vào chỉ mục). Đã nói thẳng trong báo cáo.
- `llms.txt` 170 dòng, mọi link 200 (hai "404" trong phép đo là dấu phẩy dính
  cuối link — giả).
- `npm run kiem` 20/20.

**Antigravity (commit đợt này):**
- Bản thật Vercel: health/ready ok; `/login` 1,2–1,7 s từ máy tôi.
- Đi qua 17 màn ở máy tính + điện thoại trên bản build (CSDL e2e): mọi màn
  TTFB 10–400 ms, hiện xong < 0,5 s; đăng nhập < 0,5 s.
- Sửa: link chết `/automations/run` trong đường dẫn phân cấp (404 + tải trước
  404 ở mọi màn chạy module); ô "Chọn luồng" 450 px làm `/pipelines` tràn
  ngang trên điện thoại; nhãn bước dựng web 1/3 → 1/4; `/ready` báo
  `automationProvider: "mock"` (hằng cứng) → "app-native"; `errorResponse` ghi
  nhật ký lỗi 500 không rõ nguồn (trước: 500 mà log trống).
- `/automations/sitemap` → `GET sitemap-jobs` 500 = "Module 1 chưa cấu hình:
  thiếu BRIDGE_DATABASE_URL" (máy tôi không có biến); trên Vercel chị kiểm
  (A6). Mã 500 cho lỗi cấu hình là chưa đẹp — chưa sửa.
- Thẻ Drive/Lịch đăng "trống" trong ảnh chụp là do dự án e2e đầu tiên đã LƯU
  TRỮ (canEdit=false) — không phải lỗi; API các thẻ đều 200.
- Bài học đo: Git Bash đổi `/api/...` thành `C:/Program Files/Git/api/...` khi
  truyền tham số → `MSYS_NO_PATHCONV=1`; cookie phiên là Secure nên
  Playwright request context không gửi qua http — đặt header cookie tay.
- e2e: 13/14 lần đầu (ECONNRESET ở bước dọn dẹp khi dev server bận), chạy lại
  riêng spec đó: đạt → chập chờn, không phải lỗi sản phẩm. vitest 489/489.

## 13/09/2026 — VÒNG 80 · tự rà lại mã vòng 74–79; `sizes` dải ảnh tôn trọng trần 80vw; dọn máy; DỪNG theo lệnh

- **Tự rà diff `9fe74ce..HEAD`** (14 tệp mã, +558/−52) như người khác đọc:
  không thấy lỗi logic. Đã soát riêng: `taiNhieuCo` với ảnh dọc (bề rộng ra
  nhỏ hơn cạnh dài — `w` trong srcSet vẫn là bề rộng thật, đúng); `spawn`
  chuỗi lệnh + `shell: true` đúng overload; `arguments` trong `gtag()` sinh ra
  qua được tsc của web mẫu; `instrumentation-client.ts` đặt trong `src/` đúng
  tài liệu Next.
- **Một điểm tinh chỉnh tự phát hiện:** `sizes` của dải ảnh khai bề ngang theo
  tỉ lệ ảnh (4:3 → 21.3rem) nhưng CSS chặn `max-w-[80vw]` — đo vòng 77 thấy ô
  hiện 330 px trong khi `sizes` nói 341 px. Bọc `min(80vw, …)`; dựng lại mẫu,
  trình duyệt vẫn chọn đúng bản ở 5 cỡ màn, bấm thử 7/7.
- **Dọn máy:** đã tắt mọi máy chủ thử (3141/3142/8787), không còn tiến trình
  node/workerd/esbuild liên quan thư mục mẫu; `local.db` không đổi từ 01:55
  (không có dữ liệu gieo).
- Cổng: tsc 0 · eslint 0 · vitest 489/489 · dựng mẫu đạt.

**Phiên sau nên bắt đầu từ đâu** (khi chị cho chạy tiếp):

1. Đọc `BAN-GIAO-PHIEN.md` rồi bảng đầu `VIEC-CAN-LAM.md`. Những việc cần
   chị (A1–A5, B1, C1–C3, D1–D2) chưa đổi trạng thái trong phiên này.
2. Chưa kiểm được ngoài máy: lần đẩy GitHub thật + Cloudflare Workers Builds
   thật (B1); Google Analytics nhận sự kiện thật (cần mã G-… của chị).
3. Ý còn dở, chưa làm: gộp upsert của drive-folder / lich-dang / lead-sheet
   vào `cau-hinh-du-an.server.ts` (dọn mã, không đổi hành vi); web khách có
   mục tin tức hay không (C1, chờ chị chọn).

## 13/09/2026 — VÒNG 79 · rà rủi ro do vòng 77 tạo ra; tài liệu bắt kịp; e2e 14/14

- **Rủi ro rà:** thu ba cỡ × 8 ảnh trong một hàm Vercel. Đo sharp trên ảnh
  2560 px thật: ba cỡ song song 300–360 ms/ảnh so với 240–280 ms một cỡ —
  thêm không đáng kể (giải mã là phần nặng). Tuyến tải .zip
  (`dung-web/route.ts`) trước nay KHÔNG khai `maxDuration` (mặc định của
  Vercel); việc của nó ngang tuyến `github` (120) → khai 120 kèm ghi chú, để
  trần không đổi theo cấu hình gói.
- **Tài liệu bắt kịp vòng 74–78:** `docs/huong-dan-dung-web-cho-khach.md`
  (ảnh ba cỡ, website tự đếm khách liên hệ), `VIEC-CAN-LAM.md` mục 19 thêm
  bước 4 tuỳ chọn về Google Analytics — nói rõ đặt ở *Build variables and
  secrets*, vì bản cũ ghi sai chỗ. PDF xuất lại cả hai.
- **e2e chạy lại lần đầu từ vòng 63** (nhiều tuyến máy chủ đã đổi trong phiên):
  **14/14** đạt, 4,1 phút.

Cổng: tsc 0 · eslint 0 · vitest 489/489 · next build đạt · e2e 14/14.

## 13/09/2026 — VÒNG 78 · phép thử cho đường ảnh Drive; xô giới hạn nhịp khi không rõ IP; halongxanh360 không dính lỗi font

- **halongxanh360 không dính lỗi thứ tự font của vòng 76**: `next/font/google`
  với `subsets: ["latin", "vietnamese"]` — không có latin-ext nên không chồng
  vùng. Không sửa gì bên ấy.
- **`layAnhChoWeb` chưa từng có phép thử** (module `server-only`, và đường ba
  cỡ chỉ chạy khi có Drive thật). Thêm `tests/unit/lay-anh-cho-web.test.ts`
  (giả đúng một thứ là Drive): ba cỡ trả lộn xộn → bản lớn nhất là ảnh chính,
  hai bản nhỏ vào `bienThe`; ảnh gốc nhỏ → không `bienThe`; Drive cũ không có
  `taiNhieuCo` → đường cũ; một ảnh hỏng → bỏ tấm đó, ảnh được chọn làm mở đầu
  đứng đầu; bộ nhớ đệm → lượt sau không gọi Drive; chưa nối Drive → rỗng.
  4/4 đạt ngay lần đầu.
- **Kịch bản mất khách trong tuyến `/api/lien-he` sinh ra**: IP đọc từ
  `cf-connecting-ip` rồi `x-forwarded-for`; không có cả hai (chạy `next start`
  không qua proxy, hoặc proxy chỉ đặt `x-real-ip`) thì MỌI khách rơi vào cùng
  xô "?" với trần 5 lượt/10 phút → khách thứ sáu bị 429 và thấy "Không gửi
  được". Sửa: thêm `x-real-ip`; xô "?" dùng trần 60/10 phút (vẫn chặn lũ).
  Trên Cloudflare (đường chính) không đổi gì.

Cổng: tsc 0 · eslint 0 · vitest **489/489** (64 tệp). Dựng mẫu: soát 0 lỗi,
tsc + next build đạt.

## 13/09/2026 — VÒNG 77 · ảnh đáp ứng cho web khách (ba cỡ, srcSet/sizes); khoảng trống 2 s trước lần vẽ đầu trong Lighthouse là tạo tác của công cụ

**Dương tính giả, ghi để khỏi đuổi theo lần nữa.** JSON Lighthouse vòng 76 báo
phần tử LCP (ảnh mở đầu) có "element render delay" 2 172 ms dù TTFB 10 ms, tải
ảnh 19 ms; mốc quan sát thật: mọi tệp về trước 60 ms, DOMContentLoaded 48 ms,
load ~250 ms, nhưng lần vẽ đầu tiên ở 1,2–2,2 s — cả bản trước lẫn bản sau
(2185 / 2237 / 1238 và 2215 / 1261 / 2194 ms). Không có hiệu ứng xuất hiện nào
trong CSS sinh ra. Đo trực tiếp bằng Playwright (412×823, DPR 2), 4 lần mỗi
kiểu: bình thường FP 1160 / 188 / 188 / 208 ms; chặn font 140–172; chặn JS
132–136; chặn ảnh 156–180. Chỉ lần điều hướng ĐẦU TIÊN của một tiến trình
Chrome mới chậm (~1,2 s); Lighthouse mở Chrome mới mỗi lần đo nên lần nào cũng
"lạnh". Kết luận: khoảng trống đó thuộc về công cụ, không phải trang; phần
FCP/LCP giả lập vẫn so được trước/sau vì cùng cách đo.

**Làm: ảnh đáp ứng.** Ảnh thật từ Drive trước nay thu về một cỡ (cạnh dài
1600, WebP q80) và thẻ img chỉ có `src`. Điện thoại hiện ảnh mở đầu rộng ~364
CSS px (×2 = 728 px) nên bản 1600 là phí byte ở đúng phần tử LCP.

- `DriveChoModule.taiNhieuCo?(id, [1600, 1200, 800])`: tải Drive MỘT lần, thu
  từng cỡ từ bản gốc (không nén hai lần); cỡ nào ra cùng bề rộng (ảnh gốc
  nhỏ) chỉ giữ một. Bản thử không cài thì một cỡ như cũ.
- `AnhChoWeb.bienThe` (các bản nhỏ hơn); bộ sinh mã ghi `public/anh/<tên>-800.webp`
  …, bỏ bản không nhỏ hơn gốc hay trùng bề rộng; không đọc được kích thước gốc
  thì bỏ cả (không tệp thừa, không srcSet).
- Khuôn: ảnh mở đầu có `srcSet` + `sizes` tính đúng theo CSS của khối
  (`.khung` 76rem, đệm 1.5/2.5rem, hai cột cách 2.5rem → `(min-width: 1296px)
  34.25rem, (min-width: 768px) calc(50vw - 3.75rem), calc(100vw - 3rem)`); dải
  ảnh tính `sizes` từ chiều cao ô (16rem / 22rem) × tỉ lệ ảnh thật.
- Kịch bản mẫu sinh bản 800 cho ảnh thử, để đường srcSet được dựng thật.

**Đo bản sau** (mẫu nền sáng, `next start`, Playwright đọc `currentSrc`):

| Màn | Ảnh mở đầu hiện | Cần | Chọn |
|---|---|---|---|
| Điện thoại 412, ×2 | 364 px | 728 | **bản 800** |
| Điện thoại 412, ×3 | 364 px | 1092 | bản lớn (mẫu chỉ có 1200) |
| Máy tính bảng 800, ×2 | 340 px | 680 | bản 800 |
| Máy tính 1440, ×1 | 548 px | 548 | bản 800 |
| Máy tính 1440, ×2 | 548 px | 1096 | bản lớn |

Bề rộng hiện thật khớp `sizes` đã tính (412 − 48 = 364; 34.25rem = 548;
400 − 60 = 340). Ảnh mẫu là mảng màu (4–7 KB) nên byte không nói lên gì; đo
trên **4 ảnh chụp thật của halongxanh360** với đúng thông số nén: tổng bản
1600 = 1 029 KB, bản 1200 = 651 KB (**−37 %**), bản 800 = 329 KB (**−68 %**).
Tức trên điện thoại ×2, ảnh mở đầu tiết kiệm cỡ 140–200 KB mỗi lượt mở trang.

Cổng: tsc 0 · eslint 0 · vitest **485/485** (tsc bắt một lỗi kiểu trong test mà
vitest cho qua — đúng bài học vòng 68). Dựng mẫu: soát 0 lỗi, tsc + next build
đạt.

## 13/09/2026 — VÒNG 76 · font: chữ Việt lấy từ tệp vietnamese, không kéo thêm tệp latin-ext — 9 tệp → 6, hiệu năng điện thoại 88 → 93

**Đo bản TRƯỚC** (web mẫu nền sáng, `next start`, chặn mọi yêu cầu ra ngoài,
mỗi trang một ngữ cảnh mới):

- 4 trang, trang nào cũng **9 tệp font, 171 KB**: mỗi độ đậm của Be Vietnam
  Pro (400, 500) và Fraunces (400/600 chung một tệp biến thiên) tải đủ 3 vùng
  vietnamese + latin-ext + latin.
- Nguyên nhân, đối chiếu nguyên văn đặc tả CSS Fonts 3 mục 4.5: *"If the
  unicode ranges overlap for a set of @font-face rules with the same family
  and style descriptor values, the rules are ordered in the reverse order they
  were defined; the last rule defined is the first to be checked for a given
  character."* Google trả vietnamese → latin-ext → latin; vùng latin-ext
  `U+0100-02BA, U+1EF2-1EFF, U+20A0-20AB` chứa Ă Đ Ĩ Ũ Ơ Ư Ỳ Ỷ Ỹ Ỵ ₫ → các
  chữ ấy lấy từ latin-ext, ế ộ ạ… từ vietnamese → cả ba tệp.
**Sửa (commit cuối vòng):** `xepMatFont` trong `font-web.ts` — trong mỗi nhóm
họ/kiểu/độ đậm xếp latin-ext → vietnamese → latin (latin vẫn sau cùng, được xét
trước như Google định). Cùng font, cùng nét chữ; chỉ bớt tệp. Phép thử mới
khẳng định thứ tự trong CSS sinh ra.

**Đo bản SAU, cùng phương pháp** (dựng lại mẫu nền sáng; font lấy từ cache 1
ngày nên tệp y hệt — tên tệp mang mã băm khớp từng tệp):

| | Trước | Sau |
|---|---|---|
| Tệp font mỗi trang (4 trang như nhau) | 9 · 171 KB | **6 · 112 KB** |
| Lighthouse điện thoại, trung vị 3 lần — hiệu năng | 88 (87/88/89) | **93 (93/93/93)** |
| FCP | 1 670 ms | **1 070 ms** |
| LCP | 3 385 ms | **2 996 ms** |
| TBT | 137 ms | 87 ms |
| Ảnh chụp trang chủ 1280×3864, so từng điểm ảnh | — | **0 điểm khác / 4 945 920** |

- Ba tệp bớt đi đúng là ba tệp latin-ext (13,2 + 12,8 + 32,8 KB).
- Lighthouse chạy giả lập mạng điện thoại (mô hình Lantern), nên phần FCP/LCP
  là số của mô hình; số tệp, số byte và ảnh chụp là đo thật. Cả hai bản đo
  cùng cách, cùng máy, cách nhau vài phút.
- Tệp tải trước (`taiTruoc`: latin + vietnamese độ đậm 400) giờ trùng đúng bộ
  tệp trang cần ở độ đậm 400.
- Bản mẫu nền tối và bản Cloudflare trong thư mục tạm vẫn là bản cũ (chưa dựng
  lại) — không ảnh hưởng kho.

Cổng: tsc 0 · eslint 0 · vitest **484/484**.

## 13/09/2026 — VÒNG 75 · bỏ cảnh báo DEP0190; kịch bản bấm thử vào kho; dữ liệu mẫu ghi rõ là bịa; wrangler dev chưa tắt hẳn

Ghi giữa chừng như vòng 74, rồi cập nhật lại khi đã kiểm xong và đẩy.

**Commit cuối vòng** (8 tệp sửa + 1 tệp mới; mọi mục dưới đã kiểm trước khi đẩy):

1. **Node 24 cảnh báo DEP0190** (truyền mảng tham số kèm `shell: true`). Ba chỗ
   đổi sang MỘT chuỗi lệnh:
   - `moi-truong-may.ts` (`npm install` của bộ dựng);
   - `scripts/dung-web-thu.ts` (`npm run dung-cloudflare`);
   - `scripts/dung-web-tu-job-thu.ts` (`execFileSync` kèm shell → `execSync`).
2. **Kịch bản bấm thử vào kho**: `scripts/bam-thu-web.ts`, chạy
   `npm run dung-web:bam-thu -- <địa chỉ web mẫu> <co-ga|khong-ga>`. Chặt hơn
   bản nháp vòng 74:
   - mọi điều mong đợi đều được khẳng định, sai là thoát mã 1;
   - kiểm thẳng ô số điện thoại từ chối "abc" (lỗi pattern của vòng 74);
   - tuyến `/api/lien-he` bị thay bằng câu trả lời giả ở cả hai ca, nên web mẫu
     nào có webhook thật cũng không nhận khách giả.
3. **Dữ liệu mẫu ghi rõ là bịa.**
   - Chú thích trong `dung-web-thu.ts`.
   - Tên miền đổi sang đuôi `.example` (dành riêng cho ví dụ, không ai đăng ký
     được): `nhakhoabinhminh.vn` trong kịch bản, `binhminh.vn` trong 4 tệp test.
   - Giữ ngành nha khoa: cố ý chọn ngành khác bất động sản để chứng minh bộ dựng
     làm được cho mọi loại khách (đã giải thích trong `VIEC-CAN-LAM.md`).

**Kiểm tới đâu:**

- ✅ tsc 0 · eslint 0 · vitest 483/483.
- ✅ Dựng lại mẫu nền sáng, ÉP chạy `npm install` (xoá mốc cài đặt trước khi
  dựng):
  - mốc được ghi lại lúc 05:29:51, tức `npm install` đã chạy qua lệnh mới và
    thoát 0;
  - DEP0190: 0 lần; tsc + next build đạt.
- ✅ `npm run dung-web:bam-thu -- … khong-ga` trên mẫu đó: 7/7 mục đạt.
- ❌ Lần dựng `--cloudflare` đầu hỏng EPERM ở `.open-next`, bước dọn thư mục ra
  của OpenNext. Đã làm lại — xem dưới.
  - Nguyên nhân KHÔNG ở bản sửa (DEP0190 ở lần đó cũng 0): `wrangler dev` của
    vòng 74 CHƯA TẮT.
  - Giết chủ cổng 8787 chỉ giết `workerd`. Tiến trình node của wrangler (khởi
    động 05:18) vẫn sống, tự đẻ lại `workerd` và giữ khoá thư mục.
  - **Vòng 74 tôi báo với chị là đã tắt — báo sai.**
  - Đã giết cả cây (`taskkill /T` tiến trình node cha), xoá được `.open-next`
    ngay lần đầu, ghi cách dừng đúng vào bộ nhớ làm việc.
- ✅ Dựng lại `--cloudflare` có mã GA thử: soát 0 lỗi, tsc + next build đạt,
  `opennextjs-cloudflare build` đạt; DEP0190: 0 lần.
- ✅ `npm run dung-web:bam-thu -- http://127.0.0.1:8787 co-ga` trên
  `wrangler dev`: 8/8 mục đạt.
- ✅ Tắt `wrangler dev` đúng cách: giết cây tiến trình node cha của wrangler,
  rồi `workerd`/`esbuild` còn sót. Liệt kê lại: không còn tiến trình nào.
- ✅ `next build` của app Antigravity đạt (vòng này có sửa mã máy chủ
  `moi-truong-may.ts`).

**Nếu commit cuối vòng này hoá ra sai:** `git revert` đúng commit đó. Mã quay về
như `9c2c401`, bản đã kiểm đủ của vòng 74.

**Vòng sau (76) — đã thấy trong mã, CHƯA đo:**

- Font tự lưu giữ nguyên thứ tự `@font-face` của Google: vietnamese, latin-ext,
  latin (`ghepFontChoWeb` chỉ lọc, không xếp lại).
- Theo đặc tả CSS Fonts (sẽ đối chiếu nguyên văn trước khi sửa), khi
  `unicode-range` chồng nhau thì quy tắc khai SAU được xét TRƯỚC. Nên chữ Việt
  có trong cả hai tệp (đ, ă, ơ, ư, ₫, ỳ…) lấy từ tệp latin-ext, không phải tệp
  vietnamese.
- Log `wrangler dev` vòng 74 cho thấy trang có tải các tệp latin-ext.
- Hướng sửa: khai vietnamese sau cùng, có thể bớt một tệp font mỗi độ đậm.
  PHẢI đo số tệp và thời gian trước/sau; chưa được nói là nhanh hơn.

## 13/09/2026 — VÒNG 74 · sitemap bỏ ngày giả; đếm khách liên hệ trong GA; sửa hướng dẫn đặt biến Cloudflare sai chỗ; ô số điện thoại không được kiểm trên Chromium

Ghi giữa chừng theo lời chị dặn ("note lại, nhỡ làm sai"), rồi cập nhật lại khi
đã kiểm xong và đẩy.

**Đã đẩy lên GitHub:**

- `7c3629e` — sitemap web khách bỏ `lastModified: new Date()`. Trang tĩnh
  không có ngày sửa thật; ghi "hôm nay" ở mỗi lượt đọc là tín hiệu sai. Cùng
  quyết định với sitemap halongxanh360.
- ⚠️ **Lỗi quy trình ở chính commit đó: đẩy lên khi 1 test ĐỎ.** Chuỗi lệnh
  `vitest … | grep … && git commit && git push`: mã thoát của cả ống là của
  `grep` (nó tìm thấy dòng "×" nên trả 0), nên lệnh đẩy vẫn chạy. Test đỏ vì
  chú thích sinh ra có đúng chữ "lastModified" mà phép thử cấm.
- `4796e1b` — sửa lỗi trên. Đổi chữ chú thích, và bỏ tên halongxanh360 khỏi mã
  giao cho khách. Chạy lại đủ cổng, mỗi cổng xét mã thoát riêng: tsc 0 ·
  eslint 0 · vitest 482/482.
- Bản đang chạy không bị ảnh hưởng: Vercel chỉ dựng app, không chạy test.
- Đã ghi vào bộ nhớ làm việc: không bao giờ nối `| grep … && git push`.

**Commit cuối vòng** (mã + tài liệu; mọi mục dưới đã kiểm trước khi đẩy):

1. **Web khách đếm khách liên hệ trong Google Analytics**, chỉ khi đặt
   `NEXT_PUBLIC_GA_ID`. Trước đây GA chỉ đếm lượt xem; bấm gọi (`tel:`) không
   có sự kiện nào.
   - Sinh thêm `src/lib/su-kien.ts` và `src/instrumentation-client.ts`.
   - Ba sự kiện:
     - `goi_dien`: bấm link gọi ở bất cứ đâu, kèm `vi_tri` (đầu trang, chân
       trang, thanh nổi, nội dung).
     - `nhan_zalo`: bấm link Zalo, cũng kèm `vi_tri`.
     - `generate_lead`: chỉ khi máy chủ báo đã nhận biểu mẫu.
   - Khởi động GA chuyển từ thẻ `<Script id="ga">` sang instrumentation-client.
     Tệp này chạy trước khi React nhận trang, nên lệnh `config` luôn đi trước
     mọi sự kiện.
   - Không gửi tên hay số của khách.
   - Soát luật 7 coi hai tệp mới là bắt buộc.
2. **Sửa hướng dẫn SAI về biến môi trường trên Cloudflare.**
   - Chỗ đúng: `NEXT_PUBLIC_DIA_CHI` và `NEXT_PUBLIC_GA_ID` đặt ở *Settings →
     Build → Build variables and secrets*. Hướng dẫn cũ ghi *Variables and
     Secrets* — đó là biến lúc chạy.
   - Ba nguồn đã đọc:
     - Tài liệu Next (`environment-variables.md`): biến `NEXT_PUBLIC_` bị đóng
       cứng lúc `next build`.
     - Cloudflare Workers Builds: "Build variables will not be accessible at
       runtime".
     - OpenNext: biến phải đặt ở "Build variables and secrets".
   - Đã sửa ở `CLOUDFLARE.md` của kho đẩy lên, `HUONG-DAN.md` (đưa lên bằng
     lệnh: ghi `.env.production` trước khi build), `.env.example` và
     `docs/dua-web-khach-len-mang.md`.
   - Làm theo bản cũ thì website trên Cloudflare vẫn trỏ địa chỉ trong
     `thong-tin.ts` và không nhúng GA. B1 chưa làm, nên chưa web khách nào bị.
3. README sinh ra có cách đánh dấu sự kiện chính: Admin → Data display →
   Events → bấm ngôi sao. Theo bài hỗ trợ "Mark events as key events" của
   Google.

4. **Lỗi cũ tìm ra nhờ bấm thử: ô số điện thoại của biểu mẫu KHÔNG được kiểm
   trên trình duyệt nhân Chromium (Chrome, Edge, Cốc Cốc).**
   - Trình duyệt mới dịch thuộc tính `pattern` với cờ `v`. Mẫu cũ
     `[0-9+ ().-]{8,20}` có `(` `)` `-` viết trần trong `[]`, nên là mẫu hỏng.
   - Hậu quả: trình duyệt âm thầm bỏ kiểm tra, và ghi lỗi ra console khi khách
     gõ. Chromium của Playwright báo đúng: "…is not a valid regular
     expression… /v".
   - Lighthouse không bắt được, vì lỗi chỉ hiện khi gõ.
   - Sửa thành `[0-9+ \(\)\.\-]{8,20}`. Phép thử mới dịch mẫu bằng cờ `v` như
     trình duyệt, rồi so từng số mẫu với phép kiểm ở máy chủ.
   - halongxanh360 và app Antigravity không có thuộc tính `pattern` nào.

**Kiểm tới đâu:**

- ✅ Ba cổng trên phần chưa commit, TRƯỚC bản sửa pattern: tsc 0 · eslint 0 ·
  vitest 483/483.
- ✅ Dựng web mẫu CÓ mã GA thử `G-THU0000000`:
  - soát 0 lỗi;
  - tsc + next build của mã sinh ra đạt;
  - JS có mã đếm, HTML có thẻ gtag.js.
- ✅ Bấm thử thật bằng Playwright, MỌI yêu cầu ra ngoài máy bị chặn. Chỉ có
  một yêu cầu ra ngoài (`googletagmanager.com/gtag/js`) và nó đã bị chặn —
  Google không nhận gì.
  - Lúc tải: hàng đợi có `js` rồi `config`, dạng `arguments`.
  - 5 lượt bấm thật → đúng 5 sự kiện:
    - `goi_dien` ở thanh-noi, chan-trang, dau-trang, noi-dung;
    - `nhan_zalo` ở thanh-noi.
  - Gửi biểu mẫu thành công → `generate_lead`. Máy chủ trả 500 → không đếm.
  - Lần chạy đầu hỏng vì chính kịch bản kiểm, không phải sản phẩm: Next có
    sẵn một thẻ `role="alert"` (route announcer), bộ chọn trúng hai thẻ. Đã
    sửa bộ chọn.
- ✅ Dựng web mẫu nền sáng KHÔNG mã GA (trước bản sửa pattern): soát 0 lỗi,
  tsc + next build đạt.
- ✅ Đã xuất lại PDF `docs/dua-web-khach-len-mang.pdf`.
- ✅ Bản sửa pattern: 31/31 phép thử của bộ sinh mã.
- ✅ Ba cổng chạy lại trên toàn kho SAU bản sửa pattern: tsc 0 · eslint 0 ·
  vitest 483/483.
- ✅ Dựng lại web mẫu nền sáng KHÔNG mã GA (có bản sửa pattern): soát 0 lỗi,
  tsc + next build đạt.
  - Thư mục `.next` không chứa mã GA thử.
  - HTML trang chủ có 0 thẻ `googletagmanager`.
  - HTML ra `pattern="[0-9+ \(\)\.\-]{8,20}"`.
- ✅ Bấm thử bản không GA (cùng kịch bản, mọi yêu cầu ra ngoài bị chặn):
  - không có hàng đợi `dataLayer`; 5 lượt bấm và 2 lần gửi biểu mẫu không
    đếm gì;
  - 0 yêu cầu ra ngoài máy — không tải gì của Google;
  - console chỉ còn lỗi 500 do kịch bản cố ý gây; hết lỗi pattern khi gõ số.
- ✅ Dựng bản `--cloudflare` có mã GA thử: soát 0 lỗi, tsc + next build đạt,
  `opennextjs-cloudflare build` đạt.
- ✅ Chạy bản đó bằng `wrangler dev --local` (môi trường chạy của Cloudflare,
  trên máy) và bấm thử cùng kịch bản. Kết quả y hệt bản `next start`:
  - `js` rồi `config`; 5 lượt bấm ra đúng 5 sự kiện, đúng vị trí;
  - biểu mẫu đạt → `generate_lead`, hỏng → không đếm;
  - chỉ một yêu cầu ra ngoài (gtag.js, đã chặn); không còn lỗi pattern.
- ✅ `next build` của app Antigravity đạt.

**Nếu commit cuối vòng này hoá ra sai:** `git revert` đúng commit đó. Mã quay
về như `4796e1b`, bản đã kiểm xanh.

**Tồn, làm vòng sau:**

- `scripts/dung-web-thu.ts` và test vẫn dùng "Nha khoa Bình Minh", với tên miền
  `nhakhoabinhminh.vn` có thể là của người thật. Đổi sang ví dụ bất động sản,
  ghi rõ tên giả, tên miền đuôi `.example`.
- Node 24 in cảnh báo DEP0190 khi dựng: truyền mảng tham số kèm `shell: true`.
  - Hai chỗ gọi: `npm install` trong `moi-truong-may.ts`, và
    `npm run dung-cloudflare` trong `scripts/dung-web-thu.ts`.
  - Hiện chỉ là cảnh báo. Tham số đều là hằng, nên không có lỗ hổng chèn lệnh.
  - Nên ghép thành một chuỗi lệnh, trước khi một bản Node sau gỡ hẳn cách gọi
    này.
- Kịch bản bấm thử của vòng này (Playwright, chặn mọi yêu cầu ra ngoài, đọc
  hàng đợi `dataLayer`) mới nằm ở thư mục nháp của phiên. Đưa vào `scripts/`
  để lần sau chạy lại được trên web mẫu.

## 13/09/2026 — VÒNG 71–73 · web khách nền sáng đọc được; cache tệp tĩnh trên Cloudflare; một thẻ tải trước; dọn tệp không làm gãy lượt dựng

- **Màu đọc được** (`domain/dung-web/mau-an-toan.ts`). Bước Hệ thiết kế chỉ
  kiểm chữ/nền ≥ 4,5 và nhấn/nền ≥ 3. Lọt: chữ phụ (mọi đoạn mô tả) không ai
  kiểm; chữ trên nút chính (màu nền đặt trên màu nhấn) chỉ được đảm bảo 3:1 —
  thiếu cho chữ cỡ thường; màu nhấn làm chữ (số điện thoại ở chân trang); màu
  cảnh báo gán cứng `#d8845c` (~2,9:1 trên nền trắng). Và hợp đồng đọc từ job
  không qua bước kiểm tương phản. Giờ bộ sinh mã giữ nguyên màu đã đạt, chỉnh
  vừa đủ màu chưa đạt (trộn dần 5% về phía màu chữ hoặc đen/trắng), thêm biến
  `--chu-tren-nhan` và `--nhan-chu`; bước Hệ thiết kế cũng bắt chữ phụ yếu để
  model chọn lại. Website mẫu nền tối giữ nguyên từng mã màu (test khẳng định).
- **Kiểm trên nền sáng**: `scripts/dung-web-thu.ts --sang` (màu cố ý yếu: chữ
  phụ ~2,9:1, nhấn xanh tươi ~2,5:1) → CSS ra chữ phụ `#646d68`, liên kết
  `#267456`, cảnh báo `#a05635`, chữ trên nút `#1c2420`. Lighthouse 4 trang:
  accessibility / best practices / SEO **100**. Trang 404: Lighthouse dòng lệnh
  không đo được trang trả mã 404, đo bằng chế độ snapshot: 100. Ảnh chụp ở
  412 px: chữ đọc rõ, dấu tiếng Việt đúng font.
- **Cloudflare phục vụ tệp tĩnh `max-age=0, must-revalidate`** — đo bằng
  `wrangler dev`: JS/CSS có mã băm, font, ảnh đều bị hỏi lại mỗi lần xem.
  OpenNext khuyên `public/_headers`. Thêm `trien-khai/cloudflare/_headers`
  (`/_next/static/*` và `/fonts/*` vĩnh viễn, `/anh/*` một ngày + SWR); kho đẩy
  lên GitHub tự có `public/_headers`; hướng dẫn thêm lệnh chép. Đo lại: ba loại
  tệp nhận đúng Cache-Control, `/_headers` không bị phục vụ ra ngoài (404). Bản
  tải về chạy VPS không mang tệp này (cache ở đó do `headers()` của next.config).
- **Mỗi font ra HAI thẻ tải trước**: HTML có 8 thẻ cho 4 tệp — React tự chèn
  thêm một bản cho `<link rel="preload">` viết thẳng trong `<head>`. Theo tài
  liệu Next: `ReactDOM.preload` trong component client `TaiTruocFont`. Đo lại
  trên cả bản nền tối và nền sáng: đúng 4 thẻ. Luật soát 12 đọc cả component.
- **Lỗi thật trong bộ dựng ở máy**: bước dọn tệp thừa (vòng 51) đụng
  `.wrangler/…/metadata.sqlite` còn bị khoá sau khi tắt `wrangler dev` →
  EBUSY → cả lượt dựng hỏng. Giữ `.wrangler` và `.dev.vars`; tệp thừa không xoá
  được thì bỏ qua và cảnh báo, không ném lỗi.
- Bài học môi trường: lệnh dừng tiến trình lọc `CommandLine -like '*wrangler*'`
  từng TỰ GIẾT chính shell đang chạy nó (dòng lệnh của shell chứa chữ
  "wrangler") — lọc theo tên tiến trình (`node.exe`, `workerd.exe`) trước.

482/482 · tsc · lint · dựng mẫu nền tối và nền sáng đều đạt.

## 13/09/2026 — VÒNG 70 · web khách: font tự lưu, ảnh có kích thước — hiệu năng điện thoại 84/66 → 90/90

Lighthouse điện thoại trên website mẫu: accessibility, best practices, SEO đều
100 nhưng hiệu năng thấp. Hai nguyên nhân: CSS font của Google chặn hiển thị
(~850 ms — thêm DNS + TLS sang hai máy chủ Google trước khi vẽ được chữ nào)
và ảnh không có `width`/`height`.

- `next/font/google` giải được nhưng tải font LÚC BUILD (máy dựng không có mạng
  là gãy — lý do bản đầu tránh). Cách làm: Antigravity tải font LÚC SINH MÃ
  (`lib/dung-web/font-web.ts`): xin CSS bằng UA Chrome, chỉ giữ vùng ký tự
  vietnamese/latin-ext/latin, chỉ nhận tệp từ `fonts.gstatic.com` bắt đầu bằng
  `wOF2`, trần 3 MB, nhớ một ngày. Ghép (`domain/dung-web/font-web.ts`): tên
  tệp theo mã băm nội dung, font biến thiên hai độ đậm dùng chung một tệp,
  `@font-face` vào `globals.css`, preload ≤ 4 tệp (độ đậm 400 của font tiêu đề
  và thân, vùng latin + vietnamese). Hỏng bất kỳ bước nào → thẻ link như cũ.
  `next.config`: `/fonts/*` cache vĩnh viễn (tên có mã băm), `/anh/*` một ngày
  + stale-while-revalidate (ảnh có thể được thay mà giữ tên).
- Ảnh: `domain/dung-web/kich-thuoc-anh.ts` đọc kích thước từ đầu tệp (WebP
  VP8/VP8L/VP8X, PNG, JPEG), không cần thư viện. Ảnh mở đầu có width/height +
  `fetchPriority="high"` (thường là phần tử LCP); dải ảnh chỉ ghi kích thước khi
  đọc được thật (dải dùng `w-auto`, đoán sai là ô đổi cỡ); thẻ chia sẻ có
  `og:image:width/height`. Luật soát 12: tệp font nhắc trong CSS/preload phải
  có trong cây.
- **Đo** (trung vị 3 lần, cùng bản dựng, chỉ khác cách nạp font): trang chủ
  84 → **90**, FCP 3,15 → 1,67 s, LCP 3,59 → 3,29 s; trang "Về chúng tôi" 66 →
  **90**, FCP 3,97 → 1,67 s, LCP 6,10 → 3,37 s. Một lần đo đơn lẻ từng cho 75 —
  Lighthouse dao động, chỉ tin trung vị.
- Kiểm bằng mắt ở khổ 412 px: chữ tiếng Việt có dấu hiện đúng Fraunces / Be
  Vietnam Pro, `document.fonts.check` đúng với "Địa chỉ ạăđươ", không còn yêu
  cầu nào tới Google Fonts.
- Cân nhắc rồi KHÔNG làm: che bản đồ Google sau một nút (bớt ~470 KB JS lúc
  tải). Bản đồ hiện sẵn là tín hiệu "có thật ở đây"; `loading="lazy"` đã hoãn
  tải khi khối nằm dưới màn hình đầu — trong mẫu nó ở gần đầu trang nên tải ngay.
- **Lỗi quy trình của tôi**: vòng 68 đẩy mã khi mới chạy vitest + lint (và vòng
  69 thêm `next build`), chưa chạy `tsc` — một lỗi kiểu trong tệp phép thử lọt
  lên kho; `next build` và vitest đều xanh vì chúng không kiểm kiểu thư mục
  `tests/`. Sửa ở `7043fb3`. Cổng trước khi đẩy từ giờ đủ bốn: tsc · lint ·
  vitest · build (khi đụng tuyến/trang).

475/475 · tsc · lint · dựng mẫu đạt (cả hai đường: font tự lưu và thẻ link).

## 13/09/2026 — VÒNG 69 · rà phân quyền cả 15 tuyến `projects/[id]`

Sau khi thấy tuyến xem thử trả link trước khi kiểm dự án thuộc workspace, rà
lại mọi tuyến dưới `src/app/api/v1/projects/`. Kết luận đã kiểm bằng đọc mã:
chỉ `dung-web/xem-truoc` hở (đã vá ở vòng 68). Các tuyến khác kiểm ở tầng
dịch vụ: `xoa` → `getById(actor.workspaceId)`; `integrations` →
`assertProjectInWorkspace`; `lead-sheet` GET/thu → `row.workspaceId ===
identity.workspaceId`, POST → `getProjectService().get`; `lich-dang` GET/
`ma-moi` → so `row.workspaceId`, PUT → `getProjectService().get`; `chay-ngay` →
`goNhip` so `lua.identity.workspaceId`. Tuyến `dung-web` GET đọc hợp đồng theo
`identity.workspaceId` trước (dự án workspace khác → "chưa có bản dựng"), số
đã lưu chỉ đọc sau `getProjectService().get`.

Chốt lại bằng máy: 463/463 · e2e 14/14 · `next build` xanh.

## 13/09/2026 — VÒNG 67–68 · rà mã (code review) phần đẩy GitHub: 15 điểm, sửa 13

Chạy rà mã tự động trên `lib/dung-web`, `github-day.ts`, các tuyến `dung-web`
và `github`. Những chỗ đáng sửa nhất:

- **Lỗ hổng phân quyền thật**: tuyến xem thử trả link (và DELETE tắt phiên)
  TRƯỚC khi kiểm dự án thuộc workspace của người gọi → đoán id dự án của
  workspace khác là xem/tắt được bản xem thử của họ. Đưa `getProjectService()
  .get()` lên đầu cả POST lẫn DELETE.
- Tải .zip không kiểm dạng số điện thoại (còn LƯU số bậy làm số của dự án) —
  giờ cùng luật với hai tuyến kia; thiếu số thì 400.
- Tải .zip không bỏ chọn được ảnh mở đầu (rỗng rơi về bản đã lưu) — phân biệt
  "không gửi tham số" với "gửi rỗng".
- **Cuộc đua `auto_init`**: GitHub tạo README bất đồng bộ; đẩy ngay sau khi
  tạo kho có thể ra 422 "Reference already exists". Thêm `choNhanhSanSang`
  (hỏi lại giãn dần tới ~7 giây).
- 403 "secondary rate limit" (>80 lượt tạo nội dung/phút; một lượt đẩy ~40)
  từng bị nói là "token thiếu quyền" → người dùng đi tạo token mới vô ích.
- Một blob hỏng thì các worker còn lại vẫn đẩy nốt hàng chục blob → cờ `hong`
  dừng ngay (test: ≤ 8 thay vì 40).
- Không có trần thời gian cho từng lượt gọi → `AbortSignal.timeout(30s)`.
- Kho liên kết trả 404 khi token là của THÀNH VIÊN KHÁC trong workspace (kho
  riêng tư của A, token của B) → trước bảo "xoá liên kết rồi đẩy lại" (tạo kho
  thứ hai trong khi Cloudflare vẫn nối kho thứ nhất); giờ so chủ kho với tài
  khoản của token và nói đúng.
- `vault()` tự chế → dùng `getVault` của OAuth (thiếu khoá là lỗi cấu hình 500,
  không phải lỗi nhập 400). Upsert `project_integrations` chép đi chép lại →
  `lib/integrations/cau-hinh-du-an.server.ts` (đọc/ghi/xoá một chỗ) cho hai
  kho mới. Tải ảnh Drive song song (8–16 s → ~2 s). Lọc luật soát theo MÃ
  (`ma: "so-giu-cho"`) thay vì câu chữ. Bỏ `demAnhDrive` không ai gọi. Hợp
  đồng đọc một lần cho cả trạng thái lẫn dựng.

Không sửa: gộp upsert của ba module cũ (drive, lịch, bảng khách) — ngoài phạm
vi, để lần sau. 463/463 · e2e đẩy GitHub đạt · tsc · lint.

## 13/09/2026 — VÒNG 66 · hiệu năng trang chủ halongxanh360 trên điện thoại

Lighthouse CLI (điện thoại, bóp mạng) trên trang thật: performance 74, **LCP
5,7 s**. Hai nguyên nhân, hai cách xử lý khác nhau:

- **Ảnh lưới sản phẩm tải to gấp bốn** (`sizes` khai 100vw cho lưới 2 cột) —
  lỗi kỹ thuật, tự sửa: tổng tải 1.323 → 1.010 KiB (kho website `2c0752a`).
- **LCP là chữ mở đầu** cố ý giấu tới khi JS + màn mở đầu xong — đó là thiết
  kế chị đã chốt, không tự sửa. Ghi **mục 22** trong VIEC-CAN-LAM với hai lựa
  chọn (bỏ hiệu ứng chỉ trên điện thoại / giữ), kèm C3 trong bảng đầu.

## 13/09/2026 — VÒNG 65 · soát nhắc khi chưa có tên miền

Luật soát 11 (nhẹ): `thong-tin.ts` còn `https://example.com` → "chưa có tên
miền — sitemap và thẻ chia sẻ đang trỏ example.com". Thẻ đã cảnh báo, nhưng
người tải .zip đưa cho kỹ thuật viên thì chỉ có bản soát trong tay. 459/459;
fixture vẫn soát sạch, build đạt.

## 13/09/2026 — VÒNG 63–64 · rà `maxDuration` trên Vercel; xin chị xem bảng Deployments

- Lo: `maxDuration = 300`/`120` ở hai tuyến mới có thể làm build Vercel gãy
  trên gói Hobby chưa bật Fluid Compute ("must have a maxDuration between 1
  and 60 for plan hobby"). Tra lại: các tuyến `maxDuration = 300` (module jobs,
  sitemap) có từ commit đầu 24/08 và deploy được xác nhận 11/09 → dự án này
  chịu 300. Vẫn hạ `xem-truoc` về 60 (trên Vercel nó từ chối ngay, không cần
  hơn); `github` giữ 120 kèm ghi chú. Nguồn: vercel.com/docs/functions/
  configuring-functions/duration.
- Nhưng tôi **không xem được** bảng Deployments của chị; hôm nay đẩy >20 đợt.
  Thêm **A5** vào bảng việc: mở Vercel xem bản mới nhất *Ready* chưa.
- e2e 14/14, `viec-con-sot.md` và bàn giao cập nhật tới vòng 63.

## 13/09/2026 — VÒNG 62 · Cài đặt có thẻ GitHub

Token GitHub dán được trong thẻ web của từng dự án, nhưng muốn biết "đang nối
tài khoản nào, lưu lúc nào", gỡ hay thay thì phải mở một dự án ra tìm. Thêm
thẻ "GitHub — đẩy web khách lên mạng" ở Cài đặt (đọc trạng thái ở máy chủ,
không hiện token). e2e trang Cài đặt vẫn đạt.

## 13/09/2026 — VÒNG 61 · lượt chạy sống qua tải lại trang; `next build` xanh

- Luồng dựng web chạy 2–4 phút; rời tab trên điện thoại rồi quay lại là trang
  trắng, mọi bước "chờ", nút "Chạy tiếp" mất — dù job vẫn chạy ở máy chủ.
  Giờ `steps` (có id job, ghi ngay lúc tạo job) lưu vào `sessionStorage` theo
  dự án + luồng; mở lại thì khôi phục, hỏi lại máy chủ những bước "đang chạy",
  và "Chạy tiếp" áp dụng cả cho bước CHƯA CHẠY (lượt bị ngắt), câu nhắc phân
  biệt hỏng / bị ngắt. e2e: hỏng bước 2 → tải lại trang → nút vẫn đó, không
  gọi lại máy chủ, chạy tiếp nối đúng job bước 1.
- `npx next build` của chính Antigravity: xanh, không cảnh báo, bốn tuyến mới
  (`/api/v1/github/token`, `dung-web/github`…) có mặt — Vercel tự deploy từ
  push nên phải chắc trước.

## 13/09/2026 — VÒNG 60 · chủ dự án chọn được ảnh mở đầu

Ảnh mở đầu là thứ khách nhìn đầu tiên, mà máy lấy "tấm đầu Drive trả về" —
tức là chọn bừa. Trạng thái giờ trả tên + id ảnh trong Drive (không tải);
thẻ có ô **"Ảnh mở đầu"**; lựa chọn đi kèm mọi yêu cầu (zip, xem thử, đẩy
GitHub) và được nhớ cùng số điện thoại (`dung_web`). Thứ tự ảnh tách ra hàm
thuần `uuTienAnh` (chọn → gốc → thư mục con; id không còn thì như không chọn)
có test. Hướng dẫn cập nhật. 458/458.

## 13/09/2026 — VÒNG 58–59 · dọn gốc kho; chữ lệch kiến trúc không còn rơi sai khối

- Gốc kho: `THU-NGHIEM-DANG-BAI.md` (24/08, việc đã làm xong từ 09/09) và
  `docs/implementation-status.md` (ảnh chụp tháng 7) chuyển vào `docs/luu-tru/`
  có ghi chú; README mở đầu bằng "Chị đọc gì trước?".
- **Lỗi im lặng có thật**: chữ của #27 khoá theo `đường#thứ tự khối`. Chạy lại
  bước Kiến trúc (đổi trang/khối) mà chưa chạy lại Viết chữ thì cùng khoá trỏ
  vào KHỐI KHÁC — hỏi đáp rơi vào bảng giá và được vẽ thành dòng giá, không ai
  báo. Giờ #27 ghi dấu kiến trúc (`_kienTruc` = trang + thứ tự mã khối) vào
  JSON chữ; bên đọc thấy dấu lệch thì bỏ chữ và nói rõ "bản chữ viết cho kiến
  trúc CŨ — chạy lại bước Viết chữ". Chữ cũ không có dấu vẫn nhận (tương
  thích). 455/455.

## 13/09/2026 — VÒNG 57 · đẩy lên GitHub kiểm trọn đường với CSDL thật

Phần orchestration `dayWebLenGitHub` (đọc token → đọc hợp đồng từ job → dựng
cây → chuẩn bị Cloudflare → tạo/dùng lại kho → đẩy → ghi kho vào dự án) trước
chỉ có test cho từng mảnh. Giờ một phép thử tích hợp chạy cả chuỗi trên SQLite
thật (có migration) với GitHub giả ở tầng `fetch`: thiếu token → từ chối; thiếu
kiến trúc → từ chối; lần đầu tạo kho riêng tư `web-minh-anh-land` mô tả có
"Antigravity", cây đẩy lên có `wrangler.jsonc`/`open-next.config.ts` ở gốc và
`thong-tin.ts` mang đúng số, Zalo đã chuẩn hoá, tên miền; lần hai không tạo
kho, PATCH nhánh; kho lạ trùng tên → từ chối, không một blob nào được đẩy.
Bài học nhỏ: `getProjectService()` là singleton giữ kết nối CSDL đầu tiên —
mỗi `it` mở CSDL riêng là nó trỏ vào kết nối đã đóng; gộp thành một `it`
theo đúng thứ tự người dùng gặp. 454/454.

## 13/09/2026 — VÒNG 56 · thẻ web nhớ số điện thoại/Zalo của từng dự án

Thẻ đòi số điện thoại mỗi lần (đúng — máy không được bịa số) nhưng bắt GÕ LẠI
mỗi lần mở trang (sai — tuần sau đẩy bản mới lại phải nhớ số của khách đó).
Giờ lần dùng đầu (tải .zip / đẩy GitHub / xem thử) lưu số vào
`project_integrations` loại `dung_web` (TS-only enum, không migration); lần
sau thẻ điền sẵn (không ghi đè thứ đang gõ), và tuyến trạng thái soát bằng số
thật thay vì số giữ chỗ. Kèm `tests/integration/dung-web-luu-tru.test.ts`:
CSDL SQLite thật có migration — nhớ số (ghi đè, không nhân đôi), token GitHub
(kiểm với GitHub giả, lưu mã hoá — chuỗi gốc không nằm trong bảng, xoá được;
401 thì không lưu), kho web của dự án. 453/453.

## 13/09/2026 — VÒNG 54–55 · bộ khối bất động sản không còn bị bỏ quên khi chạy cả luồng

- **Lỗi im lặng có thật**: ô "Bộ khối" (chung / bất động sản) chỉ có ở bước
  #25 chạy lẻ; chạy cả luồng từ Bắt đầu thì luôn rơi về "chung" → website đầu
  tiên chị dựng cho một sàn môi giới sẽ **không bao giờ được mời khối bảng
  hàng, quỹ căn, giá thực trả**. Trang vẫn ra, chỉ thiếu đúng phần quan trọng.
  `domain/dung-web/bo-khoi.ts` suy bộ khối từ ngành nghề của dự án + câu mô tả
  ("bất động sản", "căn hộ", "đất nền", "biệt thự"…; "môi giới" một mình không
  đủ). Trang Quy trình in một dòng "Bộ khối cho bước Kiến trúc: …" để người
  dùng thấy máy đã suy gì. e2e khẳng định yêu cầu gửi tới #25 mang
  `nganh: "bat-dong-san"`.
- Ví dụ trong ô mô tả của Quy trình đổi thành sàn môi giới (khớp hướng dẫn).
- Playwright: `timeout` 60 → 120 giây; lần mở đầu /pipelines trên ổ đĩa chậm
  biên dịch quá 60 giây, hai lần hỏng giả rồi tự đạt.

## 13/09/2026 — VÒNG 53 · mọi khuôn khối đều đã qua `next build` thật

Fixture `dung-web:thu` thêm trang `/quy-can` với hai khối bất động sản chưa
từng được dựng thật (`bang-hang`, `quy-can-xem-truoc`). Đếm lại: **27/27 khuôn
trong `MAU_KHOI` đều có mặt trong fixture** và build đạt — "đã chạy thật" giờ
đúng nghĩa đen cho từng khối, không chỉ cho danh mục.

## 13/09/2026 — VÒNG 52 · chị hỏi "Nha khoa Bình Minh là cái gì?" — dọn tài liệu cho chuẩn

Câu hỏi đúng chỗ: tài liệu hướng dẫn lấy ví dụ một phòng khám nha khoa bịa ra
(dữ liệu thử của trình dựng) mà không nói đó là bịa, trong khi chị làm bất động
sản. Sửa cho chuẩn:

- `docs/huong-dan-dung-web-cho-khach.md`: ví dụ đổi thành **sàn môi giới Minh
  Anh Land ở Hạ Long** (bịa, có ghi rõ); giải thích "Nha khoa Bình Minh" là bộ
  dữ liệu thử cho ngành ngoài bất động sản; nhãn ô khớp đúng giao diện ("Sự
  thật của bạn — điện thoại, giá, giờ mở, giấy tờ"; "Tên doanh nghiệp / thương
  hiệu"); ghi rõ nút "Xem thử trên máy" không có trên bản Vercel.
- `VIEC-CAN-LAM.md`: đầu tệp là **một bảng việc của chị** (A1 deploy, A2
  crontab, A3 thu hồi khoá OpenAI, A4 khoá trùng, B1 token GitHub + Cloudflare,
  C1/C2 hai câu chọn, D1/D2 dữ liệu chỉ chị có); 20 đoạn "Vòng N" chuyển xuống
  cuối thành lịch sử; mục 19 viết lại gọn, bỏ câu hỏi "VPS hay máy tôi" đã hết
  hiệu lực.
- `docs/dua-web-khach-len-mang.md`: các cách 1–4 chỉ về Cách 0; "Cloudflare
  Pages" → gọi đúng là Cloudflare (Workers Builds), thêm nguồn.
- Giao diện: "AI xử lý (BYOK)" → **"AI xử lý (khoá của bạn)"**, huy hiệu "AI
  trực tiếp (BYOK)" → "AI chạy bằng khoá của bạn" (Quy trình, sitemap, catalog,
  form module). BYOK là tiếng nghề, người dùng không cần biết.
- `BAO-CAO-TRANG-THAI.md` sinh lại (`npm run bao-cao`): 25 module, 446 test,
  website 19/19 phép kiểm; `/tin-tuc` và `/duyet-bai` dưới 500 từ (trang danh
  sách/quản trị, không phải bài).

## 13/09/2026 — VÒNG 51 · khối "Địa chỉ, giờ mở cửa và bản đồ"; thư mục dựng là ảnh chụp của cây

- Danh mục khối đến giờ chép từ halongxanh360 — trang bất động sản, nên
  **không có khối địa chỉ + giờ mở cửa**, thứ phòng khám, quán, cửa hàng thiếu
  là không xong. Thêm `dia-chi-gio-mo` (vai trò `vi-tri`, ngành chung): địa
  chỉ, giờ từng ngày, nút *Chỉ đường*, bản đồ Google nhúng theo địa chỉ (không
  cần khoá API, `loading="lazy"`); **không có địa chỉ thì không có bản đồ** —
  bản đồ chỉ vào một thành phố chung chung còn tệ hơn không có. Danh mục cho
  phép `tep: ""` = khối viết riêng cho trình dựng (test kiểm tệp gốc bỏ qua).
  Dựng thật trong fixture, xem trên trình duyệt: bản đồ + nút đúng chỗ.
- **Lỗi thật khi dựng fixture**: lần dựng `--cloudflare` để lại
  `open-next.config.ts` ở gốc; lần dựng thường sau đó cài lại phụ thuộc (không
  còn gói Cloudflare) và `tsc` gãy vì tệp mồ côi. Tổng quát: khối bỏ khỏi kiến
  trúc thì component cũ vẫn nằm lại. `chuanBi` giờ xoá mọi tệp không có trong
  cây (giữ node_modules, .next, dấu cài đặt, phiên xem trước, lockfile) — thư
  mục làm việc là ảnh chụp của cây, như kho GitHub. Có test.
- 446/446 · tsc · lint · fixture build đạt.

## 13/09/2026 — VÒNG 50 · ô Zalo nhận số điện thoại; báo thiếu tên miền

- Người không rành dán **số điện thoại** vào ô "Link Zalo" (họ mở Zalo bằng
  số). Bản trước ghi thẳng vào `href` → link tương đối, bấm ra 404 của chính
  website. `chuanHoaZalo`: số → `https://zalo.me/<số>` (kể cả `+84`), thiếu
  `https://` thì thêm, trống → không có nút. Test đi trọn đường tới
  `thong-tin.ts`.
- Dự án chưa có URL website → sitemap/canonical/thẻ chia sẻ trỏ `example.com`
  mà không ai mở `meta.ts` để thấy. Trạng thái trả `thieuTenMien`, thẻ hiện ô
  vàng chỉ chỗ điền (tên miền dự kiến cũng được).

## 13/09/2026 — VÒNG 48–49 · nhìn thẻ web bằng mắt với bản dựng gieo thử; một báo động giả

- **Kịch bản `scripts/gieo-web-thu.ts`** (`--nho` để xoá): gieo hai job #25/#26
  đã "xong" với hợp đồng mẫu vào `local.db` — để xem thẻ "Website dựng sẵn"
  và trang Bắt đầu bằng mắt mà không tốn lượt gọi AI. Nhổ xong CSDL sạch như
  cũ (chỉ còn hai job hỏng cũ).
- **Báo động giả có thật**: thẻ hỏi trạng thái TRƯỚC khi người dùng điền số
  điện thoại, bản dựng tạm dùng `0000 000 000`, luật soát "số giữ chỗ còn
  trong mã" bắt đúng số đó → ô đỏ "lỗi của bộ dựng, gửi tôi ảnh chụp". Không
  phải lỗi. Trạng thái không có số thì bỏ luật ấy; tải/đẩy vẫn soát đủ.
- Trang Bắt đầu: dưới thẻ "Dựng một website mới" liệt kê website đã dựng kèm
  trạng thái (*chưa đưa lên mạng* → "Đưa lên mạng →" / *đã đẩy lên GitHub
  ngày…* → "Đẩy bản mới"). Bản dựng nằm im trong máy là việc chưa xong, và đây
  là trang họ nhìn mỗi ngày.
- Trên Vercel, nút "Xem thử trên máy" không hiện nữa (tuyến trạng thái trả
  `xemTruocDuoc`), thay bằng một câu chỉ sang đường GitHub.
- Kiểm thật qua giao diện: dán token GitHub giả → **"Kiểm token: GitHub trả
  401 — Bad credentials. Token GitHub sai hoặc đã hết hạn."** — tức là đường
  HTTP tới GitHub thật (đầu Authorization/Accept/phiên bản API) và cách in lỗi
  đều đúng; chỉ còn lần đẩy thật chờ token của chị.
- e2e: `expect.timeout` 15 → 30 giây — lần đăng nhập đầu của mỗi lượt chạy
  biên dịch /bat-dau mất 10–12 giây trên ổ đĩa chậm, hai phép thử hỏng giả rồi
  tự đạt khi chạy lại.

## 13/09/2026 — VÒNG 47 · Lighthouse trên halongxanh360.vn thật: 94 → 100; khung GitHub không nhảy

- **Kho website** (`1a4095b`): đo trang thật bằng Lighthouse điện thoại —
  Accessibility 94. Hai lỗi thật: chữ miễn trừ ở chân trang mờ tới 2,9:1 (chuẩn
  4,5), băng chữ chạy 2,06:1; và `<dl>` sai cấu trúc ở **5 trang** (trình đọc
  màn hình mất cả danh sách số liệu). Sửa xong đo lại 8 trang trên bản build:
  100/100/100. Chi tiết ở NHAT-KY của kho đó (vòng 21). Chưa deploy — mục A1.
- **Antigravity**: khung "GitHub → Cloudflare" trong thẻ web vẽ ngay với chiều
  cao tối thiểu thay vì hiện ra sau khi tải — cùng bài học CLS vòng 41.
- Kiểm chéo: khối `cau-hoi-thuong-gap`/`bang-so-sanh` của trình dựng chỉ có
  MỘT lớp `<div>` giữa `<dl>` và `<dt>` — đúng luật, không phải sửa.

## 13/09/2026 — VÒNG 46 · web khách lên mạng không cần máy: Đẩy lên GitHub → Cloudflare tự dựng

Khoảng trống lớn nhất còn lại của trình dựng web là **bước cuối**: mọi đường
"đưa lên mạng" đều cần một người mở terminal, và Antigravity trên Vercel không
dựng hộ được. Mục 19 treo câu "VPS hay máy tôi" từ 12/09. Nghiên cứu lại:
Cloudflare **Workers Builds** nối với kho GitHub, tự `npm install` + build +
deploy khi có commit — nghĩa là Antigravity chỉ cần ĐẨY MÃ LÊN GITHUB, việc đó
là vài chục lượt gọi HTTP, làm được từ Vercel. Không cần máy dựng nào.

Đã dựng:
- `domain/dung-web/github-day.ts` (thuần): `chuanBiChoCloudflare` (cấu hình ra
  gốc, `@opennextjs/cloudflare` 1.20.6 + `wrangler` 4.131.1 đóng cứng vào
  devDependencies, hai lệnh `dung-cloudflare`/`day-cloudflare`, `CLOUDFLARE.md`
  ghi cách nối), `mucGitTuCay` (blob utf-8/base64, chặn `..`), `tenRepo`.
- `lib/dung-web/github-api.ts`: Git Data API — ref → blob (4 cùng lúc) → MỘT
  cây đầy đủ (không base_tree: tệp bỏ đi là biến mất) → commit → PATCH/POST
  ref. `fetch` tiêm được; lỗi GitHub in nguyên câu + gợi ý (401 hết hạn, 403
  thiếu quyền, 409 kho trống).
- `lib/dung-web/github.server.ts`: token cá nhân lưu ở `oauth_connections`
  (provider `github`, TS-only enum → không migration), kiểm với `/user` trước
  khi lưu; kho của dự án ở `project_integrations` loại `github_web`. Tạo kho
  riêng tư `auto_init` (kho trống thì Git Data API 409). **Kho trùng tên mà
  không phải Antigravity tạo (mô tả không ghi) → từ chối**, không đè.
- Tuyến `/api/v1/github/token` (GET/POST/DELETE) và
  `/api/v1/projects/[id]/dung-web/github` (GET/POST/DELETE, `maxDuration` 120).
- Thẻ "Website dựng sẵn": khung "Đưa lên mạng không cần máy" — dán token một
  lần, nút Đẩy, kết quả kèm ba bước nối Cloudflare lần đầu.

Kiểm chứng: 11 test đơn vị (cây Cloudflare vẫn soát sạch; thứ tự và nội dung
từng lượt gọi trên GitHub giả; 403 giữa chừng thì không ghi nhánh); e2e
`day-github.spec.ts` (tuyến thật từ chối token ngắn/thiếu số; giao diện với
tuyến giả). `scripts/dung-web-thu.ts --cloudflare` dựng đúng cây sẽ đẩy: tsc +
`next build` + `opennextjs-cloudflare build` **đạt**. **Chưa kiểm được**: đẩy
thật lên GitHub và dựng thật trên Cloudflare — cần tài khoản của chị (ghi rõ ở
mục 19 và trong tài liệu). Nghiên cứu: Workers Builds chỉ nối kho qua bảng
điều khiển (không có API) — nên bước nối lần đầu là của người dùng, đúng ba
cú bấm.

## 13/09/2026 — VÒNG 45 · bước hỏng giữa luồng → "Chạy tiếp", không trả tiền lại

Rà đường "một bước hỏng giữa chừng" ở trang Quy trình — chuyện thật với luồng
dựng web: bước 2 (kiến trúc) hay bước 4 (viết chữ) thỉnh thoảng hỏng vì model
trả JSON không hợp lệ, chạy lại là được. Trước đây cách duy nhất là bấm "Chạy
cả luồng" lần nữa: đốt lại lượt gọi cho những bước đã xong, và với người không
rành thì trông như máy phải làm lại từ đầu.

- `pipeline-runner.tsx`: bước giữ `jobId`; `runPipeline(tuBuoc)` giữ nguyên
  các bước đã xong và chạy từ bước hỏng, nối `upstreamJobIds` vào job cũ. Nút
  **"Chạy tiếp từ bước N (tiết kiệm N−1 lượt gọi)"** hiện cạnh lỗi, kèm câu
  "sửa ô nào cần sửa rồi bấm" — tức là sửa *sự thật* / *yêu cầu sửa* rồi chạy
  tiếp là đủ. Hỏng ngay bước 1 thì không có nút (chạy tiếp = chạy lại).
- Lỗi ném ra giữa chừng (không tạo được job, mất mạng) giờ cũng đánh dấu đúng
  bước là hỏng — trước để bước kẹt ở "đang chạy" trên màn hình.
- Kiểm bằng e2e **không tốn lượt gọi nào**: `tests/e2e/chay-tiep-buoc-hong.spec.ts`
  chặn tuyến tạo job ngay trong trình duyệt (bước 1 xong, bước 2 hỏng lần đầu),
  lưu một khoá AI giả cho tài khoản e2e rồi xoá (nút Chạy chỉ bật khi có khoá).
  Đo: sau lỗi có nút; bấm thì bước 1 KHÔNG gọi lại, bước 2 nối `["job-1"]`,
  bước 4 nối `["job-1","job-3","job-4"]`, thẻ "Website đã dựng xong" hiện.
  13/13 e2e · 432 unit · tsc · lint.

## 13/09/2026 — VÒNG 44 · web khách như một sản phẩm giao được: một chỗ sửa, chia sẻ, 404, icon

Rà bản dựng thử như một người sắp giao web cho khách, thấy năm chỗ "chưa
xong" mà `next build` không bao giờ nói, và **một lỗi thật**:

- **Lỗi thật**: `du-lieu-co-cau-truc` (JSON-LD LocalBusiness) nằm trong khối
  chung, được *nhập* vào layout nhưng **không bao giờ được vẽ** — layout chỉ
  vẽ ba khối quen tên. tsc không bắt (nhập thừa không phải lỗi kiểu), soát
  không bắt, Lighthouse không bắt; chỉ khi curl HTML mới thấy thiếu hẳn. Sửa:
  khối chung không có chỗ cố định vẽ ở cuối body. Thêm luật soát **1b**: khối
  nhập vào layout/trang mà không vẽ → lỗi nặng.
- **Số điện thoại rải tám tệp** → README từng phải liệt kê tên tệp cho chủ web
  đi sửa tay. Giờ mọi nút gọi, Zalo, tên, tên miền đọc từ **`src/lib/thong-tin.ts`**
  lúc chạy; khuôn dùng `LINK_GOI`/`THONG_TIN`, `tep()` tự chèn dòng nhập. Nút
  Zalo quyết định lúc chạy (`THONG_TIN.zalo ?`) — thêm Zalo sau không phải dựng
  lại. Luật soát 10: khối nào gõ thẳng `href="tel:` → lỗi.
- **Không thẻ chia sẻ**: dán link lên Zalo/Facebook chỉ ra một dòng địa chỉ
  trần. Thêm `src/lib/meta.ts`: `meta(tieuDe, moTa, duong)` cho từng trang —
  canonical, Open Graph đủ cụm (Next không gộp sâu `openGraph` giữa layout và
  trang), ảnh chia sẻ là tấm đầu trong `public/anh/`. Kiểm bằng curl: `og:image`
  ra địa chỉ tuyệt đối, có cả thẻ twitter.
- **Tab trình duyệt trống**: `src/app/icon.svg` chữ cái đầu trên nền màu nhấn
  (SVG tĩnh, không `next/og`, chạy được ở mọi nơi). "đồ gỗ" → "Đ".
- **404 tiếng Anh mặc định** → `not-found.tsx` tiếng Việt, đúng hệ thiết kế,
  có nút gọi; trả HTTP 404 + `noindex`.
- **Đầu HTTP an toàn** trong `next.config.ts` (nosniff, SAMEORIGIN,
  Referrer-Policy, Permissions-Policy) — curl thấy đủ bốn.
- `viewport.themeColor` = màu nền; Google Analytics **chỉ khi** đặt
  `NEXT_PUBLIC_GA_ID` (kiểm: HTML không có `googletagmanager` khi không đặt);
  `.env.example` giờ liệt kê cả `NEXT_PUBLIC_DIA_CHI` (README nhắc mà tệp mẫu
  thiếu).
- **JSON-LD thoát `<`** (`\u003c`): chữ do model viết có `</script>` là đóng
  được thẻ script → hàm `jsonLd()` trong `kieu.ts`; test đưa `</script>` vào
  câu trả lời, HTML không còn `<` thô mà máy đọc vẫn ra đúng chữ.
- Hai lỗi test có sẵn trước vòng này (không phải do vòng này): test bẫy bot
  dùng kiến trúc không có khối biểu mẫu; test `don()` gọi `npm install` vào cây
  không có `package.json` (stamp cài đặt vòng 39 làm lộ). Sửa cả hai: cây không
  có `package.json` thì không cài.

Kiểm chứng thật: fixture dựng → soát sạch → tsc + `next build` đạt → `next
start` + curl từng thứ (headers, 404, icon, OG hai trang, hai JSON-LD, không GA).
432/432 · tsc · lint. Cloudflare: chạy lại `opennextjs-cloudflare build` +
`wrangler dev --local` với `headers()` mới — worker trả đủ bốn đầu HTTP, 404
tiếng Việt, icon.svg đúng kiểu, OG ở trang con, JSON-LD doanh nghiệp, API
biểu mẫu, sitemap. Đường Cloudflare vẫn nguyên.

## 13/09/2026 — VÒNG 43 · sửa chữ website không cần đụng JSON

Commit `dd6f8e3`. Rà lại đường "khách muốn sửa chữ" trong luồng dựng web:
trước đây cách duy nhất là chạy lại cả luồng (4 lượt gọi, mất luôn kiến trúc
đã ưng) hoặc sửa tay JSON đầu ra — cả hai đều không hợp người không rành.

- Module #27 *Viết chữ* thêm ô **"Muốn sửa gì so với lần trước?"** (tùy chọn,
  ≤600 ký tự). Có chữ thì prompt kèm một dòng "Yêu cầu của chủ website cho lần
  viết này: …"; để trống thì prompt y như cũ (kiểm bằng test: không có chữ →
  không có dòng đó).
- Thẻ "Website dựng sẵn" vốn đã lấy đầu ra **mới nhất** của #27, nên chạy lại
  một bước là đủ — không phải chạy lại luồng.
- Hướng dẫn `docs/huong-dan-dung-web-cho-khach.md` (+PDF) đổi đoạn "Muốn
  sửa?" cho khớp.

## 13/09/2026 — VÒNG 42 · hướng dẫn trọn bộ cho người không rành; dọn trùng lặp

- `docs/huong-dan-dung-web-cho-khach.md` (+PDF): bốn bước từ tạo dự án tới
  đưa lên mạng, bảng "ô nào điền gì", và phần "chưa làm được" nói thẳng.
- Thẻ lịch: gộp hai chỗ dựng biểu mẫu (lần đầu từ máy chủ / tải lại) về một
  hàm thuần `formBanDau` — bản trước lặp mười dòng ở hai nơi, đổi một chỗ là
  lệch chỗ kia.
- `docs/viec-con-sot.md`: C10 cập nhật trạng thái thật (trọn đường ở máy).

## 13/09/2026 — VÒNG 41 · Lighthouse cho chính Antigravity

Commit `a27afd3`. Đo `/bat-dau` và trang dự án bằng Lighthouse điện thoại:

- **Accessibility 100, Best practices 100** ở cả hai trang — không phải sửa gì.
- `/robots.txt` trả **404 HTML** → Lighthouse báo "robots.txt is not valid".
  Với một công cụ nội bộ có đăng nhập, không có robots nghĩa là "cho phép lập
  chỉ mục tất cả" — ngược hẳn thứ cần. Thêm `src/app/robots.ts`: `Disallow: /`.
  (Điểm SEO tụt xuống 63 vì "page is blocked from indexing" — đúng chủ đích.)
- **CLS 0,11–0,22 ở trang dự án**: thẻ lịch nở từ một dòng "đang kiểm…" thành
  cả biểu mẫu sau khi tải, mọi thứ bên dưới nhảy xuống. Thử `min-h` trước —
  không ổn (đo lại còn tệ hơn, vì dev mode nhiễu và thẻ có thể co lại). Cách
  đúng: trang dự án đọc `trangThaiLich` ở **máy chủ** rồi đưa xuống thẻ
  (`banDau`) — thẻ vẽ đúng ngay từ HTML đầu. Đo lại: **CLS 0**.
- Bài học: đo trước khi tin một cách sửa "hiển nhiên" — `min-h` nghe hợp lý
  mà số đo nói không.

424/424 · tsc · lint.

## 13/09/2026 — VÒNG 39–40 · cài lại khi phụ thuộc đổi; luồng dựng web chỉ đường sau khi xong

Commit `c1a255c`, `be4d13b`.

- **`chuanBi` cài lại khi `package.json` đổi.** Bản đầu chỉ kiểm "có
  `node_modules` chưa" — bản ghim `next` đổi 16.2.11 → 16.3.5 mà thư mục làm
  việc cũ giữ nguyên bản cũ, không gì báo. Giờ ghi dấu cài đặt
  (`.antigravity-cai-dat.json` = phụ thuộc lúc cài); khác là cài lại. Đo:
  lần đầu 28 s + ghi dấu, lần hai 0 s.
- Chạy xong luồng dựng web, trang Quy trình hiện thẻ xanh chỉ thẳng tới
  "Website dựng sẵn" của dự án — trước đó người dùng đứng trước "Gói nội
  dung" toàn JSON và không biết bước tiếp theo ở đâu.
- Dọn thư mục làm việc cũ trong Temp (`thu-nghiem`, `du-an-project_local_demo`);
  giết `workerd`/`esbuild` còn sót từ lần thử Cloudflare (chúng giữ tệp trong
  `node_modules/miniflare`, làm `npm install` lần sau EBUSY).
- Website: `npm run build` xanh sau khi đổi chữ màn duyệt (vòng 19 bên đó).
- e2e: một lượt chạy 2/12 hỏng vì **timeout khi máy đang build website song
  song** (CPU đầy); chạy lại ngay sau: 12/12. Ghi lại để lần sau đừng chạy e2e
  chồng lên `next build`.

424/424 · tsc · lint · e2e 12/12 · website build xanh.

## 12/09/2026 — VÒNG 37–38 · chống spam web khách; lỗ hổng "sự thật"; regression nút viết hộ

Commit `9d28d3d`, `7aeb4f9`.

- **Chống spam biểu mẫu web khách**: ô bẫy bot ẩn (`diaChiWeb`, bot điền mọi
  ô) + giới hạn 5 lượt/10 phút theo IP trong tuyến `/api/lien-he` của website
  sinh ra. Thử thật trên xem trước: bot → `{"ok":true,"luuO":"bo-qua"}`, lượt
  thứ 6 → 429. Tuyến đọc `cf-connecting-ip` trước (Cloudflare) rồi
  `x-forwarded-for`.
- **Lỗ hổng thật trong luồng Quy trình**: preset dựng web chạy #27 mà KHÔNG
  có chỗ nào để điền "sự thật" (giá, giờ mở, điện thoại) — website ra toàn
  chữ không số, đúng như thiết kế an toàn, nhưng người dùng không có cách nào
  cho số vào. Thêm ô vào `POOL_FIELDS` (tự hiện khi luồng dùng).
- **"AI viết hộ" KHÔNG được mời viết sự thật** — máy viết hộ sự thật là máy
  bịa số, đúng thứ cả hệ thống dựng để tránh. Thêm `^suThat$` vào
  `khongVietHoDuoc`.
- **Regression bắt được bằng test mới**: khi gộp `/url/i` thành một regex ở
  vòng 24, cờ `i` rơi mất → nút "AI viết hộ" lại hiện dưới "URL website" suốt
  mấy vòng (có trong ảnh chụp vòng 25 mà không ai nhìn ra). Sửa + 8 ca kiểm.

424/424 · tsc · lint.

## 12/09/2026 — VÒNG 34–36 · build xanh, thêm khối bất động sản, lưới an toàn chạy từ Bắt đầu

Commit `16ef85f`, `d674e69`, `f24bf93`.

- **`next build` của chính Antigravity** — chưa chạy suốt phiên; giờ chạy: xanh,
  không cảnh báo. `maxDuration` của tuyến xem trước hạ từ 600 về **300** (trần
  Vercel Hobby; tuyến đó trả 501 trên Vercel nên không cần hơn).
- **#25** có thứ tự khối mặc định cho trang bán hàng (mở đầu → lý do gọi ngay
  → giá/sản phẩm → niềm tin → hỏi đáp → biểu mẫu; mỗi trang một biểu mẫu;
  trang không có biểu mẫu thì kết bằng khối chốt).
- **Ba khuôn bất động sản** — ngành của chủ dự án: bảng hàng trong khu, số
  liệu dòng sản phẩm, **bộ gợi ý theo nhu cầu** (client component có trạng
  thái; bấm chọn trên xem trước → hiện đúng gợi ý + nút gọi). Danh mục bđs giờ
  chỉ còn `so-do-phan-khu` (cần dữ liệu bản đồ) và `karst-backdrop` (hình
  trang trí) chưa có khuôn.
- **Lưới an toàn của lịch đăng — bản mạnh hơn.** (1) Chạy từ **trang Bắt
  đầu** (`<GoHoLich/>` trong khối "Hôm nay") — người vận hành mỗi sáng mở
  trang đó chứ không mở trang dự án; lưới nằm ở trang không ai mở thì không
  phải lưới. Hai chỗ dùng chung chốt `sessionStorage` 10 phút để không gõ đôi.
  (2) **VPS im quá 24 giờ = coi như chưa có crontab.** Đây là lỗi im lặng
  nhất: khởi động lại VPS mất cron, dòng "máy chủ kiểm lần gần nhất" vẫn có
  ngày giờ — của tuần trước. Chỉ vai có `pipeline.run` mới gõ hộ.
- Memory mới: `tar-tren-windows` (GNU tar của Git Bash không đọc zip; gọi
  `System32\tar.exe` với tên tệp tương đối).

423/423 · tsc · lint · `next build` xanh; dựng thử thật: soát sạch, ĐẠT.

## 12/09/2026 — VÒNG 33 · trang Quy trình đi thử lại như người dùng lần đầu

Commit `50e50eb`. Đi thử luồng "Dựng website" từ đầu như chủ dự án chưa có gì:

- **Chưa có khoá AI mà vẫn bấm Chạy được** — bước đầu chết với một câu lỗi từ
  engine, *sau khi* đã điền xong cả biểu mẫu. Trang Bắt đầu và thẻ lịch đã
  chặn chuyện này từ trước; trang Quy trình thì chưa. Giờ: nhà cung cấp không
  có khoá bị mờ đi kèm chữ "chưa có khoá", không có khoá nào thì một hộp vàng
  nói rõ + link sang Khoá AI, và nút Chạy tắt.
- **Cùng ô, khác câu hỏi**: luồng dựng web dùng lại ô `audienceBrief` nhưng
  hỏi "website này để làm gì, cho ai" — không phải "mô tả doanh nghiệp cho
  bài SEO". Nhãn, gợi ý và ví dụ đổi theo luồng; ô tên miền thành "Tên miền
  dự kiến" (dựng web cho khách thì lúc đó chưa có tên miền nào).
- Cạnh ô Dự án: "Mỗi website khách là một dự án. Khách mới? Tạo dự án."

422/422 · tsc · lint · e2e 12/12.

## 12/09/2026 — VÒNG 32 · đường Cloudflare (miễn phí, được phép thương mại) đã CHẠY THỬ THẬT

Hứa ở vòng 31 thì làm ở vòng 32.

- **Phát hiện chặn**: `@opennextjs/cloudflare` 1.20.6 đòi `next >=15.5.24 <16
  || >=16.3.3`. Bản sinh ra đang ghim `next` 16.2.11 (theo hai kho của dự án)
  → `npm install` từ chối thẳng (ERESOLVE). Nâng bản ghim lên **16.3.5**; dựng
  sạch từ đầu: cài 28 s, `tsc` + `next build` ĐẠT 23 s.
- **Chạy thử đủ đường** trên dự án sinh ra: cài bộ chuyển, chép hai tệp cấu
  hình, `opennextjs-cloudflare build` xong, `wrangler dev --local` phục vụ
  trang chủ (đúng `<title>`/`<h1>`), trang con, ảnh trong `public/anh`
  (`image/webp`), sitemap, và tuyến `/api/lien-he` trả `{"ok":true}`. Bước
  `wrangler deploy` cần tài khoản Cloudflare — **chưa chạy**, ghi rõ.
- **Đưa vào tệp nén**: `trien-khai/cloudflare/{wrangler.jsonc, open-next.config.ts,
  HUONG-DAN.md}`. Đặt trong thư mục riêng và **không** thêm phụ thuộc vào
  `package.json`: bộ chuyển kéo ~300 gói, không phải ai cũng dùng Cloudflare.
  `tsconfig` của dự án sinh ra loại `trien-khai/` — không thì `tsc` báo lỗi
  giả vì gói chưa cài. `.gitignore` thêm `.open-next`, `.dev.vars`.
- Một chuyện nhỏ nhưng tốn thời gian: `rm -rf` trong Git Bash không xoá được
  `.open-next/assets` ("Device or resource busy"); PowerShell `Remove-Item`
  thì được.

Bài học: một dòng ghim phiên bản "cho ổn định" cũng là một dòng có thể chặn
đường triển khai duy nhất miễn phí — ghim thì phải ghi vì sao ghim bản đó.

422/422 · tsc · lint; dựng thử thật: soát sạch, build ĐẠT, worker chạy.

## 12/09/2026 — VÒNG 31 · TỰ ĐÍNH CHÍNH: Vercel bản miễn phí KHÔNG dùng cho web khách được

Không có mã mới; đây là một lỗi trong **lời khuyên** tôi đưa ở vòng 26, và nó
đáng một vòng riêng.

`docs/dua-web-khach-len-mang.md` bảo chủ dự án đưa website khách lên **Vercel
bản Hobby (miễn phí)**. Tra lại điều khoản: **Hobby chỉ cho dùng phi thương
mại**, và Vercel định nghĩa "thương mại" rất rộng — một trang quảng cáo sản
phẩm/dịch vụ là thương mại kể cả khi chưa thu đồng nào, và *được trả tiền để
dựng hoặc để chạy trang* cũng tính. Website dựng cho khách rơi đúng vào đó.

Viết lại tài liệu với bốn cách, xếp theo chi phí thật:
1. **VPS đang chạy halongxanh360** — 0đ thêm, cần người kỹ thuật ~30 phút/site;
2. **Cloudflare Pages** — miễn phí và **cho phép** dùng thương mại; Next.js
   cần bộ chuyển `@opennextjs/cloudflare` (1.0, 02/2026) — **tôi chưa chạy
   thử**, ghi rõ trong tài liệu và hứa dựng thử trước khi khuyên dùng;
3. **Vercel Pro** 20 USD/tháng — gọn nhất về vận hành;
4. giao nguyên tệp .zip cho khách.

Bảng chi phí sửa theo. Nguồn đã tra ghi ở cuối tài liệu.

Bài học ghi lại: **lời khuyên cũng phải audit như mã**. Một câu "dùng bản miễn
phí" nghe vô hại nhưng đẩy chủ dự án vào chỗ vi phạm điều khoản của bên thứ ba
— và không có test nào bắt được loại lỗi đó.

## 12/09/2026 — VÒNG 30 · web khách nối thẳng vào bảng khách; nói trước số lượt gọi AI

Commit `1b8afda`, `1f6d8e8`.

- **Biểu mẫu của web khách → bảng khách Google Sheets đang dùng.** Dự án đã
  lập bảng thì `.env.example` của website sinh ra điền sẵn địa chỉ nhận
  (`/api/v1/lien-he/<dự án>` của chính Antigravity) và README nói rõ chỉ còn
  dán thêm token. **Không kèm token trong tệp nén** — tệp đó có thể đi tới tay
  khách, và một token ghi được vào bảng của chủ dự án thì không thu hồi lại
  được.
- **Nói trước giá.** Trang Quy trình hiện "chạy cả luồng tốn khoảng N lượt gọi
  AI bằng khoá của bạn"; luồng dựng web ghi "ít nhất N" vì bước viết chữ gọi
  một lượt cho mỗi trang. Người trả tiền cho từng lượt có quyền biết trước khi
  bấm, chứ không phải đọc hoá đơn sau.
- Nhớ ảnh Drive 5 phút: bấm "Tải mã nguồn" rồi "Xem thử" không tải lại 8 tấm
  ảnh lần nữa. Chưa nối Drive thì KHÔNG nhớ — vừa nối xong là thấy ngay.

422/422 · tsc · lint; dựng thử thật: soát sạch, build ĐẠT.

## 12/09/2026 — VÒNG 29 · lưới "mọi trang đều mở được" + tự soát website trước khi giao

Commit `5d3b15c`, `2c8457d`.

- **E2E `moi-trang-mo-duoc`**: mở 16 đường dẫn ở bản Nâng cao và 4 ở bản Đơn
  giản, đòi HTTP 2xx + có tiêu đề + không có màn lỗi Next. Cố tình NÔNG nhưng
  phủ rộng: nó bắt đúng loại lỗi mà `npm test` và `tsc` bỏ sót (trang vỡ lúc
  dựng phía máy chủ). e2e 12/12.
- **Tự soát website sinh ra** (`domain/dung-web/soat-cay-tep.ts`, 9 test):
  chín luật mà `next build` không bao giờ bắt — mỗi trang đúng MỘT `<h1>`, có
  metadata, ảnh có `alt` không rỗng, không có chữ "undefined" lọt vào nội
  dung, không có `href="#"` trống, JSON-LD parse được, đủ tệp khung + đủ biến
  thiết kế, và không còn số điện thoại giữ chỗ. Chạy trong `dung-web:thu`
  trước khi dựng, và hiện trên thẻ "Website dựng sẵn" (không chặn tải về —
  đó là lỗi của bộ dựng, chặn thì người dùng kẹt mà không tự sửa được).
- Dọn: tắt máy chủ dev cũ đang giữ thư mục `.next` (nó chặn cả bộ e2e khởi
  động — `next dev` thứ hai cùng thư mục là cả hai cùng hỏng).

422/422 · tsc · lint · e2e 12/12.

## 12/09/2026 — VÒNG 28 · trình dựng web chạy qua engine thật (test tích hợp); kiểm hành vi CSDL hỏng bên website

Commit `62ade05` (Antigravity), `e94446e` (website).

- **`tests/integration/dung-web.test.ts`**: tạo job #24 → #27 qua
  `ModuleJobService` + `runModuleJobAppNative` trên SQLite thật, chỉ giả model
  AI. Chứng minh ba thứ test đơn vị không chứng minh được: (1) đầu ra đi qua
  bảng job — bị `flattenModuleOutput` biến thành text có nhãn, JSON nằm trong
  khối ```json giữa chữ tiếng Việt; (2) `parseModuleInput` nhận đúng đầu vào
  giao diện gửi; (3) cây tệp dựng từ **dữ liệu còn lại trong CSDL**, không
  phải biến trong bộ nhớ test. Chạy xanh ngay lần đầu.
- **#25 biết dự án có bao nhiêu ảnh**: khai `needsDrive`, đếm ảnh trong thư
  mục Drive rồi nói cho model. Chưa có ảnh thì cấm chọn khối cần ảnh — khối đó
  tự biến mất khi dựng, để lại một lời hứa suông trong bản kiến trúc.
- **Website (`e94446e`)**: `kiem-hang-cho-that.ts` — trỏ `DATABASE_URL` vào
  cổng chết rồi gọi thật `docBaiChoDuyetThat()`; đòi `{ok:false, lyDo}`, đòi
  trang công khai vẫn trả rỗng để trang còn sống, và kiểm hai chẩn đoán mã lỗi
  Postgres. Phép kiểm cũ chỉ đọc mã nguồn nên đổi cách bắt lỗi bên trong là nó
  vẫn xanh. 19/19.

413/413 · tsc · lint; website 19/19.

## 12/09/2026 — VÒNG 27 · lưới an toàn: mở trang cũng là một nhịp gõ

Commit `223ee62`.

- **Vấn đề thật, không phải giả định:** thẻ lịch đã lưu từ 12/09 nhưng crontab
  vẫn chưa dán (`crontab -l` → "no crontab for root"). Suốt những ngày đó
  **không bài nào tự chạy**, và cái duy nhất báo là một dòng chữ nhỏ.
- **Lưới an toàn** (`domain/lich-dang/luoi-an-toan.ts`, thuần, 7 test): trình
  duyệt của chính người vận hành là một nhịp gõ có sẵn. Điều kiện HẸP vì việc
  này tiêu tiền của chủ dự án: lịch BẬT + **chưa từng** có nhịp từ VPS + (tới
  giờ mà hôm nay chưa có lượt **hoặc** lượt dở mà không ai gõ ≥12 phút). Một
  nhịp là đủ — các bước sau tự nối nhau bằng HTTP.
- Giao diện gõ hộ **một lần mỗi lần mở trang** và luôn hiện một dòng nói rõ vì
  sao nó chạy, kèm nhắc dán crontab. Thử thật trên trình duyệt (gieo cấu hình
  lịch giả vào `local.db` rồi xoá): "đang bắt đầu bài hôm nay (đã tạo bước 1)",
  câu tóm tắt đổi sang "Đang viết bài … bước 1/9".
- **An toàn**: máy chủ xem trước giờ nghe `127.0.0.1`. `next dev` mặc định nghe
  0.0.0.0 — website khách bản nháp hiện ra cho cả mạng nội bộ (quán cà phê,
  văn phòng chung).
- `/projects/new`: ô "URL website" nói rõ chưa có website thì điền tên miền dự
  kiến — dựng web cho khách thì lúc tạo dự án chưa có tên miền nào cả.

409/409 · tsc · lint.

## 12/09/2026 — VÒNG 26 · hợp đồng khối khớp với bộ sinh mã; hướng dẫn đưa web khách lên mạng

Commit `2b89c41`.

- **Lỗ hổng hợp đồng.** Bước Kiến trúc mời AI chọn trong **cả 40 mã** của danh
  mục, nhưng bộ sinh mã mới có 19 khuôn. AI chọn `so-do-phan-khu` → bộ sinh mã
  bỏ khối đó → kiến trúc nói có, website không có, và người dùng không được
  báo gì rõ ràng. Sửa: `danhMucChoAi(nganh, coMauKhoi)` chỉ mời khối dựng
  được, và `kiemKienTruc` coi "có trong danh mục nhưng chưa có khuôn" là không
  dùng được (nhắc model ngay lượt đầu).
- **Thêm 4 khuôn**: `du-lieu-co-cau-truc` (JSON-LD LocalBusiness — chỉ ghi
  trường CÓ THẬT; bịa địa chỉ vào dữ liệu có cấu trúc tệ hơn bịa trong chữ),
  `moc-voucher`, `phan-tich-phan-khu`, `quy-can-xem-truoc`. Dựng thử thật lại:
  ĐẠT.
- **`docs/dua-web-khach-len-mang.md` (+PDF)**: ba cách đưa web khách lên mạng
  (Vercel / VPS đang chạy halongxanh360 / giao tệp .zip), ba việc kiểm ngay sau
  khi lên, và bảng chi phí một website. Ghi rõ phần **tôi chưa tự kiểm được**
  (không có tài khoản Vercel của chủ dự án).

403/403 · tsc · lint.

## 12/09/2026 — VÒNG 25 · xem trước ngay trong app, ảnh thật vào web khách, Lighthouse 100

Commit `13ad833` (xem trước), `c1d2922` (ảnh), `ca8a506` (đường vào).

- **Xem trước trong app.** Thẻ "Website dựng sẵn" có **Xem thử trên máy** →
  dựng cây tệp, `npm install` (lần đầu), bật `next dev` thật, trả link; kèm
  **Dựng lại** và **Tắt**. Trên Vercel tuyến này từ chối thẳng kèm lý do và chỉ
  đường tải .zip — không chạy rồi chết giữa chừng.
- **⚠️ Lỗi thật, và là loại tệ nhất — im lặng:** bấm Tắt, giao diện báo xong,
  mà cổng 50557 **vẫn LISTENING**. Bộ nhớ tiến trình nằm trong `Map` cấp
  mô-đun, trong khi `next dev` của Antigravity **nạp lại mã mỗi lần sửa tệp** →
  `Map` mới, rỗng → DELETE không có gì để giết. Giờ ghi dấu vết phiên ra đĩa
  (`.xem-truoc.json` trong thư mục làm việc): tìm lại được sau khi nạp lại mã,
  và không bật hai máy chủ cho cùng một dự án. `gietCaCay` chạy **đồng bộ**
  (bản cũ "bắn rồi quên" nên `taskkill` hỏng cũng không ai biết). Thêm
  `scripts/xem-truoc-tat.ts` — vừa là tiện ích dọn tiến trình mồ côi, vừa là
  phép thử thật cho đường đó vì nó chạy ở **tiến trình khác**.
- **Ảnh thật vào website khách.** `TepSinh` nhận `Buffer`; `dungCayTep` ghi
  `public/anh/…`; khối mở đầu thành hai cột ảnh+chữ (khung 4/3 giữ chỗ), thêm
  khối `dai-anh-lon` cuộn ngang. Nguồn ảnh **chỉ** là thư mục Drive của dự án
  (tối đa 8 tấm, ưu tiên thư mục gốc, alt lấy từ `danh-sach-anh.csv`). Không
  nối Drive thì trang toàn chữ — **không sinh ảnh AI**, theo đúng chỉ đạo
  12/09 sau vụ ba ảnh AI lọt lên trang thật.
- **Đo bằng Lighthouse (điện thoại) trên chính trang sinh ra**: Accessibility
  100 · Best practices 100 · SEO 100 · Agentic browsing 100, 54 mục đạt, 0 hỏng.
- **Đường vào**: thẻ "Dựng một website mới" ở trang Bắt đầu + `/pipelines?luong=`.
  Trước đó trình dựng web chỉ tới được qua trang Quy trình — trang không có
  trong thanh bên bản Đơn giản, nên tính năng tốn công nhất lại không có đường
  nào tìm ra.
- Nhỏ mà đáng: không có link Zalo thì **bỏ hẳn** nút "Nhắn Zalo" (bản cũ rơi về
  `tel:` — nút ghi nhắn tin mà bấm vào thì gọi điện).

400/400 · tsc · lint.

## 12/09/2026 — VÒNG 24 · trình dựng web SINH MÃ THẬT; tải về .zip; bộ e2e đã mục

Chủ dự án: "Kiểm tra tiếp rồi nghiên cứu cải tiến… còn làm thêm phần build web
cho khách nữa… audit cẩn thận vào. Chạy vòng lặp cho đến khi hết usage".
Commit `b6118b4` (audit e2e), `792b00a` (sinh mã), `2028df4` (#27), `0db0246` (tải .zip).

**Audit trước.** Bộ e2e (Playwright, KHÔNG nằm trong `npm test` nên cổng kiểm
thường ngày không thấy) đã mục từ vòng 23: bốn tệp khẳng định sau đăng nhập là
`/dashboard`, mà chế độ Đơn giản giờ về `/bat-dau`; `projects.spec` điền thẳng
vào biểu mẫu sửa dự án — biểu mẫu đó giờ nằm trong khối gấp nên Playwright coi
là không nhìn thấy. Thêm `tests/e2e/che-do.ts` (`batNangCao`) để bộ thử nào cần
bản đầy đủ thì tự nói ra. Còn bắt được một phép thử **hỏng từ trước mà không ai
biết**: nó đọc tiêu đề "Tổng quan" trên /dashboard — chữ đó chỉ có ở thanh bên,
không phải tiêu đề. 10/10 e2e xanh. Cũng sửa: khối "Hôm nay" hiện địa chỉ Google
Sheet cho **mọi vai**, giờ chỉ vai quản lý bí mật thấy.

**Trình dựng web tầng 2 — sinh mã chạy được.**
- `domain/dung-web/khoi/`: **18 khuôn khối** viết lại theo danh mục
  halongxanh360. Không chép mã gốc: mã đó nhập `@/data/project`, dùng token màu
  riêng và kéo GSAP — chép sang là `next build` gãy dòng đầu. Mọi chữ đi qua
  `chu()` nên dấu nháy/ngoặc nhọn/`<script>` do model viết không phá cú pháp.
- `dung-cay-tep.ts` (thuần): ra `package.json` (phiên bản **đóng cứng**),
  tsconfig, postcss, `globals.css` sinh từ hệ thiết kế, `app/` từng trang,
  `api/lien-he`, sitemap, robots, README.
- **#27 "Viết chữ"**: mỗi trang một lượt gọi (các khối một trang phải ăn khớp);
  chỉ được dùng con số/tên riêng trong ô "sự thật" của chủ website.
- **Tải về**: `lib/zip.ts` tự viết (deflate qua `zlib`, byte tất định) +
  tuyến `/api/v1/projects/[id]/dung-web?tai=1` + thẻ trên trang dự án. Không
  lưu cây tệp vào CSDL — dựng lại từ hợp đồng, nên không cần migration.
- **Đã chứng minh bằng máy, không bằng lời**: `npm run dung-web:tu-job` đi
  trọn CSDL → hợp đồng → cây tệp → .zip → giải nén → `npm install` →
  `next build`: 26 tệp, 14 KB, **ĐẠT**. Và `npm run dung-web:thu` dựng từ hợp
  đồng mẫu rồi mở xem trước thật để nhìn bằng mắt.

**Năm lỗi bắt được, đều nhờ chạy thật rồi nhìn:**
1. `<h1>` lấy từ `JSON.stringify` nên trang hiện nguyên dấu nháy: `"Bảng giá"`.
2. Hai trang cùng dùng một khối thì trang sau lặp y chữ trang trước (một mã =
   một tệp). Giờ khoá theo **mã + chữ**.
3. `next build` chết sau một phiên xem trước vì `.next/dev/types` cũ → dọn
   `.next` trước khi dựng.
4. `lamSlug` bỏ mất chữ **đ**: "Đường 3/2" → `uong-3-2` (NFD không tách `đ`).
5. Phép thử "trình giải nén thật" nuốt mọi lỗi nên **xanh giả**: `tar` của Git
   Bash là GNU tar, không đọc được zip; phải gọi `bsdtar` của Windows.

397/397 · tsc · lint · e2e 10/10.

## 12/09/2026 — VÒNG 23 · rà luồng tự động cho người không rành; trình dựng web tầng 1

Chủ dự án: "Cứ tiếp tục nghiên cứu cải tiến… xem thử luồng tự động hoá có dễ
hiểu với người không rành công nghệ không… dựng dần khâu tự động tạo web".
Commit `bf9e8b5` (UX), `5a7ce8a` (dựng web); website 1 commit nhỏ (chữ ở màn duyệt).

- **Rà UX** — đi thử bằng trình duyệt ở chế độ Đơn giản, máy bàn + 390px. Kết
  luận và bằng chứng ở `docs/ra-soat-luong-tu-dong-cho-nguoi-khong-ranh.md`.
  Sáu chỗ vấp đã sửa: sau đăng nhập rơi vào dashboard đầy thuật ngữ (giờ
  Đơn giản → /bat-dau); không có "hôm nay" (khối **Hôm nay máy đã làm gì**,
  `tomTatLich()` thuần, 12 test); menu điện thoại không biết chế độ (11 mục,
  không có Bắt đầu — giờ 4 mục, nền đặc); thẻ lịch nói tiếng máy (crontab/nhịp
  gõ/GSC → "Lưu lịch", "Máy chủ kiểm", "việc kỹ thuật làm một lần", link Khoá
  AI); thẻ nằm dưới biểu mẫu (Đơn giản: thẻ lên đầu, biểu mẫu gấp); màn duyệt
  xin "INGEST_TOKEN" (→ "khoá duyệt bài"). Breadcrumb từng in nguyên UUID dự án
  (regex chỉ bắt chuỗi không gạch) — sửa.
- **Trình dựng web — tầng 1 (phần "nghĩ", chưa sinh mã).** Danh mục 37 khối
  halongxanh360 viết tay (`domain/dung-web/danh-muc-thanh-phan.ts`; test kiểm
  tệp gốc tồn tại khi kho ở cạnh). Ba module nhóm **Website**: #24 Ý định, #25
  Kiến trúc (JSON hợp đồng — mã khối lạ bị nhắc rồi loại sang "cần viết mới",
  trang chủ bắt buộc, ≤8 trang), #26 Hệ thiết kế (hex, font trong danh sách có
  tiếng Việt, tương phản WCAG tính thật). Preset "Dựng website — bản nháp".
  Trang Quy trình giờ chỉ hiện ô mà luồng đang chọn thật sự nhận (trước bắt
  điền "Chủ đề" cho luồng dựng web). #24 dùng khoá chung `audienceBrief/
  siteName/websiteUrl` để chạy được trong luồng. Bước sinh tệp + kiểm chứng
  (tsc, next build) **phải chạy trên máy** — tầng 2, cần chị chốt máy nào.
- Chưa chạy thật ba module bằng AI (không tốn tiền cho việc chưa được duyệt);
  kiểm bằng model giả + hợp đồng.

363/363 · tsc · lint; website 18/18.

## 12/09/2026 — VÒNG 22 · C1, C2, C4 từ bản rà: IndexNow nửa sau, ảnh ở danh sách tin, chọn ảnh chạy tay

Chủ dự án: "Tiếp tục" → làm theo thứ tự đã đề xuất. Commit `77250c0` (Antigravity),
`c63aaee` (website).

- **C1 · IndexNow nửa sau.** Website có `/api/bao-bai-toi-ngay` (Bearer
  INGEST_TOKEN): bài đã duyệt có `ngayDang` = hôm nay → báo IndexNow + revalidate;
  **idempotent theo ngày** (`.data/indexnow-bao/<ngày>.json`), không ghi dấu khi
  IndexNow không nhận để lần sau thử lại. Lịch đăng bên Antigravity gõ tuyến này
  **một lần mỗi ngày** ngay trong nhịp gõ có sẵn (khoá đăng bài của dự án) —
  không bắt chủ dự án dán thêm crontab. Test tích hợp bắt được một lỗi thật ngay
  lúc viết: dấu "đã gõ hôm nay" không đi qua `docCauHinh` → gõ 12 lần/12 nhịp;
  sửa, giờ 1 lần/ngày.
- **C2 · Ảnh ở `/tin-tuc`.** Chỉ bài nổi bật có ảnh kèm mới hiện ảnh bìa; danh
  sách dưới giữ dạng chữ — đúng ý đồ "danh mục để lướt" của trang.
- **C4 · Chọn ảnh chạy tay.** `RIS_CHON_ANH` bỏ `an` → hiện ở /automations (20
  module hiện + 1 ẩn), có tên chế độ Đơn giản. Chạy tay để xem AI chọn gì cho
  một chủ đề trước khi tin nó trong lịch.
- **C3 (gắn ảnh cho bài cũ)**: không làm — mỗi bài gửi lại là về hàng chờ duyệt
  và tốn lượt AI; để chủ dự án chọn lô.

331/331 · tsc · lint; website 18/18 · build.

## 12/09/2026 — VÒNG 21 · ảnh kèm bài từ Drive — xong cả hai kho; rà việc còn sót

Chủ dự án: "Còn phần gán ảnh nữa làm đi, sau đó nghiên cứu những việc mình còn
sót". Commit Antigravity `9d96534`, website `53b0e90`.

### Thiết kế — chọn từ danh sách, không sinh; không migration ở cả hai kho

- **Website** nhận `anh: [{mime, base64, alt}]` (≤2, ≤3 MB, webp/jpg/png, kiểm
  chữ ký byte đầu). Ảnh ghi `.data/anh/<slug>/<băm>.<đuôi>` (volume), phục vụ
  qua `/anh-bai/<slug>/<tệp>` (regex chặt, `immutable`). **Không thêm cột**:
  ảnh bìa là `<figure data-anh-bia>` ở đầu `noiDung`, trang bài tách ra làm
  ảnh đầu bài + og:image; ảnh 2 đứng trước FAQ. Bộ lọc HTML vốn đã cho `img`
  nội bộ. Bài không kèm ảnh → ảnh theo chuyên mục như cũ. Đây là ngoại lệ có
  chủ ý của luật "ảnh chọn ở phía trang" — nguồn giờ là Drive của chính chủ
  trang, ảnh thật.
- **Antigravity**: engine bơm `drive: { lietKe, tai }` cho module khai
  `needsDrive` (token của người NỐI thư mục). `RIS_CHON_ANH` (#23, ẩn): danh
  sách đánh số (tên + mô tả từ `danh-sach-anh.csv`) → AI trả số → **kiểm lại
  theo danh sách**; lọc bản trùng gốc/thư-mục-gốc; alt ưu tiên mô tả CSV. Bước
  đăng tải từng tấm qua `sharp` (≤1600px WebP, bỏ EXIF), gửi base64; tấm hỏng
  thì bỏ tấm đó. Lịch đăng 9 bước; preset "đẩy thẳng sang site" cũng thêm.
- Gõ cửa thật ở máy (website chế độ tệp): 201 `soAnh=2`, tệp trên đĩa, tuyến
  ảnh trả đúng byte, `../` 404, mime giả 422, gửi lại 0 ảnh dọn thư mục; trang
  bài hiện ảnh bìa (ảnh chụp màn hình), og:image đúng.
- Test: website `kiem-anh-bai.ts` 24 ca; Antigravity +9 đơn vị, +2 tích hợp
  (Drive nối → bài kèm ảnh + alt CSV; chưa nối → không gọi AI). 329/329 · 17/17.

### Rà việc còn sót → `docs/viec-con-sot.md` (+PDF)

A (chị làm, 5 việc: deploy, crontab, thử form, thu hồi khoá, kiểm Neon) · B
(đợi bên ngoài, 6) · C (tôi làm được, 11 — đề xuất thứ tự C1 IndexNow nửa sau
→ C2 ảnh ở danh sách tin → C3 gắn ảnh bài cũ → C4 chọn ảnh chạy tay).

## 12/09/2026 — VÒNG 20 · "chờ duyệt" một bên, "hàng chờ trống" một bên

Sau vòng 19, lượt viết lại chạy trọn: thẻ ghi *chờ duyệt* kèm link. Chủ dự án
bấm link → `/tin-tuc/<slug>` **404**; mở `/duyet-bai` → **"Hàng chờ trống."**

- 404 là cố ý của website (bài chưa duyệt không mở được). Lỗi ở thẻ: link
  trỏ vào bài. Giờ trỏ `/duyet-bai` của site, địa chỉ bài để ở tooltip; bước
  đăng ghi thêm "Duyệt tại: …" và cảnh báo khi site trả `luuO: "tep"`
  (`de74d56`).
- "Hàng chờ trống" — sửa bên kho site (`b8a4d4f`): màn duyệt từng nuốt lỗi
  DB và in "trống"; giờ báo lỗi kèm chẩn đoán. Chưa kết luận được lần này là
  DB hỏng hay mở hàng chờ trước khi lượt xong.

## 12/09/2026 — VÒNG 19 · lượt đầu chết ở bước 8: website từ chối bài AI viết

Sau "Gõ tiếp ngay" (03:17): bước 5→8 chạy trọn trong một phút (log Vercel:
bốn POST `/tick` 03:18:10 → 03:18:41 — chuỗi tự gõ tiếp hoạt động). Rồi
**dừng ở bước đăng**: website trả 403 — bài chạm luật cấm của cổng nội dung
(`cong-chan.ts` bên kho site). Máy thử lại bước đăng **y nguyên bài cũ** → 403
lần nữa → dừng. Lỗi ở phía VIẾT, không phải ở máy. Và `crontab -l` trên VPS:
*"no crontab for root"* — lưới an toàn vẫn chưa có. Commit `fd60d2a`.

### Sửa ở phía viết, hai lớp

1. **Luật đi trước khi viết.** `domain/lich-dang/luat-viet.ts` chép 7 luật chặn
   của website (cam kết lợi nhuận, "nhất" không nguồn, giá thấp nhất, chiết
   khấu bí mật/voucher, số điện thoại, link Drive) + "không bịa số liệu" thành
   khối `LUAT_VIET_BAI`, ghép vào `audienceBrief` của mọi bước — ô duy nhất có
   mặt ở MỌI module nội dung và được nhúng nguyên văn vào lời nhắc; không phải
   sửa schema `.strict()` của từng module. ⚠️ Site đổi luật thì phải đổi tệp
   này — test khoá các từ khoá chính.
2. **Bị từ chối thì viết lại, không gửi lại.** `tinhTienDo` nhận `khongThuLai`:
   bước đăng hỏng vì "TỪ CHỐI vì nội dung" → dừng ngay (không lần 1). Máy chủ
   đóng lượt, **mở một lượt viết lại** cùng ngày (lan+1) mang `suaVi` = các dòng
   `[luật] “trích”` → vào lời nhắc "LẦN TRƯỚC BÀI BỊ WEBSITE TỪ CHỐI…". Viết lại
   vẫn bị từ chối → dừng hẳn trong ngày, không lượt thứ ba (chủ đề tính hai
   lần hỏng → mai bỏ qua). Thông báo 403 của bước đăng đổi gọn: mỗi vi phạm
   một dòng `[luật] “trích”` (thông báo job cắt 500 ký tự; lý do đầy đủ của
   một luật đã >200).

### Crontab: một lệnh, không mở trình soạn thảo

`(crontab -l 2>/dev/null | grep -v lich-dang; echo '…') | crontab - && crontab -l
| grep -c lich-dang` — bỏ dòng cũ, thêm dòng mới, in số dòng (phải là 1). Giả
lập `crontab` trong bash: dán hai lần vẫn một dòng.

Test: +2 tích hợp (403 lần đầu → 16 job, lượt viết lại `da-dang`, prompt lượt 1
mang câu bị chạm, bài đăng không mang khối luật; 403 hai lần → dừng, không lượt
3), +4 đơn vị. 318/318 · tsc · lint.

### Chưa rõ

Vì sao hàm chạy bước 5 lúc 02:31 bị ngắt — log Vercel chị chụp chỉ có phần sau
03:17. Rào 250 giây + "Gõ tiếp ngay" + crontab là ba lớp bọc; nguyên nhân gốc
vẫn cần log quanh 02:31–02:36 nếu lặp lại.

## 12/09/2026 — VÒNG 18 · lượt lịch đăng đầu tiên KẸT ở bước 5, và ô nhập bị bó

Chủ dự án chạy thật lượt đầu (02:30, OpenAI gpt-5.4-mini): bước 1–4 xong trong
một phút, **bước 5 "Mở đầu" đứng ở "đang chạy" từ 02:31, tới 02:54 vẫn thế**,
không nhịp gõ nào sau 02:31. Kèm: ô nhập cố định 3–4 dòng làm chữ AI viết bị
bó. Commit `32243b0`.

### Vì sao kẹt — kết luận từ bằng chứng, chưa có log Vercel

CLI Vercel ở máy này chưa đăng nhập, không đọc được log hàm. Bằng chứng có:
(1) job bước 5 còn "đang chạy" → hàm chạy nó **bị ngắt trước khi kịp ghi trạng
thái** (nhà cung cấp trả lỗi thì job đã "hỏng"; adapter có `AbortSignal` 120s
nên "đơ" cũng thành "hỏng" — chỉ có bị giết mới để lại "đang chạy"); (2) **không
có nhịp gõ nào từ ngoài** trong 23 phút → crontab VPS chưa dán (thẻ ghi "nhịp
gõ gần nhất 02:31" — đúng nhưng vô dụng, vì đó là lượt tự gõ, không phải VPS).
Thiết kế đã lường lưới an toàn là VPS; lưới chưa có thì một hàm chết là lượt
chết. Không đoán thêm vì sao hàm chết — ghi lại để đối chiếu khi có log.

### Sửa ba lớp

- **Rào thời gian mỗi bước** (`raoBuocMs()` = 250 s): `chay()` đua bước với
  đồng hồ; quá rào → đánh dấu job hết giờ, **vẫn gõ tiếp trong `finally`** →
  lượt kế thử lại. Đồng hồ được huỷ khi bước xong trước (không thì hàm sống
  thêm 250 s vô ích). Test: nhà cung cấp giả treo mãi → job `timed_out`
  (`LICH_DANG_QUA_RAO`) trong <5 s → lượt kế tạo lần 1.
- **Nguồn nhịp gõ** (`vps` / `tu-go` / `tay`) + `lanGoVpsCuoi`. Thẻ nói thẳng
  *"VPS chưa gõ lần nào"* và *"lượt đang dở nhưng không có nhịp gõ nào N
  phút"*; nút **"Gõ tiếp ngay"** khi lượt đang dở (trước đây bị khoá — chủ dự
  án không tự cứu được lượt kẹt). Tooltip từng bước: cập nhật lúc nào, đứng
  bao lâu, lỗi gì.
- **Ô nhập tự cao theo chữ** (`Textarea` dùng chung): thấp nhất `rows`, cao
  nhất 10 dòng (hoặc `rows` nếu lớn hơn — khung sửa bài 16 dòng giữ nguyên),
  đo lại mỗi khi giá trị đổi kể cả khi AI điền. Áp cho mọi form. Trình duyệt:
  14 dòng → cao 10 dòng có cuộn; 7 dòng → vừa khít.

312/312 · tsc · lint.

### Việc của chủ dự án ngay

Đợi Vercel dựng (~4 phút) → mở thẻ → bấm **Gõ tiếp ngay** (bước 5 kẹt >15 phút
sẽ được đánh dấu hết giờ và thử lại) → dán crontab nếu chưa (`crontab -l |
grep -c lich-dang` phải ra 1).

## 12/09/2026 — VÒNG 17 · "AI viết hộ" cạnh mọi ô nhập, có lịch sử quay về

Chủ dự án (sáng 12/09, kèm ảnh thẻ lịch đăng): người dùng nên được gọi AI
viết hộ từng ô — ở thẻ này, ở form các module, ở tính năng khác — bằng khoá
API họ đã cho, **chọn được nhà cung cấp**, **ghi lịch sử** để không thích thì
quay về bản cũ (cùng lý do đã đòi lịch sử đầu ra từng module), và "set system
instruction kỹ". Commit `75a715e`.

### Cách dựng — tận dụng hạ tầng job, không bảng mới

Cân nhắc bốn chỗ lưu lịch sử: `content_revisions` (**không có trên Neon** —
chỉ SQLite có), `knowledge_base` / `prompts` (hiện lên trang Kiến thức — dùng
sai nghĩa), bảng mới (migration Neon `0004` còn chưa xác nhận). Chọn: **một
module ẩn `RIS_VIET_HO`** — mỗi lần viết là một job. Được sẵn: khoá BYOK theo
người dùng, gọi lại khi sai định dạng, lỗi nhà cung cấp đã làm sạch, lịch sử
= `listRecentForModule` lọc theo `input.truong`, và **bản trước khi AI đè**
nằm ngay trong `input.giaTriHienTai`. Thêm cờ `an: true` vào
`ModuleDefinition`; `listModuleDefinitions()` mặc định bỏ module ẩn (bộ đếm
vẫn 19), `{ keCaAn: true }` cho ba chỗ dịch tên job bất kỳ.

### System prompt (viet-ho.ts)

Chỉ trả nội dung của ô · không lời dẫn/markdown/ngoặc · danh sách mỗi dòng
một mục không đánh số · **không bịa số liệu** (giá, pháp lý, tiến độ, ngày,
tên người — thiếu thì "[cần điền]") · tôn trọng giới hạn · có bản nháp thì
cải thiện theo gợi ý. Gợi ý riêng cho 15 ô hay gặp (`audienceBrief`, `chuDe`,
`primaryKeyword`, `headline`, `outline`…). Có đầu ra module trước (từ khoá,
cụm chủ đề, quét web) thì đưa vào làm tham khảo, cắt 1.500 ký tự. Đầu ra
được dọn: bỏ ```/ngoặc/đánh số, bỏ trùng, cắt theo câu.

### Giao diện `<AiVietHo>`

Nút dưới mỗi ô chữ (không ô chọn, không ô URL) → chọn nhà cung cấp (mặc định
theo ô "Trợ lý AI" của form) + gợi ý + **Viết** → poll job 1,5 giây, tối đa 3
phút → điền vào ô. "**N bản đã viết**" → *Dùng bản này* / *bản trước đó*.
Gắn vào: form module `/automations/run/*`, trang Quy trình, thẻ lịch đăng
(`audienceBrief`, `chuDe` dạng danh sách, giới hạn 160 ký tự/mục). Lịch sử
theo (dự án, ô) nên cùng ô ở hai trang thấy cùng lịch sử — chủ đề gõ ở Quy
trình dùng lại được ở lịch đăng.

Gõ cửa bằng trình duyệt ở máy: nút hiện đúng chỗ; bấm Viết khi chưa có khoá
→ *"Chưa có API key deepseek — vào trang API Keys…"* (không treo); chèn hai job
giả vào `local.db` → "2 bản đã viết" → *Dùng bản này* và *bản trước đó* đổi
đúng giá trị ô. Dọn job giả sau khi thử.

Test: 7 đơn vị + 3 tích hợp (engine thật, AI giả). 310/310 · tsc · lint.

### Chưa làm

Form sửa dự án (tên, ngành, giọng) chưa có nút — giá trị thấp; thêm khi cần.

## 12/09/2026 — VÒNG 16 · máy chạy theo lịch: mỗi ngày một bài, VPS gõ nhịp

Chủ dự án chốt bốn điều (12/09, rạng sáng): VPS kích hoạt · giữ duyệt tay ·
chủ đề từ danh sách rồi Search Console · **mỗi ngày một bài** (nâng từ 2–3
ngày). Dựng xong trong vòng này, commit `e479319`.

### Thiết kế — vì sao không có "bảng lịch" riêng

- **Lưu ở `project_integrations` loại `lich_dang`** — enum chỉ ở TypeScript,
  `drizzle-kit generate` in "No schema changes". Không đụng migration Neon
  `0004` còn chưa xác nhận.
- **Tiến độ một lượt suy ra từ bảng job**, không lưu riêng: mỗi bước của mỗi
  lượt có khoá chống trùng TẤT ĐỊNH (`uuidTatDinh("lich-dang:<dự án>:<ngày>#
  <lần>:buoc<i>:lan<thử>")`, UUID v8 để qua `z.uuid()`). VPS gõ trùng lúc với
  lượt tự gõ tiếp → cùng khoá → bảng job từ chối bản thứ hai. Không có trạng
  thái thứ hai để lệch với trạng thái thật. Bỏ tính tất định → 8 test đỏ.
- **Mỗi lần gõ đi đúng một bước** (trần 300 giây của Vercel Hobby). Bước xong
  thì `after()` gọi HTTP tới chính mình để bước kế có lượt 300 giây mới; nhịp
  10 phút của VPS là lưới an toàn. Kẹt 15 phút → đánh dấu hết giờ, thử lại một
  lần; hỏng hai lần → dừng lượt, hôm sau thử lại chủ đề; hỏng hai lượt → bỏ
  chủ đề. Lượt dở quá 2 ngày → hết hạn.
- **8 bước** = luồng bài viết bỏ #13 (llms.txt/sitemap — bước đăng không đọc,
  website tự sinh) + đẩy sang website với `ngayDang` = ngày của lượt. Bài vào
  hàng chờ duyệt như mọi bài khác.
- **Chủ đề GSC:** vị trí 11–30, ≥4 chữ, bỏ gần trùng (Jaccard ≥0,6) với chủ đề
  đã đăng — không viết hai bài tranh nhau một truy vấn. Cần
  `layTruyVanChoLich` mới (250 truy vấn) vì bảng top-15 của trang phân tích
  toàn truy vấn đã ở trang 1.
- **Chạy bằng khoá AI + token Google của người bấm Lưu.** Lúc lưu kiểm ngay có
  khoá cho nhà cung cấp đã chọn — lỗi hiện ở đây, không phải 6 giờ sáng mai.

### Một lỗi cũ tìm ra khi đo luồng: bản ghim thắng lượt chạy

Engine nối ngữ cảnh bằng "bản chính thức" mỗi module (ghim, không thì mới
nhất). Chạy cả luồng: bước 8 có thể đọc tiêu đề CỦA CHỦ ĐỀ KHÁC đã ghim tuần
trước → bài lai hai chủ đề, không lỗi nào báo. Giờ job mang `upstreamJobIds`
(các bước đã xong của chính lượt) và chúng thắng bản ghim
(`domain/modules/upstream.ts`, 5 test). Trang Quy trình cũng dùng.

### Đã gõ cửa bằng trình duyệt ở máy

Lưu → dòng crontab hiện một lần → `curl` tick ba lần trước giờ (`chua-toi-gio`)
→ sai mã 401 → "Chạy thử một bài ngay" với khoá DeepSeek **giả** (không tốn
tiền): bước 1 hỏng, tự gõ tiếp, thử lại, dừng — thẻ kể đúng: *"dừng ở bước 1:
AI provider từ chối… api key ****0000 is invalid"*. Bắt được một lỗi giao
diện: hai ô đổi liên tiếp thì ô sau đè ô trước (spread closure cũ) → cập nhật
theo hàm. Dọn khoá giả + lịch thử khỏi `local.db`.

Test: 21 đơn vị (lịch) + 5 (upstream) + **10 tích hợp chạy engine THẬT trên
SQLite** với AI giả và website giả. 299/299 · tsc · lint sạch.

### Vòng sau

- Chủ dự án: mở trang dự án halongxanh360 trên Vercel → thẻ "Lịch đăng bài tự
  động" → điền → Lưu → dán dòng crontab vào VPS (VIEC-CAN-LAM mục 15).
- Chưa làm: ảnh Drive gắn vào bài (cổng ingest chưa nhận ảnh); trình dựng
  website (sau Chủ nhật).

## 12/09/2026 — VÒNG 15 · bảng khách trống, ảnh trong thư mục con, và nghiên cứu hẹn giờ đăng

Chủ dự án gửi ba việc (ảnh khuya 11/09): khung Drive không đọc ảnh trong thư mục
con `anh-goc-chat-luong-cao`; thử form liên hệ thấy "Đã nhận" mà bảng trống;
nghiên cứu **tự động đăng bài (hẹn giờ) và tạo website**.

### Bảng khách trống — nguyên nhân thật nằm bên kho site

`docker-compose.yml` của website **không chuyển `LEAD_WEBHOOK_TOKEN` vào hộp
chứa** (`.dockerignore` loại `.env` khỏi ảnh, hộp chứa chỉ thấy biến khai trong
compose). Website gửi khách tới đây không kèm token → 401 → khách rơi về tệp
trên VPS. Sửa + phép kiểm máy bên kho site (39304d7) — chi tiết ở nhật ký kho đó.

Phía Antigravity, hai lớp chẩn đoán:

1. **063d944** — mỗi lượt website gọi tới để lại dấu vết (`lanNhanCuoi`,
   `ketQuaCuoi` trong config của `lead_sheet`); thẻ dịch ra câu chữa được; nút
   **"Gửi thử một dòng vào bảng"** (thử nửa Antigravity → Google, không cần
   website); thẻ hiện **địa chỉ đầy đủ** `https://…` để chép. Bản đầu của thẻ
   hiện đường dẫn tương đối — dán nguyên thế vào `.env` là website không gọi
   được mà vẫn báo khách "Đã nhận". Đó là một nghi phạm, giờ đã khoá.
2. **9449015** — thiếu token trước đây bị route chặn **trước** khi ghi dấu vết,
   nên thẻ sẽ nói "Chưa nhận lượt nào từ website" — sai, và dẫn chủ dự án đi
   kiểm sai chỗ. Giờ ghi `thieu-token` (giới hạn 1 lần/phút chung với
   `sai-token`). Câu cho `sai-token` không còn khuyên "lập bảng mới" trước —
   lập lại là đẻ thêm bảng. Test tích hợp 5 ca; bỏ dòng ghi → 2 ca đỏ.

### Ảnh trong thư mục con (063d944)

`lietKeAnh` giờ đi cây thư mục: **2 tầng, tối đa 25 thư mục, 200 ảnh**, cây
nhớ 5 phút. Proxy ảnh thu nhỏ kiểm cha của tệp nằm trong cây (không phải chỉ
thư mục gốc) — không mở thành cửa xem mọi ảnh trong Drive. Thẻ gom theo thư mục,
mỗi nhóm hiện 18 ô trước, "Xem tất cả N ảnh". Ảnh → bài đăng: **vẫn chưa làm**,
thẻ nói thẳng.

### Nghiên cứu tự động đăng bài — `docs/nghien-cuu-tu-dong-dang-bai.md`

Đo trên mã, không đoán:
- Hẹn **ngày** đã có (`ngayDang`, `vinhomes-publish.ts:78`), website lọc đúng.
- Luồng **"Chuỗi bài viết → đẩy thẳng sang site"** (`registry.ts:108`) đã nối
  8 bước viết + bước đăng → hàng chờ duyệt. Thiếu duy nhất: nó chạy **trong tab
  trình duyệt** (`pipeline-runner.tsx:419`). `buildInput` chỉ ~15 dòng.
- Vercel Hobby: cron **1 lần/ngày, lệch ±59 phút**, một lượt tối đa **300 giây**
  → không chạy liền 9 bước. Đề xuất: máy chạy theo lịch từng bước, VPS crontab
  gõ `/api/v1/lich/tick` mỗi 10 phút, lịch lưu trong `project_integrations`
  (loại mới, không cần migration), **giữ duyệt tay** (scaled content abuse +
  câu sai về giá/pháp lý). Trình dựng website: **không kịp Chủ nhật**.
- Soát tài liệu với mã trước khi ghi sổ bắt được 3 chỗ sai của chính tôi:
  "bốn preset" (thật: năm, và cái thứ năm là cái quan trọng nhất), "41
  component" (thật: 40), "DeepSeek rẻ nhất" (bảng mô hình xếp bốn mô hình cùng
  hạng giá 1 — câu đó không có nguồn, đã bỏ).

**Chưa dựng gì cho hẹn giờ** — chờ chủ dự án chọn bốn điều (VIEC-CAN-LAM mục 15).

259/259 test · tsc · lint sạch.

### Vòng sau

- Chủ dự án: trên VPS chạy `./trien-khai.sh` (lấy compose đã sửa) → thử form →
  mở trang dự án đọc dòng "Lượt gần nhất". Kỳ vọng: "đã ghi vào bảng" + các
  dòng "gửi bù".
- Chủ dự án trả lời mục 15 → dựng máy chạy theo lịch.
- Nửa sau của sửa IndexNow bên site (báo khi bài hẹn tới ngày) đi cùng nhịp gõ
  hằng ngày của máy chạy theo lịch.

## 11/09/2026 — VÒNG 14 · bảng khách đã lập, nút xoá dự án, và ảnh cho Drive

**Chủ dự án làm xong bước 1–5 của mục 0.** App đã In production sẵn (không có
hạn 7 ngày), `drive.readonly` đã khai, kết nối lại được "7 quyền đã cấp", bảng
khách đã lập, thư mục Drive "Ảnh Hạ Long Xanh" đã nối (đang rỗng).

### Nút xoá hẳn dự án (chủ dự án yêu cầu)

Khác "Lưu trữ". Chỉ chủ workspace. **Bắt gõ đúng tên** — ba trong năm dự án
tên gần giống nhau; máy chủ kiểm lại tên, gọi API thẳng không lách được.

⚠️ `module_jobs` có `project_id` mà **không có khoá ngoại** — bảy bảng khác tự
xoá theo nhờ cascade, riêng lịch sử chạy thì nằm lại mồ côi nếu chỉ xoá dòng dự
án. Xoá tay trong cùng giao dịch. Test tích hợp SQLite thật + làm nó đỏ (bỏ dòng
xoá jobs → test bắt được) + gõ cửa bằng trình duyệt (tạo → gõ thiếu tên nút khoá
→ đúng tên xoá → 404; API tên sai → 400).

### Ảnh cho thư mục Drive — không tải thẳng được, gom sẵn để kéo thả

Công cụ Drive của tôi chỉ nhận tệp dưới dạng base64 gõ thẳng trong lời gọi — 70
MB ảnh là hàng chục triệu ký tự, không khả thi. Token Google của Antigravity là
`drive.readonly` (và `drive.file`, không ghi được vào thư mục người dùng tạo).
Nên: gom sẵn `D:\vinhomes_ha_long_xanh\.tmp\anh-cho-drive\`, mở sẵn cửa sổ đó và
thư mục Drive, chủ dự án kéo thả.

- **60 ảnh đang dùng trên trang** ở gốc thư mục — khung Antigravity chỉ đọc ảnh
  nằm trực tiếp trong thư mục, không đọc thư mục con.
- **27 ảnh gốc chất lượng cao** trong thư mục con `anh-goc-chat-luong-cao/`.
- `danh-sach-anh.csv` — tên tệp, kích thước, **mô tả alt của trang**, có bản gốc
  hay không. 60/60 ảnh có mô tả.
- **Bỏ 6 ảnh trong danh sách cấm** (3 ảnh AI, thuỷ cung Okinawa, nhà hàng dưới
  nước, ảnh trùng) + bản gốc của ảnh thuỷ cung. Đưa chúng vào thư mục ảnh dự án
  là mời chúng quay lại bài đăng.

### Bên website cùng vòng

Khách từ trước khi có webhook đang nằm trong `.data/dang-ky.jsonl` trên VPS mà
chưa ai mở — website giờ **tự đẩy bù** sang bảng mỗi lần gửi được một khách mới
(chi tiết ở nhật ký kho site). Đã đẩy trước khi chủ dự án chạy bước 6.

254/254 test · lint sạch.

### Vòng sau

- Chủ dự án: bước 6 (dán hai dòng vào `.env` VPS + deploy), bước 7 (thử một
  khách), kéo ảnh vào Drive.
- Sau bước 7: bảng có thể hiện thêm dòng "gửi bù" — khách thật từ trước.

## 11/09/2026 — VÒNG 13 · hai quyền Google xin từ đầu, giờ mới được dùng

Chủ dự án chốt: làm tính năng cho Drive (ảnh tải lên → dùng cho bài) và Sheets
(khách liên hệ → tự điền vào bảng). Hạn: chủ nhật 13/09.

### Sheets — khách liên hệ vào thẳng bảng của chủ dự án

Trước: form website gửi `LEAD_WEBHOOK_URL` nếu có, không thì ghi `.data/dang-ky.
jsonl` trên VPS — tệp sống qua deploy nhưng không ai mở. Số điện thoại thật nằm
trong một tệp JSONL.

Giờ: trang dự án có nút "Lập bảng" → Antigravity tạo Sheet bằng token Google của
người bấm, sinh token chia sẻ → website POST tới `/api/v1/lien-he/[projectId]` →
một dòng mới. Hợp đồng hai kho tách ra `domain/lead/khach-lien-he.ts` (8 test).

**Bốn quyết định, đều vì mất khách hoặc lộ khách:**
- Schema **không** strict — website thêm trường là mọi lượt khách trả 400.
- Website: webhook hỏng thì **rơi về tệp trên VPS**, không ném lỗi. Trước đây
  hỏng webhook là khách thấy "chưa gửi được" và số điện thoại biến mất. Đích
  mới đi qua ba lớp hỏng độc lập (Antigravity, token Google, API Sheets).
- `lead_sheet` **không** vào `socialIntegrationTypes`: danh sách đó là cổng vào
  của `PUT /integrations/[type]` — biên tập viên ghi được config tuỳ ý, mà config
  này quyết định token của AI ghi và ghi vào ĐÂU.
- Lập bảng **chỉ chủ workspace** (`workspace.secrets.manage`) — bảng tạo bằng
  token của người bấm, tức khách chảy vào Drive của người bấm.

Cổng trả 401 **như nhau** cho sai token / chưa lập / dự án không có. Đã gõ cửa
thật: 5 nhánh đúng thiết kế.

### Drive — ảnh tải lên thư mục hiện ngay trong dự án

`drive.file` → `drive.readonly`. `drive.file` chỉ thấy tệp DO APP TẠO; ảnh tải
bằng app Drive trên điện thoại sẽ vô hình — thư mục hiện rỗng, không lỗi nào.
Test khoá lại để không ai "thu hẹp quyền cho an toàn".

Đường ảnh thu nhỏ đọc bằng token của người nối thư mục, nhận `fileId` từ địa
chỉ yêu cầu — nên **kiểm thư mục cha**. Bỏ bước đó là ai biết mã một tệp đều
xem được tệp đó trong Drive của chủ dự án.

**Chưa làm, và thẻ nói thẳng:** gắn ảnh vào bài đăng lên website. Cổng
`/api/ingest` chưa nhận ảnh; cần sửa hai kho + deploy. Để chủ dự án chọn có làm
trước chủ nhật không.

### Phát hiện có hạn: chế độ "Testing" làm token chết sau 7 ngày

Tài liệu Google: *"a publishing status of 'Testing' is issued a refresh token
expiring in 7 days"*. Kết nối Google cấp 09–11/09 sẽ chết ~16–18/09 nếu app còn
Testing. Chữa: Publish app → In production. Google gọi dưới-100-người là
"personal use" — không cần thẩm định, chỉ có màn cảnh báo. Chưa kiểm được chế độ
hiện tại từ đây — đã ghi thành bước 1 của mục 0 `VIEC-CAN-LAM.md`.

### ⚠️ Sự cố trong lúc làm — ghi để không lặp

Một kịch bản tạm tên `enum.py` trong `$TEMP` **che mô-đun chuẩn** của Python.
`import re` kéo nó vào thay `enum` thật, và nó CHẠY LẠI đoạn sửa cũ — chèn
`"lead_sheet"` ba lần vào hai tệp schema. Đo, gỡ về một, xoá tệp. **Từ nay:
chạy kịch bản tạm bằng `python -P`** (không cho thư mục kịch bản chen trước thư
viện chuẩn), và không đặt tên kịch bản trùng mô-đun chuẩn.

### Số đo

253/253 test (thêm 14) · lint sạch · site 13/13 · cả hai tính năng gõ cửa thật
trên máy (không có Google thật để thử lượt ghi/đọc).

### Vòng sau nên làm

- Chủ dự án làm mục 0 → lượt khách thật đầu tiên vào bảng, thư mục ảnh thật đầu
  tiên — lúc đó mới biết hai tính năng chạy với Google thật.
- Khách rơi về tệp khi webhook hỏng: chưa có cách đẩy lại vào bảng khi hết hỏng.
- Ảnh Drive → bài đăng website: chờ chủ dự án chọn.

## 11/09/2026 — VÒNG 12 · lần đầu hai khối chạm Google thật, và chúng đọc được

### Số Google trả về, 21:14

| | |
|---|---|
| Property | `sc-domain:halongxanh360.vn` |
| Clicks / hiển thị (12/08 → 08/09) | 0 / 0 — khoảng đo kết thúc **trước** ngày vào chỉ mục (09/09). Là lịch, không phải lỗi |
| Đã vào chỉ mục | **16/31** |
| Trang chủ crawl lần cuối | **20:46 11/09** — deploy xong trước 20:35, tức Google đã đọc bản tên mới trong vòng một giờ, không cần Request indexing |

**15 trang chưa vào**, hai nhóm: 11 "đã phát hiện – chưa lập chỉ mục" (Google
biết, chưa ghé), 4 "không xác định được URL" (chưa từng thấy). Trong đó **7/9
phân khu và 4/5 dòng sản phẩm** — đúng những trang nhật ký ghi là mỏng từ 09/09.

### Đo ra nguyên nhân cấu trúc, không chỉ nội dung

Đếm liên kết từ 16 trang đã vào chỉ mục tới từng trang chưa vào:

```
bốn trang trên thanh điều hướng     16/16 trang trỏ tới
mỗi trang phân khu / sản phẩm        3–4/16
```

Google xếp lịch crawl theo đúng mật độ đó. Chú thích trong chân trang đã ghi
quy tắc *"thêm một trang thì thêm luôn một dòng ở đây"* — 14 trang này dựng
SAU câu đó, không ai thêm. Thêm dải liên kết gọn (flex-wrap, `min-h-11`, không
phình chân trang điện thoại). Đo trên bản dựng: mọi trang giờ trỏ tới 14/14.
Chờ deploy.

### Hai chuyện lộ ra nhờ dữ liệu thật

- **Khối giải thích dưới bảng trống trơn.** Tôi gửi `languageCode: "vi"` nên
  Google trả câu tiếng Việt, mà mã so chuỗi tiếng Anh. Đúng kiểu lỗi chỉ lộ khi
  chạm dữ liệu thật. Đã sửa, so cả hai thứ tiếng.
- **Hai lần soi cách 7 phút cho hai tập "không xác định được" khác nhau** — ba
  trang chuyển sang "đã phát hiện" (Google vừa nạp sitemap chủ dự án nộp lại),
  hai trang đi ngược. Cả hai trạng thái đều là "chưa crawl"; ranh giới giữa
  chúng đồng bộ không đều giữa máy chủ Google. **Chỉ "đã vào chỉ mục" là mốc
  thật.** Và vì sao soi lại dù đệm 30 phút: Vercel nhiều máy, mỗi máy một đệm —
  đúng giới hạn đã ghi trong mã.

### Nhận định AI giờ thấy cả 15 trang chưa vào

`buildIndexSummary` nạp danh sách trang chưa vào kèm câu Google nói vào prompt —
chỉ phần chưa vào, không liệt kê phần đã vào (model sẽ khen chúng thay vì nói về
15 trang đang kẹt). Prompt yêu cầu: clicks và hiển thị bằng 0 thì nói thẳng là
chưa có dữ liệu, đừng suy diễn.

### Gạch được

Mục 7 (mở /analytics), mục 12 (Vercel tự deploy — UI mới lên ~4 phút sau push),
nộp lại sitemap (31/31 đã khám phá). Mục 2 giờ là "deploy dải chân trang +
llms.txt", không gấp.

239/239 · lint sạch.

### Hydration mismatch — tồn ba vòng, hoá ra không phải của `/analytics`

Đọc trọn thông báo (kịch bản soi cũ cắt ở 200 ký tự): mismatch ở thẻ `<html>` —
máy khách gắn `data-theme="light"` từ localStorage TRƯỚC khi React hydrate, máy
chủ dựng không có. Xảy ra ở MỌI trang, kể cả `/login`. Ba vòng ghi nó vào "vòng
sau" của `/analytics` vì chỉ nhìn thấy nó ở đó. **Bài học: đọc trọn thông báo
lỗi trước khi xếp nó vào đâu.** `suppressHydrationWarning` trên `<html>` — đúng
trường hợp React dành cho nó. Đo lại: "Lỗi trang: không có".

### Vòng sau nên làm

- Ngày **13/09** mở lại: khoảng đo phủ 09–10/09, lượt hiển thị đầu tiên nếu có.
- Sau deploy dải chân trang: soi lại xem 11 trang "đã phát hiện" chuyển động.
- Quyền Drive/Sheets vẫn đang xin mà không dùng — cần chủ dự án quyết: làm
  tính năng, hay bỏ hai scope khỏi màn cấp quyền.

## 11/09/2026 — VÒNG 11 · lượt gọi thật thứ hai lộ ra dữ liệu sai ba tuần, và một câu hỏi tôi né

### 403 đúng là API chưa bật — chủ dự án bật xong là thông

Ảnh Google Cloud xác nhận: trước đó API **chưa** bật. Bật xong, lượt gọi thật thứ
hai trả lời: tài khoản đang quản lý `sc-domain:halongxanh360.vn` — đúng
property, đúng loại tốt nhất.

### …và lộ ra dự án ghi website là địa chỉ xem thử từ tháng 8

`https://vinhomeshalongxanh-five.vercel.app`. Chưa ai đổi sang tên miền thật vì
mọi thứ khác vẫn chạy — ô website chỉ được đọc để nhét vào prompt hay hiện ra
màn hình, không chỗ nào dùng nó để gọi API. Chỗ duy nhất nó lộ ra là Search
Console: không bao giờ có property cho một địa chỉ xem thử. **Mã so không khớp
nên từ chối, đúng thiết kế — và nhờ vậy mới lộ.** Giao diện giờ nhận ra
`.vercel.app` / `.netlify.app` / `localhost` và chỉ thẳng vào ô cần sửa.

### Rồi chủ dự án hỏi đúng câu tôi đã né

*"Nó ghi đổi tên website trong dự án nhưng tôi có cả 5 dự án mẫu đang thử thì
biết là đổi của dự án nào."* Ba trong năm dự án cùng địa chỉ `.vercel.app`.
Màn hình lấy "dự án hoạt động đầu tiên" rồi im.

Nhật ký vòng 9 ghi rõ *"Bốn thẻ số vẫn lấy dự án hoạt động đầu tiên… chưa có ô
chọn"* vào mục vòng-sau-nên-làm. Tức là tôi **biết**, và xếp nó xuống. Cái giá:
người dùng đứng trước một chỉ dẫn không thể làm theo. **Bài học:** "chưa có ô
chọn" khi có nhiều hơn một lựa chọn không phải việc-để-sau; nó là lỗi.

Sửa: form GET `?duAn=<id>` — không JavaScript, link chia sẻ được, nút Back chạy.
Hiện cả khi chỉ có một dự án. Mọi câu chữ gọi đúng tên dự án, link thẳng tới
trang sửa. Nhận định AI cũng nhận `projectId`.

### Khối mới: Google đã lập chỉ mục trang nào

URL Inspection API — soi từng địa chỉ trong sitemap thật: vào chỉ mục chưa,
Google nói gì, crawl lần cuối lúc nào, canonical có lệch không. Trước đây câu
"Google index chưa" trả lời bằng cách mở Search Console bấm từng địa chỉ rồi
chụp màn hình — 31 địa chỉ là 31 lần bấm, nên không ai làm.

Ba quyết định trong tầng thuần, đều có test:
- **Bị chặn xét TRƯỚC verdict.** Trang bị robots chặn cũng mang `FAIL`; xếp theo
  verdict trước là nó rơi vào "chưa vào" — đúng về kết quả, sai về việc cần làm.
- **Canonical lệch chỉ so khi cả hai có giá trị.** Trang mới chưa có
  `googleCanonical`; so với rỗng là báo động giả cho mọi trang mới.
- **Một địa chỉ lỗi không làm hỏng cả bảng.**

Dòng *"Trang chủ: Google crawl lần cuối <lúc>"* là câu trả lời cụ thể nhất sau
khi đổi tên site: Google đọc bản mới chưa.

Hạn mức: 2.000 lượt/ngày mỗi property, 600/phút (Google, "Usage limits"). 31
địa chỉ, 5 luồng song song, đệm 30 phút — còn xa. Suspense **riêng**: soi mất
10–20 giây, không được kéo bốn thẻ số chờ theo.

### Bên kho site cùng vòng

`llms.txt` mở đầu bằng `# Vinhomes Global Gate Hạ Long` — tệp viết riêng cho AI
mà cùng lỗi tên. Quy ước llmstxt.org: H1 là tên site. Đã sửa cùng ba việc tồn
từ vòng 6 (link `[tên](url)`, mốc ngày giờ VN). `kiem-ten-site` thêm chỗ thứ 5.

Chủ dự án đã deploy, `bao-bing` gửi 31 địa chỉ, Bing nhận 202. GBP để sau;
hướng dẫn đã viết (`HUONG-DAN-GOOGLE-BUSINESS.md`), điểm chính: tên hồ sơ phải
`[Sàn]: [Tên]` vì video xác minh cần giấy tờ khớp tên.

### Số đo

239/239 test (thêm 11) · lint sạch · mở bằng trình duyệt: ba khối dựng đúng,
`?duAn=` lạ không 500.

### Vòng sau nên làm

- **Khối lập chỉ mục chưa chạm Google thật** — chưa có token trên máy này. Lần
  chủ dự án mở `/analytics` sau khi sửa website dự án là lần đầu.
- Ba dự án cùng địa chỉ `.vercel.app` — chủ dự án cần chọn MỘT làm thật, đổi
  website, và cân nhắc lưu trữ hai cái kia. Đã ghi vào `VIEC-CAN-LAM.md`.
- Hydration mismatch trên `/analytics` vẫn còn (có từ trước vòng 8).

## 11/09/2026 — VÒNG 10 · lượt gọi Google thật đầu tiên, và một mã 403 có ba nghĩa

### 403 sau khi đã kết nối lại — vì "kết nối lại" không phải việc cần làm

Chủ dự án mở `/analytics` trên bản Vercel mới: **lượt gọi Search Console thật
đầu tiên**. Trả 403. Giao diện hiện "tài khoản không có quyền đọc property này"
và gợi ý kết nối lại. Kết nối lại — vẫn 403.

Huy hiệu xanh là thật (token đủ scope, vì mã kiểm scope TRƯỚC khi gọi). 403
*sau khi* có quyền gần như chắc chắn là chuyện khác: **API Search Console chưa
được bật trong dự án Google Cloud.** Quyền OAuth và API là hai công tắc riêng —
"Data Access đã lưu đủ 6 quyền" (mục ✅ ngày 09/09) là công tắc thứ nhất.

Google gói lý do trong thân phản hồi, `error.errors[0].reason`, và với trường
hợp này còn nhét sẵn **đường link bật API mang project ID** vào `error.message`.
Mã vòng 8 đọc thân đó rồi… ghi vào log Vercel và ném ra đúng ba chữ "HTTP 403".
Lý do thật và cách sửa nằm ở nơi chủ dự án không đọc; giao diện thì gợi ý việc
duy nhất không sửa được gì.

**Ba lý do 403 ở API này, ba việc khác nhau** — giờ giao diện nói đúng tên:

| `reason` | Nghĩa | Việc |
|---|---|---|
| `accessNotConfigured` | API chưa bật trong Cloud project | Bấm link bật, chờ 1–2 phút |
| `forbidden` | Tài khoản không có quyền trên property | Kết nối bằng đúng tài khoản |
| `insufficientPermissions` | Token thiếu scope | Cấp lại quyền |

Trạng thái `api-chua-bat` có nút riêng — link lấy từ chính thân phản hồi. Nút
"kết nối lại" KHÔNG hiện trong trạng thái đó, vì bấm bao nhiêu lần cũng vẫn 403.

⚠️ **Chưa xác nhận đây là nguyên nhân thật.** Tôi đoán từ triệu chứng, không từ
log. Bản mới sẽ hiện đúng `reason` Google trả — nếu là thứ khác, sẽ biết ngay và
không ai phải đi bật một API đã bật.

### Phần đọc lý do tách ra domain

`docLyDoGoogle(than)` nằm ở `domain/seo/search-console.ts`, test bằng thân lỗi
**thật** của Google (rút gọn). Lớp `LoiGoogle` ở tệp `.server` chỉ bọc nó.

### Bài học

Một mã HTTP không phải một lý do. Ghi thân phản hồi vào log rồi trả ra giao diện
mỗi con số là biến một câu trả lời rõ ràng thành một câu đố — và người giải đố
là người ít thông tin nhất.

228/228 test (thêm 3) · lint sạch.

### Chuyện bên kho site cùng ngày

Tra "halongxanh360" không ra trang: site tự xưng là dự án của Vinhomes ở cả bốn
chỗ Google đọc tên site. Chi tiết trong `NHAT-KY.md` bên kho halongxanh360, vòng
10. Việc chủ dự án: `VIEC-CAN-LAM.md` mục 7b.

## 10/09/2026 — VÒNG 9 · làm Search Console thành thứ dùng được

Vòng 8 nối được API. Vòng này làm cho nó đáng mở.

### Đã mở trang bằng trình duyệt thật — việc vòng 8 ghi là "còn nợ"

`HTTP 200 · dựng xong sau 1025 ms · không lỗi trang.` Trạng thái "chưa kết nối"
hiện đúng cả sáu câu chữ. Đây là thứ typecheck không trả lời được, và vòng 8 đã
ghi vào mục "vòng sau nên làm" thay vì tự nhận là xong.

⚠️ Playwright **chưa cài trình duyệt** trên máy này — nghĩa là `npm run
audit-giao-dien` của kho cũng đang không chạy được. Đã `npx playwright install
chromium`. Nếu phiên sau gặp lại lỗi "Executable doesn't exist" thì đó là chuyện
cũ, chạy lại lệnh đó.

**Còn một cảnh báo chưa xử:** hydration mismatch trên `/analytics`. Nó có TỪ
TRƯỚC khi tôi sửa (thấy ở lần chạy đầu tiên, trước cả refactor Suspense), nên
không phải do vòng này. Chưa lần ra nguồn — ghi lại để không ai tưởng đó là hậu
quả của bản mới.

### Cố vấn AI tự xưng "SEO + GEO" mà chỉ nhìn thấy số lần chạy module

Dòng chữ dưới nút bấm đã hứa sẵn từ trước: *"Sẽ mở rộng sang dữ liệu xếp hạng
GSC khi kết nối."* Nhưng dữ liệu duy nhất nó có là `module_jobs`. Từ đó thì lời
khuyên hay nhất nó đưa được cũng chỉ là "chạy thêm module" — **một câu về công
cụ, trong khi người dùng cần câu về thứ hạng.**

Giờ nạp cả truy vấn, trang, vị trí vào. Hai ràng buộc đi kèm, và cái thứ hai
quan trọng hơn: cấm bịa số không có trong dữ liệu, và **khi CHƯA kết nối thì nói
thẳng với model rằng nó không có số thứ hạng nào** — không nói thì nó sẽ suy đoán
rất trôi chảy về những thứ hạng không tồn tại.

### Một lời hứa trên giao diện là một cái bẫy trí nhớ

Câu "Sẽ mở rộng sang… khi kết nối" nằm đó bao lâu rồi không ai biết. Nó đã thành
sự thật hôm nay — nhưng nếu tôi không tình cờ đọc lại đúng dòng đó thì nó còn nằm
ở thì tương lai thêm nhiều vòng nữa.

**Quy ước rút ra:** câu chữ hứa hẹn trên giao diện phải đi kèm một chú thích
trong mã nói rõ ai làm và bao giờ, hoặc đừng viết. Đã đổi sang thì hiện tại và
ghi chú lý do ngay cạnh.

### Gỡ bảng "Được AI trích dẫn (GEO)" — nó không bao giờ có dữ liệu

Bảng đó hứa theo dõi nội dung được ChatGPT / Perplexity / AI Overviews nhắc tới,
bên dưới một ô trống. Tra ba nguồn:

- **Search Console gộp** lượt hiển thị trong AI Overviews vào tổng chung, không
  có chiều nào lọc riêng.
- **ChatGPT và Perplexity** không phát API nào cho chủ trang.
- **`log-bot.mjs`** bên kho halongxanh360 nghe như bản ghi lượt bot — nhưng đọc
  mã thì nó **GIẢ LÀM bot** để kiểm trang có phục vụ nội dung không. Nó không ghi
  lượt truy cập thật của ai cả.

Nên đó đúng là "tấm biển đội lốt tính năng" mà chú thích đầu `page.tsx` cảnh báo.
Người dùng nhìn ô trống rồi chờ nó đầy lên, và nó sẽ không bao giờ đầy. Thay bằng
lời nói thẳng vì sao không có, cộng thứ đo được thật ngay bên trên.

### Ba cải tiến còn lại

- **Suspense.** Bốn lượt gọi GSC, mỗi lượt tối đa 20 giây, trước đây `await`
  thẳng trong component trang → Google chậm là trắng cả trang, kể cả biểu đồ hoạt
  động nội bộ đọc từ cơ sở dữ liệu của chính mình.
- **Bảng truy vấn.** Top trang cho biết cái gì đang chạy được; top truy vấn cho
  biết **nên viết gì tiếp**. Nhãn "đuôi dài" (≥7 chữ) — và đã ghi rõ trong mã
  rằng đếm chữ theo khoảng trắng là phép **xấp xỉ** với tiếng Việt, vì tiếng Việt
  viết rời từng âm tiết còn ngưỡng gốc đo trên tiếng Anh.
- **Bộ nhớ đệm 30 phút.** Chỉ nhớ kết quả THÀNH CÔNG — nhớ cả lỗi thì người dùng
  bấm kết nối lại xong vẫn đọc y nguyên câu báo lỗi cũ trong nửa tiếng, rồi kết
  luận việc kết nối lại không ăn thua.

### ⚠️ Suýt tự tạo lại đúng lỗi mình vừa đi sửa

Viết xong `xoaDemHieuQua()` rồi **không cắm nó vào đâu cả**. Đúng kiểu
`RIS_VHGG_PUBLISH` — hàm tồn tại, đăng ký đàng hoàng, không có đường nào chạm
tới. Lint không bắt được vì nó được `export`.

Đã nối vào callback OAuth. Kịch bản nó cứu: đổi sang tài khoản Google khác mà vẫn
thấy số của tài khoản cũ — sai thật, và sai một cách rất khó nghi ngờ.

### Số đo

225/225 test (thêm 5) · lint sạch · typecheck sạch · trang mở được bằng trình
duyệt thật.

### Vòng sau nên làm

- **Chưa có lượt gọi Google THẬT nào.** Máy này chưa có kết nối OAuth nào trong
  `oauth_connections`, nên mọi nhánh sau `trangThai: "ok"` — cộng số, chọn
  property, bảng truy vấn — mới chỉ chạy qua test tự dựng. Cần chủ dự án mở
  `/analytics` trên bản thật.
- Bốn thẻ số vẫn lấy **dự án hoạt động đầu tiên**. Đã hiện chú "đang xem 1 trong
  N dự án" khi có nhiều hơn một, nhưng chưa có ô chọn.
- Quyền Drive và Sheets vẫn đang xin mà chưa ai gọi.
- Hydration mismatch trên `/analytics` (có từ trước vòng 8).

## 10/09/2026 — VÒNG 8

### Quyền Google được cất vào kho từ đầu, mà không dòng mã nào đọc ra

Chủ dự án bấm "Cấp thêm quyền", huy hiệu `/analytics` chuyển xanh, và tôi đi kiểm
xem số liệu có chảy vào chưa. **Không có gì chảy vào cả, và không thể có.**

Bốn thẻ số Search Console trên trang đó viết cứng ngay trong JSX:

```
[analytics/page.tsx:172]  value="—"  sub="cần kết nối"
```

Không đọc từ đâu. Khối hướng dẫn "Bấm nút bên dưới, chọn tài khoản Google" cũng
hiện vĩnh viễn — nằm ngay dưới huy hiệu xanh "Đã kết nối", hai câu trên cùng một
màn hình nói ngược nhau, và câu sai là câu to hơn.

Tra cả kho: `searchconsole|webmasters|searchanalytics` khớp **đúng 3 dòng, cả 3
nằm trong tệp khai báo quyền**. `completeOAuth` mã hoá rồi cất token vào
`oauth_connections`, và chỗ duy nhất đọc lại là chính nó — chỉ để giữ
`refreshToken` cũ khi kết nối lần nữa. Không Drive, không Sheets, không Search
Console. **Không có cả cơ chế làm mới token** (`grant_type=refresh_token` không
xuất hiện ở đâu).

⚠️ Chỗ đau nhất: chú thích ở ĐẦU chính tệp đó đã cảnh báo đúng lỗi này cho phần
bên trên — *"một nút không bao giờ bật thì không phải nút, nó là một tấm biển"* —
rồi phần dưới lặp lại y nguyên với bốn thẻ số. **Người viết ra bài học đó vẫn mắc
lại nó cách vài chục dòng.** Ghi lại để nhớ rằng viết ra một nguyên tắc không
bằng có một phép kiểm.

**Đã dựng phần còn thiếu** — bốn lớp, tách ra để test được phần đáng test:
`google-token.server.ts` (lấy token, làm mới, và nhận ra `invalid_grant` để đánh
dấu kết nối đã chết thay vì để giao diện xanh mãi) · `domain/seo/search-console.ts`
(thuần tính toán) · `lib/seo/search-console.server.ts` (gọi API, trả **sáu** trạng
thái) · `page.tsx`.

**Bẫy tính toán đã cài test để khoá lại:** vị trí trung bình phải tính theo TRỌNG
SỐ hiển thị. Một trang 1 lượt ở vị trí 1 và một trang 999 lượt ở vị trí 90 ra
**89,9** — trung bình cộng ra 45,5, nghe hợp lý nên không ai nghi. Cùng loại lỗi
với CTR: trung bình hai CTR (100% và 0%) ra 50%, còn CTR thật là 0,1%.

### Ba mục trong VIEC-CAN-LAM.md hoá ra đã xong — kiểm mới biết

Tệp bàn giao ghi "redeploy VPS" là việc gấp nhất cả tệp. **Sai.** Đo trang thật:
tiêu đề trang chủ đã là bản vòng 7, `sitemap.xml` 31 địa chỉ · **0 `lastmod`** (bản
vòng 6), `FAQPage` chỉ còn ở trang chủ, ba ảnh AI đã biến khỏi `/tien-ich`. Ba
dấu vết từ ba commit khác nhau đều khớp.

**Bài học lặp lại lần thứ hai:** ngày 09/09 một báo cáo viết tay đã bảo chủ dự án
đi làm ba việc đã xong. Hôm nay tệp bàn giao của CHÍNH TÔI làm đúng như vậy. Trạng
thái ghi trên giấy hỏng nhanh hơn người ta tưởng — **gõ cửa trang thật trước khi
giao việc cho ai.**

### Tuyến IndexNow đầu tiên chạy đúng, và lấy mất trang 404 của cả site

Bản đầu dựng tuyến động `src/app/[khoaIndexNow]/route.ts` đọc khoá từ biến môi
trường. Thử: tệp khoá trả 200, khoá sai trả 404. Nhìn thì đạt.

Nhưng tuyến động **một đoạn ở GỐC** bắt luôn mọi địa chỉ lạ. Đo trên bản dựng
thật:

```
/khong-ton-tai/abc   (hai đoạn, không bị bắt)   404 · 40.708 byte HTML
/khong-ton-tai-dau   (một đoạn, bị bắt)         404 ·      0 byte
```

Mọi địa chỉ gõ sai một đoạn — `/du-a`, `/gia`, `/tien-ic` — nhận một trang TRẮNG.
`notFound()` không cứu được: tài liệu Next 16 ghi rõ nó *"serves a 404 to the
caller"*, tức 404 trần chứ không dựng giao diện 404.

**Đây là lỗi tôi suýt giữ lại**, vì cách sai đó chạy đúng ở đúng thứ tôi đi thử.
Chỉ lộ ra khi thử một thứ mình KHÔNG định làm.

Thay bằng tệp tĩnh trong `public/`. Khoá IndexNow vốn không phải bí mật — cả cơ
chế của nó là "tệp này đọc được công khai trên tên miền". Giấu vào biến môi trường
không thêm an toàn nào mà tạo hai nguồn sự thật.

### Hai việc "cần mắt người" — phiên này xem được, và cả hai đều ra kết luận

- **Hai ảnh nghi trùng: đúng là một ảnh.** Khác đúng một điểm — `vbm-hoan-thien-02`
  còn nguyên dải chữ *"(*) Thông tin hình ảnh chỉ mang tính chất minh hoạ"*, bản
  kia đã cắt theo quy ước `CAT_CHU_CHAN`. Và alt của nó ghi *"Dãy nhà HOÀN THIỆN
  tại Vịnh Bình Minh"* — giới thiệu một phối cảnh như công trình đã xây xong, ngay
  trên trang giá trị tài sản. **Chính dòng chữ in trên mặt ảnh đã nói ngược lại.**
- **`giai-tri-thuy-cung` là bể Kuroshio, thuỷ cung Churaumi ở Okinawa** — ba con
  cá nhám voi trong một bể, khung hình được chụp nhiều nhất thế giới. Việt Nam
  không nơi nào nuôi được cá nhám voi. Không phải "chưa xác minh" nữa.

### Bốn lỗi tồn từ vòng 6, và một cái trong đó chạy mãi

Cái đáng sợ nhất không phải `while` không trần, mà `if (!poll.ok) continue;` ngay
trong nó: phiên hết hạn trả 401 → vòng cứ 2,5 giây gõ cửa một lần, **mãi mãi**, và
người dùng không thấy một chữ nào. Đường này gặp thường xuyên hơn đường "job kẹt"
rất nhiều.

Zalo: `recipient: { target: {} }` rỗng. Ba câu trong cùng một hàm nói ba việc khác
nhau — mô tả module bảo "tạo bài viết", chú thích bảo "broadcast", mã gọi
`/message/cs` là cửa nhắn tin 1–1. Không cái nào khớp cái nào.

Module 11 sinh JSON-LD không qua bước kiểm nào — mà đó là module DUY NHẤT sinh ra
thứ được dán thẳng vào `<head>` trang thật. Đã thêm `validJsonLd`. Cố ý không kiểm
sâu schema.org: mỗi cảnh báo sai là một lượt gọi lại model, tức tiền thật.

### Số đo cuối vòng

| | Trước vòng 8 | Sau |
|---|---|---|
| Test Antigravity | 199 | **220** |
| Phép kiểm halongxanh360 | 10/10 | **11/11** |
| Lint cả hai kho | site đỏ 2 cảnh báo | **cả hai sạch** |

Cổng lint kho site đang đỏ vì hai tệp nháp trong `.tmp/` — `.gitignore` bỏ qua thư
mục đó nhưng `globalIgnores` của eslint ghi đè danh sách mặc định nên không bỏ.
Một cổng đỏ vì lý do không liên quan là cổng người ta **tắt**, không phải sửa.

### Vòng sau nên làm

- `/analytics` mới chưa được nhìn bằng mắt trên trình duyệt — mới chỉ typecheck,
  lint và test. Cần mở thật.
- Bốn thẻ số lấy dự án hoạt động ĐẦU TIÊN. Có hai dự án trở lên thì cần ô chọn.
- `layAccessTokenGoogle` đã có nhưng Drive/Sheets vẫn chưa ai gọi — hai quyền đó
  vẫn đang xin mà không dùng.

## 09/09/2026

### Vòng lặp dựng web ĐÃ CHẠY ĐƯỢC THẬT (09/09) — `8d92690`

Làm phần rủi ro nhất trước mọi thứ khác. Ba con số đo được, dùng để quyết định
thiết kế:

```
  npm install       ~8 phút lần đầu · 0.0s các lần sau (giữ node_modules)
  tsc + next build  7–11 giây
  next dev lên      2,9–3,7 giây
```

Nghĩa là vòng sửa-xem mất **vài giây**, không phải vài phút. Cảm giác "sửa là
thấy ngay" giữ được. `node_modules` của một dự án Next.js là **382 MB** — con số
này xác nhận `/tmp` 500 MB của Vercel là vừa đủ chật, đúng như đã dự đoán.

**Ba lỗi đã vấp, cả ba đều âm thầm — chú thích trong `moi-truong-may.ts` giữ
nguyên lý do, đừng xoá:**

1. `kill()` trên Windows với `shell: true` chỉ giết `cmd.exe`, để lại `next dev`
   là CHÁU còn sống và giữ cổng. Kịch bản chạy xong hết các bước rồi **treo** —
   nhìn từ ngoài không phân biệt được với "đang chạy dở".
2. Vá bằng `taskkill /T` **vẫn không ăn**, vì `cmd.exe` đã thoát trước nên cây
   tiến trình đứt. Đo thật: còn ba tiến trình Node sống sau khi xong. Cách chữa
   đúng không phải giết khéo hơn mà là **đừng đẻ ra cây** — gọi thẳng
   `node <tệp.js>`, khi đó pid chính là tiến trình cần giết.
3. Không bắt `stdout` của dev server nên khi nó không lên chỉ báo "không lên sau
   120 giây". Thực ra Next đang báo rõ nguyên nhân (một tiến trình dev khác giữ
   cùng thư mục `.next`) nhưng lời báo đó rơi vào hư không.

**Khuôn mẫu đã trích:** 41 component từ halongxanh360 →
`src/data/khuon-mau-halongxanh360.json`. 19/41 có chú thích giải thích VÌ SAO,
13/41 có khai báo props. Đọc bằng trình biên dịch TypeScript chứ không bằng
regex — regex sẽ chạy đúng trên 35 tệp rồi âm thầm bỏ sót 5 tệp.

**Phát hiện phụ:** Next.js 16 tự ghi ra `AGENTS.md` và `CLAUDE.md` khi cài. Đó là
nguồn gốc `AGENTS.md` trong cả hai kho, và nghĩa là mọi dự án sinh ra sẽ tự mang
theo lời cảnh báo "This is NOT the Next.js you know".

### Trình dựng website — ba quyết định đã chốt (09/09)

1. **Công cụ nội bộ**, chỉ 2 người dùng → bỏ hẳn gói tháng, hạn mức, đa người thuê.
   Toàn bộ phần tính toán quy mô ở `nghien-cuu-luu-tru-va-xem-truoc.md` mục 4 giữ
   lại để tham khảo nhưng **không phải làm**.
2. **Chạy được cả trên Vercel lẫn trên máy.**
3. **Trang sinh ra dùng Next.js + Tailwind** như halongxanh360.

Quyết định 3 làm việc xem trước khó hẳn lên, và đây là ràng buộc cứng đã xác minh:
**Vercel KHÔNG chạy được `npm install` + `next build` trong hàm** — hệ thống tệp
chỉ đọc trừ `/tmp` 500 MB, hàm tối đa 60 giây trên Hobby. Không tối ưu được, phải
đi đường khác.

Lời giải: một giao diện `MoiTruongDung`, hai bản hiện thực — tiến trình con khi
chạy trên máy (localhost thật, HMR, miễn phí), Vercel Sandbox khi chạy trên Vercel
(Hobby cho 5 giờ CPU/tháng ≈ 60 phiên xem trước, chạy được `npm run dev`).

Chi tiết: `docs/nghien-cuu-xem-truoc-va-skills.md`.

**Phát hiện đáng giá nhất về skills:** shadcn MCP cho model **tra kho component
thật** thay vì nhớ — cùng một bệnh với việc mô hình nhớ sai năm hiện tại, cùng một
thuốc. Và **nguồn bổ trợ tốt nhất không nằm trong 11 nguồn**: chính kho
halongxanh360 có 40 component đã chạy production, đúng ngành, đúng tiếng, đã qua
kiểm duyệt của chủ dự án.

### VÒNG 7 (10/09) — nghiên cứu GEO/SEO, và bàn giao phiên

Chủ dự án đổi sang phiên mới để gửi ảnh được. Đã lập `BAN-GIAO-PHIEN.md` (+ PDF)
để phiên mới bắt kịp trong 5 phút.

**Ba kết luận nghiên cứu đáng nhớ** (chi tiết ở `KE-HOACH-LEN-TIM-KIEM.md` bên
kho halongxanh360):

1. **"GEO" chủ yếu vẫn là SEO tốt.** Tổng hợp 54 nghiên cứu: thứ hạng tìm kiếm
   9,4/10, JSON-LD chỉ 5,6, **llms.txt 2,0 — thấp nhất trong 23 yếu tố**.
2. **Bất động sản là ngành AI Overviews xuất hiện ít nhất** (4,48–5,8%), và người
   dùng chỉ bấm link trong đó 1% số lần.
3. **FAQ schema bị dữ liệu bác bỏ** — nhóm dùng nhiều nhất thua 10 lần.

⚠️ **Tự hiệu chỉnh, ghi lại để không tự lừa mình:** khối `DuLieuQuyCan` tôi thêm
ở vòng 6 nằm ở mức **trung bình** về tác động, không cao như tôi tưởng lúc bắt
tay. Phần đáng giá của nó không phải bản thân JSON-LD (5,6/10) mà là số liệu cụ
thể có mốc thời gian (8,3/10). Bản vá `FAQPage` vẫn đúng nhưng vì lý do **tuân
thủ chính sách**, không phải vì thứ hạng.

**Việc có tác động cao nhất lại là thứ nhỏ nhất:** tên miền `halongxanh360.vn` mà
0/17 tiêu đề có chữ "Hạ Long Xanh". Đã sửa — "Vinhomes" 2/17 → 17/17.

**Bốn việc mới cho chủ dự án** đã vào `VIEC-CAN-LAM.md` (giờ 17 mục): nộp Bing
Webmaster (Bing không tìm thấy trang kể cả khi tra tên thương hiệu, mà Bing cấp
dữ liệu cho ChatGPT Search), lập Zalo OA, Google Business Profile kèm cảnh báo
Luật KDBĐS 2023 Điều 61, và gửi số chứng chỉ hành nghề.

**Dọn:** xoá một tệp rỗng tên `html` ở gốc kho — do một lệnh chuyển hướng lạc của
tôi sinh ra.

### Vì sao gửi ảnh bị API từ chối (10/09) — đã tìm ra, đừng điều tra lại

**Triệu chứng:** từ giữa phiên trở đi, mọi ảnh đều bị từ chối kèm thông báo
*"At least one of the image dimensions exceed max allowed size for many-image
requests: 2000 pixels"*. Chủ dự án nói bình thường không bị.

**Thông báo lỗi đó gây hiểu nhầm, và tôi đã mắc bẫy ba lần** — thu ảnh xuống
1200px, rồi 900px, rồi 760px, vẫn bị. Thí nghiệm quyết định: tạo một PNG
**120×60, nặng 192 byte** — vẫn bị từ chối với đúng thông báo đó. Một tấm ảnh
120 pixel không thể "vượt 2000 pixel".

**Lời giải thích khớp mọi quan sát:**

Quy định của API là: một yêu cầu chứa **trên 20 ảnh** thì MỖI ảnh phải ≤ 2000px
cạnh dài (dưới 20 ảnh thì giới hạn nới tới 8000px). Hội thoại này đã tích **401
khối ảnh**. Và trong số đã nạp từ trước có những tấm **2560px** (ảnh phối cảnh
đọc ở vòng audit, và ảnh chụp màn hình chủ dự án gửi).

Nghĩa là ngưỡng 20 ảnh bị vượt → luật ≤2000px kích hoạt cho **cả yêu cầu** →
những ảnh 2560px đã nằm sẵn trong lịch sử vi phạm → **mọi ảnh mới đều bị từ
chối bất kể kích thước của chính nó**.

Đầu phiên ảnh gửi bình thường vì lúc đó chưa quá 20 ảnh. Không phải lỗi máy chủ,
không phải lỗi tệp ảnh.

**Cách xử:**
- Cần gửi ảnh thì **mở hội thoại mới** — lịch sử sạch, ngưỡng đặt lại.
- Trong phiên dài, giữ mọi ảnh **dưới 2000px** ngay từ đầu thì ngưỡng không bao
  giờ bị kích hoạt. `scripts/thu-nho-anh.mjs` bên kho halongxanh360 giờ mặc định
  1200px và ép `deviceScaleFactor: 1` — đủ an toàn.
- Hệ quả còn treo: hai ảnh nghi trùng ở mục 12 của `VIEC-CAN-LAM.md` vẫn cần mắt
  người, vì tôi không xem được trong phiên này.

### VÒNG 6 (10/09) — chia tác tử, và ba lỗi chúng tìm ra

Chủ dự án gửi một bản "Báo cáo dự án" do trợ lý khác soạn và bảo chia tác tử.
Chạy ba tác tử song song: audit module Antigravity, audit GEO trang thật, tra
skills. Tôi kiểm lại từng phát hiện trước khi sửa — không sửa theo lời kể.

#### Bản báo cáo kia SAI bốn chỗ, ba chỗ nguy hiểm
Nó bảo `llms.txt` "chưa làm", `robots.txt` và `sitemap.xml` "không xác nhận được"
— **cả ba đang chạy thật, HTTP 200.** Làm theo là đi làm lại việc đã xong. Và
"122 test" trong khi thật ra 198. Đã ghi đính chính vào `VIEC-CAN-LAM.md`.

#### Đã sửa trong kho này
1. **Đăng bài HAI LẦN.** Luồng `article_publish` đã kết thúc bằng bước đăng, mà
   `pipeline-runner` lại cộng thêm bước đăng nữa. Idempotency không cứu được vì
   mỗi lượt sinh `randomUUID()` mới. **Hàng chờ duyệt của trang thật nhận hai bài
   trùng mỗi lần chạy trọn gói** — và điều kiện xảy ra rất dễ gặp: chỉ cần chọn
   đúng luồng đó và dự án nối đúng một nơi đăng (nên tự chọn sẵn). Không cần ai
   bấm nhầm.
2. **`registeredModuleKeys` thiếu 2 module** (`siteScanModule`, `vinhomesPublishModule`)
   trong khi kho gọi `registerModuleDefinition` 19 lần. Mảng này không dùng lúc
   chạy nên **không có gì hỏng** — chỉ mọi chỗ ĐẾM module là đếm hụt. Chính bộ
   báo cáo tự sinh của tôi báo 17. Một con số sai trên giấy thì không ai phát
   hiện được bằng cách dùng thử. Đã thêm test khoá lại.

#### Bộ sinh báo cáo `npm run bao-cao`
Chữa gốc chuyện "báo cáo viết tay rồi cũng cũ": đếm lại từ mã nguồn và gõ cửa
trang thật mỗi lần chạy. Nó **tự phơi ra bốn lỗi đo của chính nó** ngay lần đầu:
bắt chữ "warning" trong đầu ra npm (mà dòng `--max-warnings=0` có sẵn chữ đó);
đếm module cả ngoài mảng đăng ký; đếm ký tự thay vì byte (tiếng Việt lệch ~20%);
và lấy lần khớp ĐẦU của "9/9 phép kiểm" — vốn là dòng của một phép kiểm con, chứ
không phải dòng tổng kết.

#### Việc phải chuyển cho chủ dự án (đã vào `VIEC-CAN-LAM.md`)
- **Migration 0004 nặng hơn tài liệu mô tả rất nhiều.** Tài liệu gọi nó là tính
  năng "ghim kết quả". Thực tế `postgres-schema.ts` khai `pinnedAt` và
  `neon-module-job-repository` gọi `.select()` trần ở 6 chỗ → Drizzle liệt kê mọi
  cột, gồm `pinned_at`. **Thiếu cột thì MỌI thao tác đọc/ghi `module_jobs` trên
  Neon đều lỗi** — tạo job, poll, nối luồng, trang kết quả. Không phải tính năng
  phụ, là điều kiện sống của cả engine.
- **`.env.local` có `VINHOMES_INGEST_TOKEN` và `OPENAI_API_KEY` mỗi khoá hai lần,
  hai giá trị khác nhau.** dotenv lấy giá trị cuối. Tôi không mở tệp đó.

#### Chưa sửa, ghi lại để vòng sau làm
- **Module 15 (Zalo) không đăng được kể cả có token**: `recipient: { target: {} }`
  rỗng, mà endpoint `/message/cs` bắt buộc `user_id`. Khẳng định "chỉ cần token"
  là sai — cần sửa mã.
- **Module 11 sinh JSON-LD không qua bước kiểm nào** — không khai `validate:`. Mã
  schema dán vào `<head>` của khách có thể sai cú pháp mà không ai biết.
- Vòng poll trong `pipeline-runner` không có trần lặp.
- `pipelines/page.tsx` nhúng cứng tên module đăng → đổi tên là cả trang 500.

#### Skills đáng thêm (tra bởi tác tử, chưa làm)
`@adobe/structured-data-validator` (Apache-2.0, miễn phí) cắm vào `validate:` của
module 11 — bịt đúng lỗ trên. `SiteOne Crawler` (MIT, một binary) quét cả site,
xuất JSON, dùng được cho cả chốt kiểm chứng trang sinh ra. `textlint` (MIT) biến
tiêu chuẩn "cắt chữ thừa" từ tài liệu người đọc thành chốt máy chạy.
**Không tìm được gì đáng dùng** cho: nguồn dữ liệu bất động sản mở Việt Nam, và
bộ dò văn bản AI tiếng Việt (mọi phương pháp đều trượt với Claude/GPT-4o/DeepSeek).

### VÒNG 5 — bộ chuyển markdown→PDF, và một lỗi im lặng kiểu Windows

Chủ dự án cần một tệp PDF gom mọi việc cần họ làm. Viết `scripts/md-sang-pdf.mjs`
(tự dựng thay vì thêm thư viện markdown — kho chỉ dùng vài cú pháp).

**⚠️ Bản đầu HỎNG NẶNG mà nhìn không ra.** PDF vẫn in ra, đúng tên tệp, đủ chữ,
đúng số trang — nhưng **không một tiêu đề hay bảng nào**, tất cả thành `<p>`.

Nguyên nhân: tệp trên Windows lưu bằng **CRLF**. Tách dòng bằng ký tự xuống dòng
thường để lại ký tự "về đầu dòng" ở cuối mỗi dòng, và trong JavaScript **dấu chấm
trong biểu thức chính quy không khớp ký tự đó** — nên mọi biểu thức kết thúc bằng
neo cuối dòng đều trượt.

**Phát hiện được vì ĐẾM phần tử dựng ra rồi đối chiếu markdown gốc**: 6 dấu `##`
→ 0 thẻ `h2`. Nhìn lướt thì không thấy. Đã đưa phép đối chiếu đó **vào chính bộ
chuyển** — lệch thì nó dừng, không in ra tệp sai.

Lỗi thứ hai cùng loại: 8 dấu `**` lọt nguyên vào PDF, vì định dạng đậm **vắt qua
hai dòng** mà bộ chuyển xử lý từng dòng. Đã gộp đoạn trước khi định dạng.

**Và một bài học về công cụ, không về mã:** cũng chính CRLF làm mọi phép thay
chuỗi NHIỀU DÒNG của tôi trượt trong phiên này. Khi sửa tệp trên Windows: sửa
theo dòng, hoặc chuẩn hoá `

` trước khi so.

**Kèm:** phát hiện màn hình 2× làm ảnh chụp ra gấp đôi kích thước đặt — đây là lý
do thật khiến tôi không xem được ảnh ở vòng 2. Đã ép `deviceScaleFactor: 1` trong
`thu-nho-anh.mjs` bên kho halongxanh360.

**Sản phẩm:** `VIEC-CAN-LAM.md` + `VIEC-CAN-LAM.pdf` — 11 mục, xếp theo mức chặn
(🔴 chặn · 🟡 cần · ⚪ quyết định · 👀 cần mắt người).

### VÒNG 3 tự chủ — audit Antigravity (09/09)

**Cổng:** 198/198 test đạt (34 tệp), lint 0 cảnh báo, typecheck sạch.

**Tìm ra và đã vá:**

1. **Mã `dung-web` vừa viết chưa có test nào** — kể cả chốt chặn đường dẫn thoát
   thư mục, thứ liên quan trực tiếp tới an toàn. Đã thêm 5 ca.

2. **⚠️ VÀ VIẾT TEST LÀM LỘ RA MỘT LỖI TRONG CHÍNH CHỐT CHẶN ĐÓ.** Bản đầu so
   bằng `dich.startsWith(resolve(thuMuc))` — `startsWith` so tiền tố CHUỖI, nên
   thư mục `du-an-2` khớp nhầm với `du-an-22`, và một dự án ghi đè được lên dự án
   khác chỉ vì tên nó là tiền tố. **Lỗi này không lộ ra khi thử tay** — nó cần
   đúng hai tên dự án trong đó tên này là tiền tố của tên kia. Đã đổi sang
   `relative()` + `isAbsolute()`, và giữ lại một ca test dựng đúng tình huống đó.

3. **`quyenTuDongHoaConThieu` chưa có test.** Đã thêm 4 ca, trong đó một ca dựng
   lại đúng lỗi thật hôm nay: token 5 quyền, giao diện báo xanh, Search Console
   trả 403.

4. **Sáu script không đăng ký trong `package.json`** — cùng loại lỗi với kho
   halongxanh360. Đã đăng ký 5; `module-rubrics.ts` là thư viện được script khác
   nhập, không phải lệnh chạy.

**Vòng sau nên làm:** dựng `npm run kiem` tự tìm cho kho này như đã làm bên
halongxanh360, để không phải đăng ký tay nữa.

### 11 nguồn chủ dự án gửi — ĐÃ KHÔI PHỤC, đừng hỏi lại (09/09)

Chủ dự án gửi 11 nguồn ở một đoạn hội thoại về sau bị nén mất. Khôi phục từ bản
ghi `69e0234b-….jsonl` dòng 23133. Chép ra đây để không mất lần nữa:

1. https://github.com/mattpocock/skills — định dạng SKILL.md
2. https://claude.com/blog/the-ai-native-sdlc-playbook — **giá trị nhất**
3. https://github.com/donnemartin/system-design-primer
4. https://github.com/tt-a1i/archify — mẫu xác thực nguyên tử
5. https://horizonx.so/ — thư viện UI, **trả phí $24,99–99,99/tháng**
6. https://uiverse.io/ — component CSS mã nguồn mở
7. https://github.com/msitarzewski/agency-agents — 230+ vai trò tác tử
8. https://github.com/nextlevelbuilder/ui-ux-pro-max-skill — **dùng được ngay**
9. https://github.com/ChromeDevTools/chrome-devtools-mcp — **chốt kiểm chứng**
10. https://shaders.com/ — hiệu ứng nền
11. https://contentcore.xyz/ — tạo ảnh/video, **trả phí $9,99/tháng**

Phân tích đầy đủ: `docs/nghien-cuu-dung-website.md`.

**Kết luận lớn nhất, và nó không đến từ 11 nguồn mà từ chính mã kho này:**
Antigravity ĐÃ LÀ một bộ điều phối đa tác tử. Bảy trong chín mảnh cần thiết đã có
sẵn và đang chạy cho luồng viết bài. Thiếu đúng hai: kiểu đầu ra dạng cây tệp
(hiện là một chuỗi), và một module kiểm chứng chạy thật (`tsc` + `next build` +
mở bằng chrome-devtools-mcp). Đây là việc vài tuần, không phải vài tháng.

### Đã làm
- `ad4f9e8` — đối chiếu quyền OAuth đã cấp với quyền cần, gọi tên cái thiếu.
  Trước đó đếm scope, mà đếm không cho biết thiếu cái nào.
- `625b329` — nút "Kết nối Search Console" thành nút thật (trước là `<span>` chết,
  luôn ghi "(cần cấu hình)" kể cả khi đã cấu hình xong).
- Bỏ qua `.tmp/**` trong eslint — một tệp nháp đang làm đỏ cổng lint của cả kho.

### Đã chứng minh
- `npm run lint` sạch (0 cảnh báo) · `npx tsc --noEmit` sạch.
- **Trang Cài đặt và trang Analytics đọc cùng một hàm** `getOAuthProviderStatuses()`,
  cùng hai biến `GOOGLE_OAUTH_CLIENT_ID`/`SECRET`. Cài đặt xanh được nghĩa là hai
  biến đó **đã có trên Vercel** — không cần thêm biến môi trường nào.
- **Nguyên nhân "không thấy nút" KHÔNG phải lỗi mã.** Dự án Vercel chưa từng nối
  với GitHub; nó được tải tay lên. Mọi commit nằm im ở GitHub. Chủ dự án đã nối
  `PCBoiz/SEO_AI` ngày 09/09.
- **Google Cloud → Data Access đã lưu đủ 6 quyền** (đã xem ảnh xác nhận):
  `openid`, `userinfo.email`, `userinfo.profile`, `drive.file`, `spreadsheets`
  (sensitive), `webmasters.readonly`.

### Chủ dự án cần làm
- **Vercel → Deployments → Redeploy một lần.** Nối Git xong KHÔNG tự dựng lại
  các commit đã đẩy trước lúc nối. Từ lần sau mới tự động thật.
- Sau khi deploy: vào `/settings` bấm **"Cấp thêm quyền"**. Token hiện tại chỉ có
  5 quyền, cấp trước khi `webmasters.readonly` được thêm vào — Google không tự
  nới token cũ. Xong thì huy hiệu ở `/analytics` phải chuyển xanh "Đã kết nối".
- **Thu hồi khoá OpenAI `sk-proj-77fD…`** đã lộ trong hội thoại (đã dùng 5 lần).

### Đang chặn
- **Trình dựng website đa tác tử**: chủ dự án đã chọn hướng "sinh mã đầy đủ bằng
  nhiều tác tử", đang chờ chị gửi các repos/skills/agents tham khảo.
- **Nghiên cứu từ khoá**: chờ CSV Keyword Planner.

### Quy ước đã chốt
- Bí mật: chủ dự án tự ghi vào `.env.local` (đã gitignore), script đọc từ đó.
  **Không bao giờ yêu cầu dán khoá vào hội thoại, không bao giờ `cat` tệp đó.**
- Mô hình không có đồng hồ. Lệnh cấm "KHÔNG bịa số" không sửa được năm sai —
  phải **đưa ngày vào lời nhắc** (`dongHomNay()` trong `src/domain/modules/seo-geo.ts`).
  Đã chứng minh: "…mới nhất 2024" → "…mới nhất 2026".
- Mốc ngày UTC rơi vào 07:00 giờ Việt Nam. Mọi phép so ngày phải dùng
  `Asia/Ho_Chi_Minh`, nếu không hai lần chạy cùng một ngày làm việc bị tính là
  hai ngày khác nhau — và sai âm thầm.
