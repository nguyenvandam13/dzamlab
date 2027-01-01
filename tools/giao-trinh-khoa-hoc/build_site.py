"""Đưa các khóa học quản lý (HTML) lên dzamlab.org, nội dung được mã hóa.

Cùng cách với giáo trình Tin sinh: trang trên site chỉ có tiêu đề, mô tả và khung đăng nhập;
thân chương, dữ liệu tra cứu và file Excel đi kèm được mã hóa AES-256-GCM trong assets/nd/.
Khóa giải mã nằm ở bảng Supabase giao_trinh_khoa (project dzamlab-thi-truong), mỗi khóa học một dòng,
chỉ người có email trong bảng nguoi_duyet đọc được (RLS).

Cách dùng (khóa không bao giờ ghi vào repo):
  pip install cryptography beautifulsoup4 lxml
  GT_KEY_FILE=<file khóa> python3 tools/giao-trinh-khoa-hoc/build_site.py <khóa học> <thư mục GiaoTrinh-...> .
<khóa học> là một trong: ke-toan-quan-tri, cost-of-quality, kiem-soat-noi-bo, cong-ty-dich-vu,
bpm, tu-van-quan-ly, tai-chinh-doanh-nghiep, private-equity.
Chạy lại khi bản gốc thay đổi: thư mục giao-trinh/ của khóa được ghi đè. Không sửa tay các file sinh ra.
"""
import base64, datetime, glob, json, os, re, shutil, sys
from bs4 import BeautifulSoup
from cryptography.exceptions import InvalidTag
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

HERE = os.path.dirname(os.path.abspath(__file__))
SB_URL = "https://wvghavdszqdmaafsbmia.supabase.co"
SB_KEY = "sb_publishable_mv6eOpmhEliAEW1RkoYXiA_YZOAT-Jc"

