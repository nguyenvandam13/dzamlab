import { QuartzPluginData } from "../../plugins/vfile"

/**
 * Cấu trúc trang DzamLab dùng chung cho thanh menu, trang chủ và ảnh đầu mục.
 * Thêm một gói kiến thức mới: thêm một dòng vào GOI và đặt hình vào quartz/static/hinh/.
 */
export type Muc = "kien-thuc" | "diem-tin" | "phan-tich" | "phap-ly"

export interface Goi {
  slug: string
  ten: string
  moTa: string
}

export const GOI: Goi[] = [
  {
    slug: "flow-cytometry",
    ten: "Flow cytometry",
    moTa: "Từ nguyên lý laser, vận hành Navios EX, bù màu đến đọc kiểu hình trên Kaluza C.",
  },
  {
    slug: "tin-sinh",
    ten: "Tin sinh lâm sàng",
    moTa: "Phân tích dữ liệu NGS trong sản khoa và ung thư.",
  },
  {
    slug: "ke-toan-quan-tri",
    ten: "Kế toán quản trị",
    moTa: "Giá vốn, định giá và dự thầu thiết bị xét nghiệm.",
  },
  {
    slug: "cost-of-quality",
    ten: "Cost of Quality",
    moTa: "Phần chìm của chi phí chất lượng, tính bằng tiền.",
  },
  {
    slug: "kiem-soat-noi-bo",
    ten: "Kiểm soát nội bộ",
    moTa: "Ba tuyến phòng vệ và quản trị rủi ro cho nhà phân phối.",
  },
  {
    slug: "cong-ty-dich-vu",
    ten: "Quản trị công ty dịch vụ",
    moTa: "Cách Deloitte, BCG vận hành, áp dụng cho khối dịch vụ thiết bị xét nghiệm.",
  },
  {
    slug: "bpm",
    ten: "Quản trị quy trình (BPM)",
    moTa: "Nhìn thấy, đo và sửa đường đi của một đơn hàng, một máy hỏng.",
  },
  {
    slug: "tu-van-quan-ly",
    ten: "Tư vấn quản lý",
    moTa: "Từ một yêu cầu mơ hồ tới khuyến nghị mà giám đốc dám ký.",
  },
  {
    slug: "tai-chinh-doanh-nghiep",
    ten: "Tài chính doanh nghiệp",
    moTa: "Đủ tiền không, tiền đổ vào đâu, và công ty đáng giá bao nhiêu.",
  },
  {
    slug: "private-equity",
    ten: "Private Equity",
    moTa: "Một quỹ muốn mua công ty: đi cùng họ từ cuộc gọi đầu tới ngày bán lại.",
  },
]

/** Các trang mục có ảnh đầu trang: slug → tên tệp hình trong quartz/static/hinh/. */
export const HINH_MUC: Record<string, string> = {
  "kien-thuc/index": "kien-thuc",
  "diem-tin/index": "diem-tin",
  "diem-tin/ban-tin-tuan/index": "diem-tin",
  "diem-tin/phan-tich/index": "phan-tich",
  "phan-tich-ban-tin/index": "phan-tich",
  "phap-ly/index": "phap-ly",
  ...Object.fromEntries(GOI.map((g) => [`kien-thuc/${g.slug}/index`, g.slug])),
}

export const hinh = (ten: string) => `/static/hinh/${ten}.webp`

export function mucCua(slug: string): Muc | undefined {
  if (slug.startsWith("diem-tin/phan-tich/") || slug.startsWith("phan-tich-ban-tin/"))
    return "phan-tich"
  if (slug.startsWith("diem-tin/")) return "diem-tin"
  if (slug.startsWith("phap-ly/")) return "phap-ly"
  if (slug.startsWith("kien-thuc/")) return "kien-thuc"
  return undefined
}

export interface Bai {
  href: string
  slug: string
  tieuDe: string
  moTa: string
  /** YYYY-MM-DD */
  ngay: string
}

const isoDate = (value: unknown): string => {
  if (value instanceof Date) return value.toISOString().slice(0, 10)
  const found = typeof value === "string" ? value.match(/^\d{4}-\d{2}-\d{2}/) : null
  return found ? found[0] : ""
}

const toBai = (f: QuartzPluginData): Bai => {
  const fm = (f.frontmatter ?? {}) as Record<string, unknown>
  const slug = f.slug as string
  return {
    slug,
    href: "/" + slug.replace(/(^|\/)index$/, "$1"),
    tieuDe: String(fm.title ?? slug),
    moTa: String(fm.description ?? ""),
    ngay: isoDate(fm.date) || isoDate(fm["cap-nhat"]) || isoDate(f.dates?.modified),
  }
}

export interface DuLieu {
  /** Các số Điểm tin, mới nhất trước. */
  diemTin: Bai[]
  /** Phân tích chuyên sâu và Phân tích bản tin y tế, mới nhất trước. */
  phanTich: Bai[]
  phapLy: Bai[]
  banTinTuan: Bai[]
  /** Theo slug của gói. */
  goi: Record<string, { phan: Bai[]; chuong: Bai[]; soChuong: number; canDangNhap: boolean }>
}

const cache = new WeakMap<QuartzPluginData[], DuLieu>()

export function duLieu(allFiles: QuartzPluginData[]): DuLieu {
  const cached = cache.get(allFiles)
  if (cached) return cached

  const files = allFiles.filter((f) => f.slug && !f.unlisted).map(toBai)
  const moiNhat = (a: Bai, b: Bai) => b.ngay.localeCompare(a.ngay) || b.slug.localeCompare(a.slug)
  const theoThuTu = (a: Bai, b: Bai) => a.slug.localeCompare(b.slug, "en", { numeric: true })
  const chon = (re: RegExp) => files.filter((f) => re.test(f.slug)).sort(moiNhat)

  const data: DuLieu = {
    diemTin: chon(/^diem-tin\/\d{4}\/\d{4}-\d{2}-\d{2}$/),
    phanTich: chon(/^(diem-tin\/phan-tich|phan-tich-ban-tin)\/(?!index$)[^/]+$/),
    phapLy: chon(/^phap-ly\/(?:.+\/)?(?!index$)[^/]+$/),
    banTinTuan: chon(/^diem-tin\/ban-tin-tuan\/(?!index$)[^/]+$/),
    goi: {},
  }
  for (const g of GOI) {
    const goc = `kien-thuc/${g.slug}/giao-trinh/`
    const trong = files.filter((f) => f.slug.startsWith(goc)).sort(theoThuTu)
    data.goi[g.slug] = {
      phan: trong.filter((f) => /^[^/]+\/index$/.test(f.slug.slice(goc.length))),
      chuong: trong.filter((f) => !f.slug.endsWith("/index")),
      // đếm cả chương có chữ (Flow: 08A–08D), không đếm bài nền (0A, 0B) và buổi thực hành
      soChuong: trong.filter((f) => /\/chuong-(?!0[ab]$)\d+[a-z]?$/.test(f.slug)).length,
      canDangNhap: /cần đăng nhập/i.test(
        files.find((f) => f.slug === `kien-thuc/${g.slug}/index`)?.moTa ?? "",
      ),
    }
  }
  cache.set(allFiles, data)
  return data
}

/** "2026-12-28" → "28/12/2026" */
export const ngayVN = (iso: string) => iso.split("-").reverse().join("/")

/** Tên ngắn của một phần: "Phần II · Sản khoa" → "Sản khoa". */
export const tenPhan = (tieuDe: string) =>
  tieuDe.replace(/^Phần\s+[IVX]+\s*·\s*/, "").replace(/\s*\(.*\)$/, "")
