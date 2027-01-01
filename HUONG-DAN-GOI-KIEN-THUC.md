# Hướng dẫn gói kiến thức — DzamLab

Mục `content/kien-thuc/` chia theo **nhóm ứng dụng xét nghiệm**. Mỗi nhóm là một **gói** độc lập (flow cytometry, sau này giải phẫu bệnh, hóa sinh, miễn dịch…).

## Cấu trúc một gói

```
content/kien-thuc/<goi>/
  index.md                    trang gói: phạm vi, lối vào giáo trình, danh sách bài chuyên đề
  <bai-chuyen-de>.md          bài lẻ, theo HUONG-DAN-VIET.md và templates/kien-thuc.md
  giao-trinh/                 (nếu có) giáo trình nhiều chương
    index.md                  trang giáo trình: giới thiệu, lộ trình đọc
    1-<ten-phan>/index.md     mỗi phần là một thư mục; số đầu tên quyết định thứ tự
    1-<ten-phan>/chuong-01.md
    2-<ten-phan>/…
    assets/                   CSS/JS riêng của giáo trình (nếu có phần tương tác)
```

- **Thứ tự đọc**: cây mục lục xếp các mục có tên bắt đầu bằng số theo số đó (cấu hình `sortFn` của explorer trong `quartz.config.yaml`); mục khác xếp theo tiêu đề. Đặt tên thư mục phần là `1-…`, `2-…` để giữ đúng thứ tự.
- **Tiêu đề chương**: `"<số chương> · <tên chương>"`, ví dụ `"05 · Kaluza C toàn tập"`.
- Đã xuất bản thì không đổi tên file/thư mục (đổi tên làm hỏng liên kết).
- Thêm gói mới: tạo thư mục, viết `index.md` của gói, thêm một dòng vào bảng "Các gói hiện có" trong `content/kien-thuc/index.md`. Thêm một dòng vào `GOI` trong `quartz/components/dzamlab/site.ts` và một hình nền trong suốt `quartz/static/hinh/<slug gói>.webp` để gói hiện trên menu và trang chủ (thiếu hai việc này gói vẫn đọc được, chỉ không có thẻ riêng); màu nền thẻ đặt trong `quartz/styles/dzamlab.scss`.

## Giáo trình có phần tương tác (hình vẽ, trắc nghiệm, tra thuật ngữ)

Giáo trình Flow được viết trước dưới dạng HTML có JavaScript. Để giữ nguyên tính năng:

1. Văn xuôi được chuyển sang Markdown; hình, bảng, khung học tập, trắc nghiệm giữ dạng HTML trong file `.md`.
2. Script của giáo trình nằm trong `giao-trinh/assets/`. Mỗi chương nạp chúng ở cuối trang.
3. Các trang trong gói cần **tải trang đầy đủ** (không chuyển trang kiểu SPA) để script chạy lại. Việc này do `quartz/static/goi-kien-thuc.js` đảm nhận (được nạp từ `quartz/components/Head.tsx`). **Gói tương tác mới phải thêm đường dẫn gốc vào danh sách `GOI` trong file đó.** Gói chỉ có Markdown thuần thì không cần.

### Cập nhật giáo trình Flow từ bản HTML gốc

Bản gốc nằm trên OneDrive: `A. Tài liệu/2. Tài liệu UD xét nghiệm/1. FLOWCYTOMETRY/GiaoTrinh-Flow/`. Khi bản gốc thay đổi, chạy lại bộ chuyển đổi (ghi đè toàn bộ thư mục giáo trình):

```bash
pip install beautifulsoup4 lxml markdownify
python3 tools/giao-trinh-flow/convert.py <thư mục GiaoTrinh-Flow> .
python3 tools/giao-trinh-flow/assets.py  <thư mục GiaoTrinh-Flow> .
npx quartz build
```

- `convert.py`: chuyển `index.html`, `chXX.html` thành Markdown; đổi liên kết `chXX.html#muc` sang URL trên site; viết lại đoạn mở đầu của các chương trong bảng `LEAD`; sửa các câu nói về giao diện cũ trong bảng `TEXT_FIX`.
- `assets.py`: chép JS/CSS, vá các chỗ phụ thuộc tên file, thẻ `<main>`, phím tắt và chế độ sáng/tối; giới hạn CSS vào trang của gói.
- Thêm chương mới vào giáo trình gốc thì khai báo nó trong `PARTS` của `convert.py`.

Không sửa tay các file trong `content/kien-thuc/flow-cytometry/giao-trinh/` — lần chuyển đổi sau sẽ ghi đè. Sửa nội dung ở bản HTML gốc rồi chạy lại.

### Giáo trình Tin sinh lâm sàng (nội dung cần đăng nhập)

