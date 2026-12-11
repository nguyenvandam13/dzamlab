---
title: "Số 01: Labcorp đưa kết quả xét nghiệm vào ChatGPT - khả thi, bảo mật và rủi ro tại Việt Nam"
description: Phân tích việc Labcorp cho người bệnh kết nối kết quả MyLabcorp với ChatGPT Health, đặt trong khung pháp lý dữ liệu cá nhân và AI của Việt Nam.
tags: [phan-tich-ban-tin, ai, du-lieu-suc-khoe]
trang-thai: 🌳 hoàn thiện
cap-nhat: 2026-12-11
---

> [!info] Phân tích do AI soạn từ nguồn công khai, có người duyệt. Nội dung không thay thế tư vấn pháp lý. Vui lòng kiểm tra nguồn gốc trước khi sử dụng.

**Kết luận nhanh.** Mô hình người bệnh tự đưa kết quả xét nghiệm vào trợ lý AI là xu hướng có thật, nhưng chưa thể sao chép nguyên dạng tại Việt Nam vì dữ liệu sức khỏe là dữ liệu cá nhân nhạy cảm và việc chuyển ra nước ngoài bị kiểm soát chặt. Hướng khả thi gần nhất là AI giải thích kết quả vận hành trong nước, gắn vào ứng dụng của phòng xét nghiệm hoặc Sổ sức khỏe điện tử.