# Các phần của mỗi khóa: (thư mục, mô tả). Tên phần và số chương lấy từ data.js; thứ tự phải khớp.
KHOA = {
    "ke-toan-quan-tri": {
        "desc": "Giáo trình tự học kế toán quản trị cho công ty nhập khẩu, thương mại thiết bị xét nghiệm: giá vốn, máy đặt, định giá và dự thầu, đưa dòng hàng mới ra thị trường, dự toán và kiểm soát (cần đăng nhập).",
        "parts": [
            ("1-nen-tang", "Kế toán quản trị giúp gì ở công ty thiết bị y tế, đọc báo cáo tài chính, phân loại và ước lượng chi phí."),
            ("2-gia-thanh", "Giá vốn nhập kho, chi phí kỹ thuật, chi phí phục vụ khách, công nợ và tỷ giá, máy đặt, cách khách hàng tính giá thành."),
            ("3-gia-va-quyet-dinh", "Hòa vốn, định giá và chiết khấu, giá dự thầu, bán hay đặt máy, quyết định ngắn hạn, thẩm định đầu tư."),
            ("4-ky-thuat-moi", "Hồ sơ ra mắt dòng hàng mới, đáy dòng tiền, rủi ro, kịch bản và mốc dừng."),
            ("5-ke-hoach-kiem-soat", "Dự toán năm, phân tích chênh lệch, tồn kho hàng nhập khẩu, trung tâm trách nhiệm, chỉ số và báo cáo."),
            ("6-thuc-hanh-tra-cuu", "Dự án cuối khóa, khung pháp lý, từ điển thuật ngữ, ngân hàng câu hỏi và tài liệu."),
        ],
    },
    "cost-of-quality": {
        "desc": "Giáo trình tự học chi phí chất lượng (Cost of Quality) cho công ty phân phối thiết bị y tế: bốn ngăn chi phí, đo bằng tiền, tìm chỗ mất tiền, quyết định và triển khai (cần đăng nhập).",
        "parts": [
            ("1-nen-tang", "Chi phí chất lượng là gì, bốn ngăn chi phí, các mô hình, mức chất lượng nên chọn, chi phí ẩn."),
            ("2-do-bang-tien", "Lập sổ chi phí chất lượng, đo từng ngăn, rủi ro và chi phí kỳ vọng, chỉ số và chuẩn hóa."),
            ("3-cho-tien-mat", "Đặt hàng và nhập khẩu, nội kiểm, kho lạnh và giao hàng, máy tại khách hàng, con người."),
            ("4-ky-thuat-moi", "Đưa NGS vào phòng của khách, nghiệm thu và thẩm định, đưa chất lượng vào giá bán và hồ sơ thầu."),
            ("5-quyet-dinh-trien-khai", "Hồ sơ đầu tư, chọn việc và kiểm chứng, báo cáo cho lãnh đạo, chương trình 12 tháng, bốn ca thật."),
            ("6-thuc-hanh-tra-cuu", "Dự án cuối khóa, khung pháp lý, từ điển thuật ngữ, ngân hàng câu hỏi và tài liệu."),
        ],
    },
    "kiem-soat-noi-bo": {
        "desc": "Giáo trình tự học kiểm soát nội bộ và quản trị rủi ro cho công ty nhập khẩu, phân phối thiết bị y tế: COSO, ba tuyến, đo rủi ro bằng tiền, kiểm soát từng chu trình (cần đăng nhập).",
        "parts": [
            ("1-nen-tang", "Kiểm soát nội bộ, khung COSO, khẩu vị rủi ro, ba tuyến, vì sao kiểm soát thất bại."),
            ("2-tim-va-do-rui-ro", "Sổ rủi ro, ma trận rủi ro, đo rủi ro bằng tiền, xử lý rủi ro và chỉ số cảnh báo."),
            ("3-thiet-ke-kiem-tra", "Các loại chốt kiểm soát, tách vai và phân quyền, lưu đồ, kiểm tra kiểm soát."),
            ("4-tung-chu-trinh", "Mua hàng nhập khẩu, kho và chuỗi lạnh, doanh thu, máy đặt và đại lý, phần mềm, dữ liệu, liên tục hoạt động."),
            ("5-ky-thuat-moi-giam-sat", "Đưa NGS vào phân phối, xung đột lợi ích và đấu thầu, kiểm toán nội bộ, báo cáo rủi ro, bốn ca thật."),
            ("6-thuc-hanh-tra-cuu", "Dự án cuối khóa, khung pháp lý, từ điển thuật ngữ, ngân hàng câu hỏi và tài liệu."),
        ],
    },
    "cong-ty-dich-vu": {
        "desc": "Giáo trình tự học quản trị công ty dịch vụ chuyên nghiệp cho khối dịch vụ của công ty nhập khẩu, phân phối thiết bị xét nghiệm: kinh tế học dịch vụ, tổ chức, tư vấn, vận hành, tài sản tri thức và AI (cần đăng nhập).",
        "parts": [
            ("0-phan-nen", "Tiền và tổ chức, giải thích từ đầu cho người làm kỹ thuật. Bỏ qua được nếu đã quen báo cáo tài chính và quy trình."),
            ("1-kinh-te-hoc", "Ba loại việc, đòn bẩy chuyên môn, công thức lợi nhuận, định giá dịch vụ, mô hình Deloitte và BCG."),
            ("2-to-chuc", "Thiết kế tổ chức, ma trận, quyền quyết định, điều phối nguồn lực, con đường nghề nghiệp, lương thưởng."),
            ("3-phuong-phap-tu-van", "Đặt đúng vấn đề, hiểu khách cần gì, thiết kế dịch vụ, viết đề xuất và phạm vi, xung đột lợi ích."),
            ("4-van-hanh-tai-chinh", "Cam kết dịch vụ và công suất, dự án giá cố định, lợi nhuận theo khách hàng, phí nội bộ, bảng chỉ số."),
            ("5-tri-thuc-ai", "Biến kinh nghiệm thành tài sản, đào tạo và chứng nhận, dùng AI trong dịch vụ."),
            ("6-chien-luoc", "Chiến lược dịch vụ, dự án cuối khóa, tra cứu và ngân hàng câu hỏi."),
        ],
    },
    "bpm": {
        "desc": "Giáo trình tự học quản trị quy trình (BPM) cho công ty nhập khẩu, phân phối thiết bị y tế: vẽ, đo, tìm nguyên nhân, thiết kế lại và giữ một quy trình (cần đăng nhập).",
        "parts": [
            ("0-phan-nen", "Đọc một quy trình bằng mắt người phòng xét nghiệm và bốn con số để đo nó."),
            ("1-nen-tang", "BPM là gì, bản đồ quy trình, chọn việc làm trước, chủ quy trình qua hai công ty."),
            ("2-nhin-thay-quy-trinh", "Tìm ra quy trình đang thật sự chạy, vẽ bằng BPMN, bảng quyết định, SOP và biểu mẫu."),
            ("3-do-va-phan-tich", "Thời gian chờ, nút cổ chai, chi phí, tìm nguyên nhân, khai phá quy trình, bảng đo."),
            ("4-thiet-ke-lai", "Các cách sửa quy trình, chốt kiểm soát, tự động hóa và AI, chọn phần mềm, hồ sơ đầu tư, đưa vào chạy thật."),
            ("5-nam-quy-trinh", "Đơn hàng tới tiền, dự báo tới kho, sửa máy, lắp đặt và nghiệm thu, khiếu nại và thu hồi."),
            ("6-lam-lau-dai", "Chương trình nhiều năm, bốn ca thật, dự án cuối khóa, tra cứu và ngân hàng câu hỏi."),
        ],
    },
    "tu-van-quan-ly": {
        "desc": "Giáo trình tự học tư vấn quản lý cho người chuyên kỹ thuật ở công ty nhập khẩu, phân phối thiết bị y tế: đặt câu hỏi, chẻ vấn đề, tìm bằng chứng, khuyến nghị và triển khai (cần đăng nhập).",
        "parts": [
            ("0-phan-nen", "Cách nghĩ của nghề tư vấn qua việc sửa máy, và bốn phép tính tiền dùng mỗi ngày."),
            ("1-nghe-va-hop-dong", "Nhà tư vấn bán gì, xung đột lợi ích, buổi gặp đầu, viết câu hỏi, đề xuất và hợp đồng."),
            ("2-che-van-de", "Cây vấn đề, giả thuyết, khung phân tích, kế hoạch phân tích, ước lượng khi chưa có số."),
            ("3-tim-bang-chung", "Xin dữ liệu, phỏng vấn, quan sát và khảo sát, phân tích, mô hình tài chính, dùng AI."),
            ("4-khuyen-nghi", "Tổng hợp, kim tự tháp, slide và biểu đồ, chọn phương án, trình bày trước lãnh đạo."),
            ("5-lam-cho-xay-ra", "Quản lý dự án, các bên liên quan, tình huống khó, thử nhỏ và chuyển giao, đo kết quả."),
            ("6-ca-day-du-hoc-tiep", "Hai ca đầy đủ, nhóm tư vấn nội bộ, tra cứu và ngân hàng câu hỏi."),
        ],
    },
    "tai-chinh-doanh-nghiep": {
        "desc": "Giáo trình tự học tài chính doanh nghiệp cho người chuyên kỹ thuật ở công ty nhập khẩu, phân phối thiết bị y tế: đọc báo cáo, dự báo tiền, giá của vốn, thẩm định và định giá (cần đăng nhập).",
        "parts": [
            ("0-phan-nen", "Công ty nhìn như một cỗ máy, và mười phép tính dùng cả khóa."),
            ("1-doc-bao-cao", "Ba quyết định tài chính, ba báo cáo, chỉ số, cây sinh lời và chất lượng lợi nhuận."),
            ("2-tien", "Vốn lưu động, dự báo tiền 13 tuần, vay ngân hàng và nguồn khác, tỷ giá, mô hình năm năm."),
            ("3-gia-cua-von", "Giá của thời gian và rủi ro, chi phí vốn, thẩm định dự án, mức vay, cổ tức và góp vốn."),
            ("4-dinh-gia", "Giá trị và giá, chiết khấu dòng tiền, so sánh, tiền vào túi chủ, khi tài chính xấu đi."),
            ("5-dung-o-cong-ty", "Nói chuyện với giám đốc tài chính, chất lượng và kỹ thuật chạm tài chính ở đâu, khung thuế và pháp lý."),
            ("6-hoc-tiep-tra-cuu", "Đối chiếu với các chương trình lớn, từ điển, lịch học và ngân hàng câu hỏi."),
        ],
    },
    "private-equity": {
        "desc": "Giáo trình tự học về quỹ mua công ty (private equity), nhìn từ một công ty nhập khẩu, phân phối thiết bị y tế: quỹ vận hành ra sao, thẩm tra, định giá, vay để mua, nâng giá trị và thoái vốn (cần đăng nhập).",
        "parts": [
            ("0-phan-nen", "Mua, sửa, bán lại: hình ảnh gần nhất của nghề quỹ, và mười phép tính phải biết."),
            ("1-quy-hoat-dong", "Private equity là gì, người góp và người quản tiền, phí và chia lãi, đời quỹ, sân chơi ở Việt Nam."),
            ("2-tim-hieu-cong-ty", "Luận điểm đầu tư, các bước của thương vụ, thẩm tra thương mại, tài chính, pháp lý và vận hành."),
            ("3-dinh-gia-vay-mua", "Định giá đi ngược, LBO trên giấy, nguồn tiền, sức chịu nợ, mô hình đầy đủ, vay để mua ở Việt Nam."),
            ("4-chot-giao-dich", "Cấu trúc giá, hợp đồng mua bán, quyền của quỹ, gói cổ phần cho ban điều hành."),
            ("5-nang-gia-tri", "Một trăm ngày đầu, kế hoạch nâng giá trị, ba mỏ tiền, mua gộp, hội đồng và báo cáo tháng."),
            ("6-thoai-von", "Các lối ra, chạy cuộc bán, và khi quỹ làm hại."),
            ("7-dung-tra-cuu", "Khi công ty bạn được quỹ mua, học tiếp, từ điển và ngân hàng câu hỏi."),
        ],
    },
}
# Số chương cuối của từng phần (0: phần không có chương đánh số), dùng để đổi link sang chương của khóa khác mà không cần bản gốc khóa đó.
CUOI = {
    "ke-toan-quan-tri": (4, 11, 17, 20, 25, 29),
    "cost-of-quality": (5, 12, 17, 20, 25, 29),
    "kiem-soat-noi-bo": (5, 9, 13, 20, 25, 29),
    "cong-ty-dich-vu": (0, 6, 12, 17, 22, 25, 29),
    "bpm": (0, 4, 10, 16, 22, 27, 32),
    "tu-van-quan-ly": (0, 5, 10, 16, 21, 26, 31),
    "tai-chinh-doanh-nghiep": (0, 7, 14, 21, 28, 31, 34),
    "private-equity": (0, 5, 10, 17, 21, 26, 29, 33),
}
# Khóa có phần nền (0A, 0B) và buổi thực hành: số phần chứa từng buổi T1, T2…
THUC_HANH = {
    "cong-ty-dich-vu": (1, 2, 3, 4, 5, 6),
    "bpm": (1, 2, 3, 4, 5),
    "tu-van-quan-ly": (1, 2, 3, 4, 5),
    "tai-chinh-doanh-nghiep": (1, 2, 3, 4, 5),
    "private-equity": (1, 2, 3, 4, 6),
}
# Trang có tên không phải số thuần: (khóa, trang) -> (đường dẫn trong giao-trinh/, số ghi trên tiêu đề)
TRANG_RIENG = {(g, f"ch0{x}"): (f"0-phan-nen/chuong-0{x.lower()}", f"0{x}") for g in THUC_HANH for x in "AB"}
TRANG_RIENG |= {(g, f"chT{i}"): (f"{KHOA[g]['parts'][k][0]}/thuc-hanh-{i}", f"Thực hành {i}")
                for g, ks in THUC_HANH.items() for i, k in enumerate(ks, 1)}