Bản gốc nằm trên OneDrive, thư mục `GiaoTrinh-TinSinh` (cạnh thư mục giáo trình Flow). Khác giáo trình Flow, nội dung chương **không** để dạng đọc được trong repo:

- Mỗi trang chương trên site chỉ có tiêu đề, mô tả ngắn và khung đăng nhập. Thân chương và dữ liệu tra cứu (thuật ngữ, mục) được mã hóa AES-256-GCM, lưu ở `content/kien-thuc/tin-sinh/giao-trinh/assets/nd/*.json`.
- Khóa giải mã nằm trong bảng Supabase `giao_trinh_khoa` (project dzamlab-thi-truong, dòng `goi = 'tin-sinh'`). Chính sách RLS chỉ cho email có trong bảng `nguoi_duyet` đọc khóa, nên đăng nhập email giống mục Theo dõi thị trường. Muốn cho thêm người xem: thêm email vào `nguoi_duyet` (lưu ý bảng này cũng cấp quyền duyệt tin thị trường).
- Khóa không bao giờ ghi vào repo. Khi cập nhật, lấy khóa từ Supabase ra một file tạm ngoài repo rồi chạy:

```bash
pip install cryptography beautifulsoup4 lxml
GT_KEY_FILE=<file khóa> python3 tools/giao-trinh-tin-sinh/build_site.py <thư mục GiaoTrinh-TinSinh> .
npx quartz build
```

- Đổi khóa (ví dụ khi thu hồi quyền một người đã từng xem): tạo khóa mới, cập nhật dòng trong `giao_trinh_khoa`, chạy lại bộ chuyển đổi với khóa mới.
- Không sửa tay các file trong `content/kien-thuc/tin-sinh/giao-trinh/`; lần chuyển đổi sau sẽ ghi đè.

### Các khóa học quản lý (nội dung cần đăng nhập)

Tám giáo trình `ke-toan-quan-tri`, `cost-of-quality`, `kiem-soat-noi-bo`, `cong-ty-dich-vu`, `bpm`, `tu-van-quan-ly`, `tai-chinh-doanh-nghiep`, `private-equity` đăng cùng cách với giáo trình Tin sinh: nội dung mã hóa trong `giao-trinh/assets/nd/`, khóa giải mã ở bảng Supabase `giao_trinh_khoa` (mỗi khóa học một dòng, cột `goi` là tên ở trên), người xem là email trong `nguoi_duyet`. File Excel đi kèm cũng được mã hóa và giải mã khi bấm tải.

Bản gốc nằm trên OneDrive, cạnh giáo trình Flow và Tin sinh: `3. KE TOAN QUAN TRI/GiaoTrinh-KeToanQuanTri`, `4. COST OF QUALITY/GiaoTrinh-CostOfQuality`, `5. KIEM SOAT NOI BO/GiaoTrinh-KiemSoatNoiBo`, `6. QUAN TRI CONG TY DICH VU/GiaoTrinh-CongTyDichVu`, `7. QUAN TRI QUY TRINH BPM/GiaoTrinh-BPM`, `8. TU VAN QUAN LY/GiaoTrinh-TuVanQuanLy`, `9. TAI CHINH DOANH NGHIEP/GiaoTrinh-TaiChinhDoanhNghiep`, `10. PRIVATE EQUITY/GiaoTrinh-PrivateEquity`. Khi bản gốc thay đổi, lấy khóa từ Supabase ra một file tạm ngoài repo rồi chạy:

```bash
pip install cryptography beautifulsoup4 lxml
GT_KEY_FILE=<file khóa> python3 tools/giao-trinh-khoa-hoc/build_site.py <khóa học> <thư mục GiaoTrinh-...> .
npx quartz build
```

- Bộ chuyển đổi tự đổi link giữa các khóa (bản gốc trỏ theo thư mục OneDrive) sang đường dẫn trên site, và sửa các câu nói về bản để trên máy (bảng `TEXT_FIX`).
- Trang có tên không phải số thuần (`ch0A`, `chT1`…) khai báo trong bảng `THUC_HANH` (bảng `TRANG_RIENG` sinh ra từ đó).
- Chương không đổi thì file mã hóa giữ nguyên, nên PR chỉ hiện các chương đã sửa.
- Thêm khóa học mới: tạo khóa 32 byte (base64) và thêm một dòng vào `giao_trinh_khoa`; khai báo trong `KHOA`, `CUOI`, `FOLDER` của `build_site.py`; thêm đường dẫn vào `GOI` trong `quartz/static/goi-kien-thuc.js`; viết `index.md` của gói; làm thêm phần menu và trang chủ (dòng `GOI` trong `site.ts`, hình, màu thẻ) như ở mục "Cấu trúc một gói".
- Không sửa tay các file trong `giao-trinh/`; lần chuyển đổi sau sẽ ghi đè.
