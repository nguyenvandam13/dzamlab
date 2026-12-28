import { QuartzComponent, QuartzComponentProps } from "../types"
import { GOI, Muc, duLieu, mucCua, ngayVN } from "./site"

type Link = { href: string; ten: string; phu?: string }

/** Thanh menu cố định ở đầu mọi trang. `header` là các nút của plugin (Tìm, nền tối, chế độ đọc). */
export function SiteNav({
  componentData,
  header,
}: {
  componentData: QuartzComponentProps
  header: QuartzComponent[]
}) {
  const data = duLieu(componentData.allFiles)
  const dangO = mucCua(componentData.fileData.slug ?? "")
  const soMoi = data.diemTin[0]

  const menu: { muc: Muc; ten: string; href: string; con: Link[] }[] = [
    {
      muc: "kien-thuc",
      ten: "Kiến thức",
      href: "/kien-thuc/",
      con: GOI.map((g) => ({
        href: `/kien-thuc/${g.slug}/`,
        ten: g.ten,
        phu: `${data.goi[g.slug].chuong.length} chương`,
      })),
    },
    {
      muc: "diem-tin",
      ten: "Điểm tin",
      href: "/diem-tin/",
      con: [
        ...(soMoi ? [{ href: soMoi.href, ten: "Số mới nhất", phu: ngayVN(soMoi.ngay) }] : []),
        { href: "/diem-tin/ban-tin-tuan/", ten: "Bản tin tuần", phu: "Thị trường xét nghiệm" },
        { href: "/diem-tin/", ten: "Tất cả các số" },
      ],
    },
    {
      muc: "phan-tich",
      ten: "Phân tích",
      href: "/diem-tin/phan-tich/",
      con: [
        { href: "/diem-tin/phan-tich/", ten: "Phân tích chuyên sâu", phu: "Tin thị trường IVD" },
        { href: "/phan-tich-ban-tin/", ten: "Phân tích bản tin y tế", phu: "Bối cảnh Việt Nam" },
      ],
    },
    { muc: "phap-ly", ten: "Pháp lý", href: "/phap-ly/", con: [] },
  ]

  return (
    <div class="site-nav" id="site-nav">
      <nav class="site-nav-in" aria-label="Menu chính">
        <a class="site-logo" href="/">
          DzamLab
        </a>
        <ul class="site-menu" id="site-menu">
          {menu.map((m) => (
            <li class={m.con.length ? "co-con" : ""}>
              <a href={m.href} data-muc={m.muc} aria-current={dangO === m.muc ? "true" : undefined}>
                {m.ten}
              </a>
              {m.con.length > 0 && (
                <ul class="site-con">
                  {m.con.map((c) => (
                    <li>
                      <a href={c.href}>
                        <span>{c.ten}</span>
                        {c.phu && <small>{c.phu}</small>}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
        <div class="site-tools">
          {header.map((Tool) => (
            <Tool {...componentData} />
          ))}
          <button
            class="site-burger"
            type="button"
            aria-label="Mở menu"
            aria-expanded="false"
            aria-controls="site-menu"
          >
            <span></span>
            <span></span>
          </button>
        </div>
      </nav>
    </div>
  )
}