# Thư mục trên OneDrive -> khóa học
FOLDER = {"GiaoTrinh-KeToanQuanTri": "ke-toan-quan-tri", "GiaoTrinh-CostOfQuality": "cost-of-quality", "GiaoTrinh-KiemSoatNoiBo": "kiem-soat-noi-bo",
          "GiaoTrinh-CongTyDichVu": "cong-ty-dich-vu", "GiaoTrinh-BPM": "bpm", "GiaoTrinh-TuVanQuanLy": "tu-van-quan-ly",
          "GiaoTrinh-TaiChinhDoanhNghiep": "tai-chinh-doanh-nghiep", "GiaoTrinh-PrivateEquity": "private-equity"}

# Câu nói về bản để trên máy, đổi cho đúng khi đọc trên site: (khóa, trang, câu gốc, câu mới)
TIM = "Mục lục các chương ở cây bên trái trang (trên điện thoại: nút menu). Ô tìm ở đầu mỗi chương (phím <code>/</code>)"
TIM_CU = "Mục lục bên trái luôn hiện. Ô tìm kiếm (phím <code>/</code> hoặc <code>Ctrl</code>+<code>K</code>)"
TEXT_FIX = [
    ("ke-toan-quan-tri", "index", "Mục lục bên trái luôn hiện, kèm các mục của chương đang đọc. Ô tìm kiếm ở đầu mục lục (phím <code>/</code> hoặc <code>Ctrl</code>+<code>K</code>)", TIM),
    ("ke-toan-quan-tri", "index", "nằm cùng thư mục.", "(bấm vào tên file để tải)."),
    ("cost-of-quality", "index", " Liên kết mở được khi hai thư mục khóa học nằm cạnh nhau trong cùng thư mục cha, đúng như trên OneDrive.", ""),
    ("cost-of-quality", "index", TIM_CU, TIM),
    ("cost-of-quality", "index", "nằm cùng thư mục:", "(bấm vào tên file để tải):"),
    ("cost-of-quality", "ch26", "nằm cùng folder.", "(bấm vào tên file để tải)."),
    ("kiem-soat-noi-bo", "index", TIM_CU, TIM),
    ("kiem-soat-noi-bo", "index", "nằm cùng thư mục:", "(bấm vào tên file để tải):"),
    ("kiem-soat-noi-bo", "ch26", "cùng thư mục với giáo trình:", "bấm vào tên file để tải:"),
    ("cong-ty-dich-vu", "index", TIM_CU, TIM),
    ("cong-ty-dich-vu", "index", "nằm cùng thư mục:", "(bấm vào tên file để tải):"),
    ("bpm", "index", TIM_CU, TIM),
    ("bpm", "index", "</code> cùng thư mục ", "</code> (bấm vào tên file để tải) "),
    ("tu-van-quan-ly", "index", TIM_CU, TIM),
    ("tu-van-quan-ly", "index", "</code> cùng thư mục ", "</code> (bấm vào tên file để tải) "),
    ("tai-chinh-doanh-nghiep", "index", TIM_CU, TIM),
    ("tai-chinh-doanh-nghiep", "index", "</code> cùng thư mục ", "</code> (bấm vào tên file để tải) "),
    ("private-equity", "index", TIM_CU, TIM),
    ("private-equity", "index", "</code> cùng thư mục ", "</code> (bấm vào tên file để tải) "),
]
# Mô tả chương hiện công khai: không gắn tên một doanh nghiệp đang bị điều tra, chưa có phán quyết. (khóa, chương): (câu gốc, câu mới)
MO_TA_CONG_KHAI = {
    ("kiem-soat-noi-bo", "25"): ("Henry Schein và vụ Việt Mỹ:", "Henry Schein và một vụ đang điều tra ở Việt Nam:"),
}