| Mục | Nội dung |
| --- | --- |
| Bản tin | [Labcorp integrates MyLabcorp results with ChatGPT](https://clpmag.com/lab-management/company-news/labcorp-integrates-mylabcorp-results-chatgpt/) |
| Nguồn | Clinical Lab Products (CLP), 09/12/2026 |
| Lĩnh vực | Xét nghiệm, AI cho người bệnh, chia sẻ dữ liệu sức khỏe |
| Mức liên quan Việt Nam | Cao: chuỗi xét nghiệm tư nhân và bệnh viện đều đang số hóa việc trả kết quả |
| Khả thi tại Việt Nam (12/2026) | Thấp nếu kết nối trực tiếp với ChatGPT; trung bình nếu dùng AI vận hành trong nước |

## Tóm tắt bản tin

Ngày 09/12/2026, Labcorp công bố hợp tác với OpenAI để người dùng MyLabcorp kết nối kết quả xét nghiệm vào khu vực Health của ChatGPT. Người dùng xem kết quả cạnh các dữ liệu sức khỏe khác do họ tự chọn chia sẻ, và có thể gỡ kết nối bất cứ lúc nào.

- **Chiều dữ liệu:** người bệnh chủ động cấp quyền, kết quả đi từ MyLabcorp sang ChatGPT. Labcorp gọi đây là trải nghiệm "dựa trên sự cho phép".
- **Chiều thương mại:** từ ChatGPT, người dùng tìm hiểu, mua xét nghiệm Labcorp OnDemand và đặt lịch lấy mẫu. ChatGPT trở thành một kênh bán hàng.
- **Quy mô do Labcorp nêu:** hơn 300 triệu người hỏi ChatGPT về sức khỏe mỗi tuần; hơn 2.200 điểm lấy mẫu tại Mỹ; hơn 750 triệu xét nghiệm đã thực hiện.
- **Nền tảng có sẵn:** ứng dụng MyLabcorp có trợ lý AI dùng mô hình OpenAI từ 20/05/2026 (AIM Media House, 2026). ChatGPT Health ra mắt 07/01/2026, vận hành trong không gian tách riêng, mã hóa bổ sung và không dùng hội thoại sức khỏe để huấn luyện mô hình (OpenAI, 2026).

Bản tin không nêu phương thức xác thực, nhóm dữ liệu được chia sẻ, thời hạn lưu hay phạm vi địa lý. OpenAI ghi rõ kết nối hồ sơ y tế hiện chỉ có tại Mỹ, do đó người dùng tại Việt Nam chưa sử dụng được tính năng này.

## Bối cảnh y tế Việt Nam

Việt Nam đã có hạ tầng dữ liệu y tế cấp quốc gia, nhưng dữ liệu xét nghiệm của người bệnh vẫn phân tán theo từng cơ sở. Đây là khác biệt lớn nhất so với Mỹ, nơi Labcorp nắm cả chuỗi lấy mẫu, phân tích và trả kết quả cho hàng triệu người.

| Thành phần | Hiện trạng | Ý nghĩa với mô hình Labcorp |
| --- | --- | --- |
| Hồ sơ bệnh án điện tử | Thông tư 13/2025/TT-BYT (hiệu lực 21/07/2025, thay Thông tư 46/2018): bệnh viện hoàn thành trước 30/09/2025, cơ sở khác trước 31/12/2026 | Kết quả xét nghiệm đã số hóa, gắn số định danh cá nhân, nhưng nằm trong hệ thống riêng của từng bệnh viện |
| Sổ sức khỏe điện tử trên VNeID | 34.023.412 người có sổ; 4.721 trên 12.293 cơ sở đã liên thông dữ liệu (số liệu 16/09/2026) | Kênh nhà nước, danh tính đã xác thực; tương đương "MyLabcorp" nhưng không mở cho bên thứ ba |
| Chuỗi xét nghiệm tư nhân | Nhiều chuỗi lớn đã có ứng dụng, cổng trả kết quả và dịch vụ lấy mẫu tại nhà | Đối tượng phù hợp nhất để triển khai AI giải thích kết quả |
| Người dùng | Đã quen chụp phiếu kết quả gửi các chatbot AI để hỏi | Luồng dữ liệu ra nước ngoài đã tồn tại, chỉ là không được kiểm soát |

Điểm cuối cùng là quan trọng nhất: tại Việt Nam, câu hỏi không còn là có cho phép AI đọc kết quả hay không, mà là để người dân tự chụp gửi đi hay xây dựng một kênh có kiểm soát.

## Tính khả thi tại Việt Nam

Kết nối trực tiếp kết quả xét nghiệm của người Việt vào ChatGPT gần như không khả thi trong 1–2 năm tới; một hệ thống AI giải thích kết quả đặt tại Việt Nam thì khả thi ngay.

| Mô hình | Kỹ thuật | Pháp lý | Thị trường | Đánh giá |
| --- | --- | --- | --- | --- |
| A. Phòng xét nghiệm kết nối API trực tiếp vào ChatGPT Health | Phụ thuộc OpenAI mở kết nối cho Việt Nam; hiện chỉ có tại Mỹ | Khó: dữ liệu sức khỏe là dữ liệu nhạy cảm; chuyển ra nước ngoài cần hồ sơ đánh giá tác động được A05 thẩm định trước | Thu hút người dùng nhưng phòng xét nghiệm mất quyền kiểm soát trải nghiệm | Thấp |
| B. AI giải thích kết quả trong ứng dụng của phòng xét nghiệm, máy chủ đặt tại Việt Nam | Thực hiện được bằng mô hình nguồn mở hoặc API có cam kết lưu trữ trong nước | Vẫn cần đánh giá tác động xử lý dữ liệu, đồng ý riêng, thông báo là AI theo Luật Trí tuệ nhân tạo | Tạo khác biệt cho chuỗi tư nhân, giảm cuộc gọi hỏi kết quả | Trung bình đến cao |
| C. Tích hợp vào Sổ sức khỏe điện tử VNeID | Hạ tầng và định danh có sẵn | Thuận lợi nhất nếu do Nhà nước triển khai | Phủ 34 triệu người nhưng tiến độ phụ thuộc Bộ Y tế, Bộ Công an | Trung bình, dài hạn |

Rào cản kỹ thuật chung là chuẩn dữ liệu. Labcorp trả kết quả có mã hóa thống nhất; tại Việt Nam, tên xét nghiệm, đơn vị và khoảng tham chiếu khác nhau giữa các phòng. Để AI giải thích đúng, phòng xét nghiệm cần chuẩn hóa mã (ví dụ LOINC) và gắn khoảng tham chiếu của chính mình vào từng kết quả.

## Bảo mật và khung pháp lý

Từ 01/01/2026, mọi luồng đưa kết quả xét nghiệm ra một nền tảng AI nước ngoài được xem là chuyển dữ liệu cá nhân nhạy cảm xuyên biên giới, với mức phạt tối đa 5% doanh thu năm trước. Nghị định 13/2023/NĐ-CP đã hết hiệu lực; các phân tích cần viện dẫn Luật 91/2025/QH15 và Nghị định 356/2025/NĐ-CP.

| Văn bản | Điểm chính liên quan | Áp dụng cho mô hình Labcorp |
| --- | --- | --- |
| [Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15](https://thuvienphapluat.vn/van-ban/Cong-nghe-thong-tin/Luat-Bao-ve-du-lieu-ca-nhan-2025-91-2025-QH15-625628.aspx) | Thông qua 26/06/2025, hiệu lực 01/01/2026. Phạt chuyển dữ liệu xuyên biên giới trái quy định tới 5% doanh thu năm trước; mua bán dữ liệu tới 10 lần khoản thu; vi phạm khác tới 3 tỷ đồng | Kết quả xét nghiệm là dữ liệu nhạy cảm; cần sự đồng ý rõ ràng, riêng cho mục đích chia sẻ với AI |
| [Nghị định 356/2025/NĐ-CP](https://www.ey.com/vi_vn/technical/tax/tax-and-law-updates/nghi-dinh-so-356-2025-nd-cp-quy-dinh-chi-tiet-mot-so-dieu-va-bien-phap-thi-hanh-luat-bao-ve-du-lieu-ca-nhan) | Hiệu lực 01/01/2026, thay Nghị định 13/2023. Mở rộng khái niệm "tình trạng sức khỏe" ngoài hồ sơ bệnh án. Hồ sơ đánh giá tác động chuyển dữ liệu ra nước ngoài do A05 (Bộ Công an) thẩm định trong 15 ngày | Doanh nghiệp nhỏ và khởi nghiệp được miễn 5 năm, nhưng không áp dụng khi trực tiếp xử lý dữ liệu nhạy cảm; phòng xét nghiệm nhỏ cũng không được miễn |
| [Luật Trí tuệ nhân tạo 134/2025/QH15](https://vnexpress.net/luat-tri-tue-nhan-tao-4992754.html) | Thông qua 10/12/2025, hiệu lực 01/03/2026. Phân ba mức rủi ro; y tế thuộc lĩnh vực thiết yếu. Phải thông báo khi người dùng tương tác với AI. Nhà cung cấp nước ngoài có hệ thống rủi ro cao cần đầu mối pháp lý tại Việt Nam | AI giải thích kết quả có thể bị xếp rủi ro trung bình hoặc cao; cần hồ sơ phân loại và giám sát của con người |
| [Thông tư 13/2025/TT-BYT](https://luatvietnam.vn/y-te/thong-tu-13-2025-tt-byt-huong-dan-trien-khai-ho-so-benh-an-dien-tu-tu-bo-y-te-402396-d1.html) | Hồ sơ bệnh án điện tử phải tuân thủ an toàn thông tin, an ninh mạng, bảo vệ dữ liệu cá nhân; liên thông theo hướng dẫn của Trung tâm Thông tin y tế Quốc gia | Cổng xuất kết quả cho bên thứ ba phải nằm trong quy chế an toàn thông tin của cơ sở |
| Luật Khám bệnh, chữa bệnh 2023 | Người bệnh được giữ bí mật thông tin; cơ sở chỉ cung cấp khi người bệnh đồng ý hoặc luật cho phép | Người bệnh tự chia sẻ là hợp lệ; cơ sở chủ động chuyển dữ liệu đi phải chứng minh được sự đồng ý |

Về kỹ thuật, OpenAI cam kết mã hóa và không dùng dữ liệu Health để huấn luyện. Tuy nhiên, cam kết của nhà cung cấp không thay thế được hồ sơ đánh giá tác động mà pháp luật Việt Nam yêu cầu bên chuyển dữ liệu phải lập.

## Rủi ro và giảm thiểu

Rủi ro lớn nhất không nằm ở rò rỉ dữ liệu mà ở diễn giải sai: AI đọc kết quả khi thiếu bối cảnh lâm sàng và khoảng tham chiếu của phòng xét nghiệm.

| Rủi ro | Khả năng | Tác động | Giảm thiểu |
| --- | --- | --- | --- |
| Diễn giải sai: dùng khoảng tham chiếu chung thay vì của phòng; bỏ qua chỉ định, thuốc đang dùng, thai kỳ | Cao | Cao | Gửi kèm khoảng tham chiếu, đơn vị, phương pháp; AI chỉ giải thích, không chẩn đoán; có lối chuyển tới bác sĩ |
| Bỏ lỡ giá trị nguy kịch (kali cao, troponin, đường huyết rất thấp) vì người bệnh tin AI hơn liên hệ lại | Trung bình | Rất cao | Giữ quy trình báo giá trị nguy kịch bằng điện thoại trước khi mở kết quả cho AI |
| Chuyển dữ liệu nhạy cảm ra nước ngoài khi chưa có hồ sơ đánh giá tác động | Cao nếu dùng API nước ngoài | Cao (tới 5% doanh thu) | Máy chủ trong nước, hoặc lập và nộp hồ sơ cho A05 trước khi triển khai |
| Đồng ý hình thức: người bệnh chấp thuận mà không hiểu dữ liệu đi đâu | Cao | Trung bình | Đồng ý riêng cho từng mục đích, ngôn ngữ đơn giản, thu hồi bằng một thao tác |
| Chiếm tài khoản: lộ mật khẩu chatbot là lộ toàn bộ lịch sử xét nghiệm | Trung bình | Cao | Bắt buộc xác thực hai lớp; quyền truy cập có thời hạn, tự hết hạn |
| Dữ liệu nhạy cảm đặc biệt (HIV, viêm gan, di truyền, thai kỳ) bị chia sẻ cùng lúc | Trung bình | Rất cao | Mặc định loại trừ nhóm xét nghiệm này; người bệnh phải chủ động chọn thêm |
| Xung đột lợi ích: AI gợi ý mua thêm xét nghiệm | Cao | Trung bình | Tách gợi ý thương mại khỏi phần giải thích; ghi rõ khi là quảng cáo |
| Phụ thuộc một nhà cung cấp AI nước ngoài; điều khoản hoặc phạm vi quốc gia thay đổi | Trung bình | Trung bình | Thiết kế lớp trung gian để có thể thay mô hình |

## Khuyến nghị

Phòng xét nghiệm tại Việt Nam nên bắt đầu với mô hình B: AI giải thích kết quả trong ứng dụng của chính mình, dữ liệu lưu trong nước, đồng thời chuẩn bị dữ liệu để sau này liên thông với Sổ sức khỏe điện tử.

- **Phòng xét nghiệm, chuỗi tư nhân:**
    1. Chuẩn hóa mã xét nghiệm (LOINC), đơn vị và khoảng tham chiếu theo tuổi, giới.
    2. Lập đánh giá tác động xử lý dữ liệu và hồ sơ phân loại rủi ro AI trước khi thí điểm.
    3. Thí điểm với nhóm xét nghiệm ít nhạy cảm (sinh hóa, huyết học thường quy), có bác sĩ rà soát mẫu câu trả lời.
    4. Lưu nhật ký câu hỏi và câu trả lời để kiểm soát chất lượng như một chỉ số QC.
- **Bệnh viện công:** ưu tiên hoàn thiện hồ sơ bệnh án điện tử và liên thông VNeID; chưa nên mở cổng cho AI nước ngoài.
- **Cơ quan quản lý:** cần hướng dẫn riêng cho AI diễn giải kết quả cận lâm sàng: phạm vi được phép, nhóm dữ liệu loại trừ, quy tắc với giá trị nguy kịch.
- **Người dân:** khi chụp phiếu kết quả gửi AI, cần che họ tên, số định danh, mã vạch; không gửi kết quả HIV, di truyền; hỏi lại bác sĩ trước khi thay đổi thuốc.

**Điểm cần theo dõi:** OpenAI có mở kết nối hồ sơ y tế ngoài Mỹ hay không; nghị định hướng dẫn Luật Trí tuệ nhân tạo xếp AI y tế vào mức rủi ro nào; chuỗi xét nghiệm nào tại Việt Nam công bố trợ lý AI đầu tiên.

## Điểm cần ghi nhớ

1. Kết quả xét nghiệm là dữ liệu cá nhân nhạy cảm; đưa ra nền tảng AI nước ngoài là chuyển dữ liệu xuyên biên giới.
2. Nghị định 13/2023 đã hết hiệu lực từ 01/01/2026; căn cứ hiện hành là Luật 91/2025 và Nghị định 356/2025.
3. Rủi ro lâm sàng (diễn giải sai, bỏ lỡ giá trị nguy kịch) đáng lo hơn rủi ro kỹ thuật.
4. Muốn AI giải thích đúng, phòng xét nghiệm phải chuẩn hóa mã và khoảng tham chiếu trước.

## Tài liệu tham khảo

- Clinical Lab Products. [Labcorp integrates MyLabcorp results with ChatGPT](https://clpmag.com/lab-management/company-news/labcorp-integrates-mylabcorp-results-chatgpt/). 09/12/2026.
- OpenAI. [Introducing ChatGPT Health](https://openai.com/blog/introducing-chatgpt-health). 07/01/2026.
- AIM Media House. [Labcorp and OpenAI launch an AI that knows your full lab history](https://aimmediahouse.com/pharma/labcorp-and-openai-launch-an-ai-that-knows-your-full-lab-history). 2026.
- Quốc hội. [Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15](https://thuvienphapluat.vn/van-ban/Cong-nghe-thong-tin/Luat-Bao-ve-du-lieu-ca-nhan-2025-91-2025-QH15-625628.aspx). 2025.
- VnEconomy. [Luật Bảo vệ dữ liệu cá nhân: mua bán dữ liệu cá nhân có thể phạt đến 10 lần khoản thu](https://vneconomy.vn/luat-bao-ve-du-lieu-ca-nhan-hanh-vi-mua-ban-du-lieu-ca-nhan-co-the-phat-den-10-lan-khoan-thu-co-duoc-tu-hanh-vi-vi-pham.htm). 2025.
- EY Việt Nam. [Nghị định số 356/2025/NĐ-CP](https://www.ey.com/vi_vn/technical/tax/tax-and-law-updates/nghi-dinh-so-356-2025-nd-cp-quy-dinh-chi-tiet-mot-so-dieu-va-bien-phap-thi-hanh-luat-bao-ve-du-lieu-ca-nhan). 2026.
- VnExpress. [Luật Trí tuệ nhân tạo](https://vnexpress.net/luat-tri-tue-nhan-tao-4992754.html). 2025.
- LuatVietnam. [Thông tư 13/2025/TT-BYT hướng dẫn triển khai hồ sơ bệnh án điện tử](https://luatvietnam.vn/y-te/thong-tu-13-2025-tt-byt-huong-dan-trien-khai-ho-so-benh-an-dien-tu-tu-bo-y-te-402396-d1.html). 2025.
- Cổng thông tin Hà Tĩnh. [Hơn 34 triệu người đã tích hợp Sổ sức khỏe điện tử trên ứng dụng VNeID](https://hatinh.gov.vn/vi/bai-viet/hon-34-trieu-nguoi-da-tich-hop-so-suc-khoe-dien-tu-tren-ung-du-vneid). 21/09/2026.

*Biên soạn cùng AI · Dam duyệt*
