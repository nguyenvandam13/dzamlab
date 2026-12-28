import { PageFrame, PageFrameProps } from "./types"
import { duLieu, hinh, ngayVN } from "../dzamlab/site"
import { DanhSach, LuoiGoi } from "../dzamlab/The"

/**
 * Trang chủ DzamLab. Mọi danh sách lấy từ `allFiles`, nên bài mới tự hiện ra sau mỗi lần build;
 * phần chữ của content/index.md nằm ở cuối trang.
 */
export const HomeFrame: PageFrame = {
  name: "home",
  render({ componentData, pageBody: Content, footer }: PageFrameProps) {
    const { allFiles, fileData } = componentData
    const { diemTin, phanTich, phapLy, banTinTuan } = duLieu(allFiles)
    const [soMoi, ...soCu] = diemTin
    return (
      <>
        <div class="center dz-home">
          <section class="dz-hero">
            <img
              src={hinh("te-bao-laser")}
              alt="Minh họa: tế bào nhuộm huỳnh quang đi qua ba tia laser tím, xanh và đỏ của máy flow cytometry"
              width="2400"
              height="1000"
            />
            <div class="dz-hero-chu">
              <h1>Kiến thức xét nghiệm y học.</h1>
              <p>{fileData.frontmatter?.description}</p>
              <button type="button" class="dz-tim" data-mo-tim>
                <svg viewBox="0 0 20 20" aria-hidden="true">
                  <circle cx="8.5" cy="8.5" r="5.5" />
                  <path d="m13 13 4.5 4.5" />
                </svg>
                Tìm bài, chương, thuật ngữ
              </button>
            </div>
          </section>

          <a class="dz-doc-tiep" id="dz-doc-tiep" hidden>
            <small>Đọc tiếp</small>
            <span></span>
          </a>

          <section class="dz-khoi">
            <h2>Mới nhất.</h2>
            <div class="dz-luoi hai">
              {soMoi && (
                <section class="dz-the the-diem-tin">
                  <div class="dz-the-chu">
                    <p class="dz-nhan">Điểm tin · {ngayVN(soMoi.ngay)}</p>
                    <h3>
                      <a href={soMoi.href}>Bản tin buổi sáng</a>
                    </h3>
                    <p class="dz-mota">{soMoi.moTa}</p>
                    <a class="dz-nut" href={soMoi.href}>
                      Đọc số mới nhất
                    </a>
                    <ul class="dz-chip" aria-label="Các số trước">
                      {soCu.slice(0, 4).map((b) => (
                        <li>
                          <a href={b.href}>{ngayVN(b.ngay).slice(0, 5)}</a>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <img src={hinh("diem-tin")} alt="" width="1100" height="864" />
                </section>
              )}
              <section class="dz-the the-phan-tich">
                <div class="dz-the-chu">
                  <p class="dz-nhan">Phân tích</p>
                  <h3>
                    <a href="/diem-tin/phan-tich/">Đọc sâu một bản tin</a>
                  </h3>
                  <DanhSach bai={phanTich.slice(0, 3)} />
                </div>
                <img src={hinh("phan-tich")} alt="" width="1100" height="864" />
              </section>
            </div>
          </section>

          <section class="dz-khoi">
            <h2>Giáo trình.</h2>
            <LuoiGoi allFiles={allFiles} />
          </section>

          <section class="dz-khoi">
            <h2>Pháp lý và thị trường.</h2>
            <div class="dz-luoi mot">
              <section class="dz-the the-phap-ly">
                <div class="dz-the-chu">
                  <p class="dz-nhan">Pháp lý</p>
                  <h3>
                    <a href="/phap-ly/">Quy định mới, tác động gì</a>
                  </h3>
                  <DanhSach bai={phapLy.slice(0, 3)} />
                  {banTinTuan[0] && (
                    <a class="dz-nut" href={banTinTuan[0].href}>
                      Bản tin tuần thị trường xét nghiệm
                    </a>
                  )}
                </div>
                <img src={hinh("phap-ly")} alt="" width="1100" height="864" loading="lazy" />
              </section>
            </div>
          </section>

          <section class="dz-khoi dz-gioi-thieu">
            <Content {...componentData} />
          </section>
        </div>
        {footer.map((FooterComponent) => (
          <FooterComponent {...componentData} />
        ))}
      </>
    )
  },
}