def yq(s):
    return json.dumps(s, ensure_ascii=False)


def base(goi):
    return f"/kien-thuc/{goi}/giao-trinh"


def url(goi, page):
    """'index', 'chNN' hoặc trang trong TRANG_RIENG -> đường dẫn trên site."""
    if page == "index":
        return base(goi) + "/"
    if (goi, page) in TRANG_RIENG:
        return f"{base(goi)}/{TRANG_RIENG[goi, page][0]}"
    n = int(page[2:])
    k = next(i for i, c in enumerate(CUOI[goi]) if n <= c)
    return f"{base(goi)}/{KHOA[goi]['parts'][k][0]}/chuong-{n:02d}"


def fix_links(goi, h, files):
    def one(m):
        href = m[1]
        x = re.fullmatch(r"(?:\.\./\.\./[^/]+/([^/]+)/)?(index|ch\w\w)\.html(#.*)?", href)
        if x:
            return f'href="{url(FOLDER[x[1]] if x[1] else goi, x[2])}{x[3] or ""}"'
        if href in files:
            return f'href="#" data-tai="{href}"'
        assert href.startswith(("http://", "https://", "#")), ("link lạ", href)
        return m[0]
    h = re.sub(r'href="([^"]*)"', one, h)
    for f in files:
        h = h.replace(f"<code>{f}</code>", f'<a href="#" data-tai="{f}">{f}</a>')
    return h


