import { PageFrame, PageFrameProps } from "./types"
import { GOI, HINH_MUC, duLieu, hinh, ngayVN } from "../dzamlab/site"
import { LoiVaoGoi, LuoiGoi } from "../dzamlab/The"

/**
 * Trang mục (Kiến thức, Điểm tin, Phân tích, Pháp lý và từng gói kiến thức): ảnh đầu trang kèm
 * lối vào thẳng nội dung, rồi tới phần chữ của trang. Dùng cho các slug có trong HINH_MUC.
 */
export const HubFrame: PageFrame = {
  name: "hub",
  render({ componentData, pageBody: Content, afterBody, footer }: PageFrameProps) {
    const { allFiles, fileData } = componentData
    const slug = fileData.slug!
    const goi = GOI.find((g) => slug === `kien-thuc/${g.slug}/index`)
    const { diemTin } = duLieu(allFiles)
    return (
      <>
        <div class="center dz-hub">
          <div class="page-header">
            <div class={`popover-hint dz-dau the-${HINH_MUC[slug]}`}>
              <div class="dz-the-chu">
                <h1>{fileData.frontmatter?.title}</h1>
                <p class="dz-mota">{goi?.moTa ?? fileData.frontmatter?.description}</p>
                {goi && <LoiVaoGoi slug={goi.slug} allFiles={allFiles} />}
                {slug === "diem-tin/index" && diemTin[0] && (
                  <>
                    <a class="dz-nut" href={diemTin[0].href}>
                      Đọc số {ngayVN(diemTin[0].ngay)}
                    </a>
                    <ul class="dz-chip" aria-label="Các số gần đây">
                      {diemTin.slice(1, 15).map((b) => (
                        <li>
                          <a href={b.href}>{ngayVN(b.ngay).slice(0, 5)}</a>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
              <img src={hinh(HINH_MUC[slug])} alt="" width="1100" height="864" />
            </div>
          </div>
          {slug === "kien-thuc/index" && <LuoiGoi allFiles={allFiles} />}
          <Content {...componentData} />
          <div class="page-footer">
            {afterBody.map((BodyComponent) => (
              <BodyComponent {...componentData} />
            ))}
          </div>
        </div>
        {footer.map((FooterComponent) => (
          <FooterComponent {...componentData} />
        ))}
      </>
    )
  },
}
