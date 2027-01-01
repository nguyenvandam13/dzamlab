import { Bai, GOI, Goi, duLieu, hinh, ngayVN, tenPhan } from "./site"
import { QuartzPluginData } from "../../plugins/vfile"

/** Danh sách bài: ngày nhỏ ở trên, tiêu đề bên dưới. */
export const DanhSach = ({ bai }: { bai: Bai[] }) => (
  <ul class="dz-ds">
    {bai.map((b) => (
      <li>
        <a href={b.href}>
          <time dateTime={b.ngay}>{ngayVN(b.ngay)}</time>
          <span>{b.tieuDe.replace(/^Số \d+: /, "")}</span>
        </a>
      </li>
    ))}
  </ul>
)

/** Lối vào thẳng chương đầu và từng phần của một giáo trình. */
export function LoiVaoGoi({ slug, allFiles }: { slug: string; allFiles: QuartzPluginData[] }) {
  const { phan, chuong } = duLieu(allFiles).goi[slug]
  return (
    <>
      {chuong[0] && (
        <a class="dz-nut" href={chuong[0].href}>
          Đọc từ chương {chuong[0].tieuDe.split(" · ")[0]}
        </a>
      )}
      <ul class="dz-chip" aria-label="Các phần">
        {phan.map((p) => (
          <li>
            <a href={p.href}>{tenPhan(p.tieuDe)}</a>
          </li>
        ))}
      </ul>
    </>
  )
}

export function TheGoi({ goi, allFiles }: { goi: Goi; allFiles: QuartzPluginData[] }) {
  const { soChuong, canDangNhap } = duLieu(allFiles).goi[goi.slug]
  return (
    <section class={`dz-the the-${goi.slug}`}>
      <div class="dz-the-chu">
        <p class="dz-nhan">
          {soChuong} chương{canDangNhap ? " · cần đăng nhập" : ""}
        </p>
        <h3>
          <a href={`/kien-thuc/${goi.slug}/`}>{goi.ten}</a>
        </h3>
        <p class="dz-mota">{goi.moTa}</p>
        <LoiVaoGoi slug={goi.slug} allFiles={allFiles} />
      </div>
      <img src={hinh(goi.slug)} alt="" width="1100" height="864" loading="lazy" />
    </section>
  )
}

export const LuoiGoi = ({ allFiles }: { allFiles: QuartzPluginData[] }) => (
  <div class="dz-luoi">
    {GOI.map((g) => (
      <TheGoi goi={g} allFiles={allFiles} />
    ))}
  </div>
)