def main_html(path):
    m = BeautifulSoup(open(path, encoding="utf8").read(), "lxml").find("main")
    h1 = m.find("header", class_="chap").find("h1")
    title = h1.get_text(" ", strip=True)
    h1.decompose()
    return title, m.decode_contents()


def stub(goi, page, title, desc, chuong=None, cuoi=""):
    b = base(goi)
    fm = ["---", f"title: {yq(title)}", f"description: {yq(desc)}", f"tags: [{goi}, giao-trinh-{goi}]",
          "trang-thai: 🌳 hoàn thiện", f"cap-nhat: {datetime.date.today()}"]
    if chuong:
        fm.append(f"chuong: {yq(chuong)}")
    return "\n".join(fm) + f"""
---

<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Literata:opsz,wght@7..72,500;7..72,700&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap">
<link rel="stylesheet" href="{b}/assets/style.css">

<div class="gt-kh"><div id="gt-tim"></div><div id="gt-noidung" data-page="{page.lower()}"><p class="gt-note">Nội dung giáo trình chỉ dành cho người được cấp quyền. Đang kiểm tra đăng nhập…</p><noscript><p class="gt-note">Cần bật JavaScript để đăng nhập và xem nội dung.</p></noscript></div></div>

<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js"></script>
<script src="{b}/assets/khoa.js"></script>
{cuoi}
*Biên soạn cùng AI · Dam duyệt*
"""


def scope_css(css):
    """Giới hạn CSS của bản gốc vào khung .gt-kh; bỏ phần bố cục trang và mục lục."""
    DROP = re.compile(r"^(html|body|h1|\.layout|#toc|#mb|#toc[ .].*)$")

    def blocks(t):
        i = 0
        while (j := t.find("{", i)) >= 0:
            d, k = 1, j + 1
            while d:
                d += {"{": 1, "}": -1}.get(t[k], 0); k += 1
            yield t[i:j].strip(), t[j + 1:k - 1]
            i = k

    def sel(pre):
        keep = []
        for p in map(str.strip, pre.split(",")):
            if DROP.match(p):
                continue
            if p.startswith("#tip"):
                keep.append(p.replace("#tip", "#gt-tip"))
            elif p in ("main", ":root"):
                keep.append(".gt-kh")
            else:
                keep.append(".gt-kh " + p)
        return ",".join(keep)

    def proc(t):
        res = []
        for pre, body in blocks(t):
            if pre.startswith("@media"):
                inner = proc(body)
                if inner:
                    res.append(f"{pre}{{{inner}}}")
            elif not pre.startswith("@") and (s := sel(pre)):
                res.append(f"{s}{{{body}}}")
        return "\n".join(res)

    css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
    return "/* Sinh tự động từ assets/style.css của giáo trình gốc (tools/giao-trinh-khoa-hoc). */\n" + proc(css) + "\n" + open(os.path.join(HERE, "bo-sung.css"), encoding="utf8").read()


def patch_app(s):
    def sub(a, b, n=1):
        nonlocal s
        assert s.count(a) == n, (s.count(a), a)
        s = s.replace(a, b)

    def cut(a, b):
        nonlocal s
        assert s.count(a) == 1 and s.count(b) == 1, (a, b)
        s = s[:s.index(a)] + s[s.index(b):]
    # Quartz đã có mục lục; chỉ giữ ô tìm
    sub('var toc=$("#toc");', 'var toc=$("#gt-tim");')
    cut(' var bt=el("a","bt"', ' var q=el("input");')
    cut('var list=el("div");toc.appendChild(list);', ' q.oninput=')
    sub('list.style.display=v?"none":"";', "")
    sub('||((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k")', "")
    sub('toc.classList.add("open");', "")
    cut(' var mb=el("button"', '}\nvar box=$("#chapcards")')
    # data.js đã đổi c.f sang đường dẫn trên site, trang mở đầu có n rỗng
    sub('if(c.f==="index.html")return;', "if(!c.n)return;")
    sub('$$("main p,main li,main td")', '$$("#gt-noidung p,#gt-noidung li,#gt-noidung td")')
    sub('tip.id="tip"', 'tip.id="gt-tip"')
    sub(',here=(location.pathname.split("/").pop()||"index.html")', "")
    assert "main" not in s and "list" not in s and "here" not in s
    return "/* Sinh tự động từ app.js của giáo trình gốc (tools/giao-trinh-khoa-hoc). */\n" + s


def main():
    goi, src, repo = sys.argv[1:4]
    cfg, b = KHOA[goi], base(goi)
    key = base64.b64decode(open(os.environ["GT_KEY_FILE"]).read().strip())
    assert len(key) == 32
    aes = AESGCM(key)
    out = os.path.join(repo, "content") + b
    nd = os.path.join(out, "assets", "nd")

    # Giữ nguyên bản mã hóa cũ nếu nội dung không đổi, để PR chỉ hiện chương thật sự thay đổi
    cu = {os.path.basename(p): open(p).read() for p in glob.glob(os.path.join(nd, "*.json"))}
    shutil.rmtree(out, ignore_errors=True)
    os.makedirs(nd)

    def enc(name, raw):
        raw = raw.encode("utf8") if isinstance(raw, str) else raw
        txt = cu.get(name + ".json")
        if txt:
            j = json.loads(txt)
            try:
                if aes.decrypt(base64.b64decode(j["iv"]), base64.b64decode(j["ct"]), None) != raw:
                    txt = None
            except InvalidTag:
                txt = None
        if not txt:
            iv = os.urandom(12)
            txt = json.dumps({"iv": base64.b64encode(iv).decode(), "ct": base64.b64encode(aes.encrypt(iv, raw, None)).decode()})
        with open(os.path.join(nd, name + ".json"), "w") as f:
            f.write(txt)

    def write(rel, text):
        p = os.path.join(out, rel)
        os.makedirs(os.path.dirname(p), exist_ok=True)
        with open(p, "w", encoding="utf8") as f:
            f.write(text)

    asset = lambda n: open(os.path.join(src, "assets", n), encoding="utf8").read()
    data = asset("data.js")
    D = json.loads(data[data.index("=") + 1:].strip().rstrip(";"))
    files = [os.path.basename(p) for p in sorted(glob.glob(os.path.join(src, "*.xlsx")))]
    for f in files:  # Quartz đổi tên file sang chữ thường khi xuất
        enc(f.lower(), open(os.path.join(src, f), "rb").read())

    # các phần, theo thứ tự trong data.js
    # (gom theo thư mục: có khóa ghi buổi thực hành thành phần riêng trong data.js)
    gom = {}
    for c in D["ch"]:
        if c["n"]:
            gom.setdefault(url(goi, c["f"].removesuffix(".html")).split("/")[-2], []).append(c)
    assert list(gom) == [x for x, _ in cfg["parts"]], ("thứ tự phần đã đổi", list(gom))
    parts = {cs[0]["p"]: cs for cs in gom.values()}
    assert len(parts) == len(cfg["parts"])
    assert tuple(max([int(c["n"]) for c in cs if c["n"].isdigit()], default=0) for cs in parts.values()) == CUOI[goi], "số chương của phần đã đổi, sửa bảng CUOI"

    fixes = [x for x in TEXT_FIX if x[0] == goi]

    def body(page):
        t, h = main_html(os.path.join(src, page + ".html"))
        for _, p, a, z in fixes:
            if p == page:
                assert h.count(a) == 1, ("TEXT_FIX không khớp", page, a)
                h = h.replace(a, z)
        assert "OneDrive" not in h, page
        enc(page.lower(), fix_links(goi, h, files))  # Quartz đổi tên file sang chữ thường khi xuất
        return t

    ten = body("index")
    links, muc = [], []
    for (slug, pdesc), (pt, cs) in zip(cfg["parts"], parts.items()):
        pt = pt.replace(". ", " · ", 1)
        muc = []
        for c in cs:
            page = "ch" + c["n"]
            so = TRANG_RIENG.get((goi, page), ("", c["n"]))[1]
            ten_trang = re.sub(r"^Buổi thực hành \d+: ", "", body(page))  # số buổi đã có ở đầu tiêu đề
            title = f'{so} · {ten_trang[0].upper() + ten_trang[1:]}'
            desc = c["d"]
            if (goi, c["n"]) in MO_TA_CONG_KHAI:
                a, z = MO_TA_CONG_KHAI[goi, c["n"]]
                assert a in desc, ("MO_TA_CONG_KHAI không khớp", desc)
                desc = desc.replace(a, z)
            rel = url(goi, page).removeprefix(b + "/")
            assert rel.startswith(slug + "/"), ("trang nằm sai phần", page, rel)
            write(rel + ".md", stub(goi, page, title, desc, c["n"]))
            muc.append(f"- [{title}]({url(goi, page)})")
        write(f"{slug}/index.md", "\n".join(["---", f"title: {yq(pt)}", f"description: {yq(pdesc)}", f"tags: [{goi}, giao-trinh-{goi}]", "---", "", pdesc, "", *muc, "",
                                             "Nội dung từng chương cần đăng nhập email.", "", f"[← Về trang giáo trình]({b}/)", ""]))
        links.append(f"- [{pt}]({b}/{slug}/)")
    write("index.md", stub(goi, "index", ten, cfg["desc"], cuoi="\n" + "\n".join(links) + "\n"))

    for x in D["ch"] + D["g"]:
        x["f"] = url(goi, x["f"].removesuffix(".html"))
    enc("data", json.dumps(D, ensure_ascii=False))
    write("assets/style.css", scope_css(asset("style.css")))
    write("assets/app.js", patch_app(asset("app.js")))
    write("assets/figs.js", asset("figs.js"))
    js = open(os.path.join(HERE, "khoa.template.js"), encoding="utf8").read()
    for a, z in (("__TEN__", ten), ("__SB_URL__", SB_URL), ("__SB_KEY__", SB_KEY), ("__BASE__", b), ("__GOI__", goi)):
        js = js.replace(a, z)
    write("assets/khoa.js", js)
    print(goi, len(D["ch"]), "trang,", len(files), "file Excel")


if __name__ == "__main__":
    main()
