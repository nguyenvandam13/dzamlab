/* Tổng quan thị trường theo mảng – theo dõi thị trường xét nghiệm.
   Đọc thẳng từ Supabase (project dzamlab-thi-truong): view v_tong_quan_seg, v_tin_seg, v_tin_tuan_seg,
   thau_tom_* (bảng thầu tính sẵn), v_diem_khung_moi, bảng diem_khung, du_bao. Khóa dưới đây là khóa công khai (publishable):
   quyền đọc/ghi do chính sách RLS quyết định, chỉ email trong bảng nguoi_duyet mới xem được. */
(function () {
  "use strict";
  var URL_SB = "https://wvghavdszqdmaafsbmia.supabase.co";
  var KEY = "sb_publishable_mv6eOpmhEliAEW1RkoYXiA_YZOAT-Jc";
  var root = document.getElementById("dz-tq");
  if (!root || !window.supabase) return;
  var sb = window.supabase.createClient(URL_SB, KEY);
  var EMAIL = null;
  var DATA = [];
  var SORT = { k: "tin_30", dir: -1 };

  var AX = [
    { k: "e", n: "Bằng chứng lâm sàng" }, { k: "p", n: "Pháp lý & thanh toán" }, { k: "v", n: "Dòng vốn" },
    { k: "t", n: "Độ chín công nghệ" }, { k: "f", n: "Khả thi tại VN" }, { k: "c", n: "Cạnh tranh nội địa (5 = ít)" }
  ];
  var SIG = [
    { k: "SIG-SCI", n: "Khoa học – lâm sàng", s: "KH" }, { k: "SIG-REG", n: "Pháp lý – BHYT", s: "PL" },
    { k: "SIG-CAP", n: "Vốn – M&A", s: "V" }, { k: "SIG-VNM", n: "Thị trường VN", s: "VN" },
    { k: "SIG-VEN", n: "Hãng – hội thảo", s: "H" }
  ];
  var HT = {
    hoi_tu: { n: "Hội tụ", d: "≥3 loại tín hiệu bật, có thị trường VN" },
    hinh_thanh: { n: "Đang hình thành", d: "2 loại bật có thị trường VN, hoặc ≥3 loại chưa có VN" },
    on_ao: { n: "Ồn ào", d: "≥2 loại bật nhưng không có tín hiệu thị trường VN" },
    nguoi: { n: "Nguội", d: "≤1 loại tín hiệu bật" }
  };
  var CONG = { DA: "Đã", MOTPHAN: "Một phần", CHUA: "Chưa" };
  var NGUON_DIEM = { "minh-hoa": "điểm minh họa", "claude-de-xuat": "Claude đề xuất", anh: "anh chấm" };

  function el(tag, attrs, kids) {
    var e = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === "text") e.textContent = attrs[k];
      else if (k === "html") e.innerHTML = attrs[k];
      else if (k.indexOf("on") === 0) e.addEventListener(k.slice(2), attrs[k]);
      else e.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (c) { if (c != null) e.appendChild(typeof c === "string" || typeof c === "number" ? document.createTextNode(String(c)) : c); });
    return e;
  }
  function so(x, d) {
    if (x == null || x === "") return "–";
    return Number(x).toLocaleString("vi-VN", { maximumFractionDigits: d == null ? 0 : d, minimumFractionDigits: 0 });
  }
  function ngay(s) { if (!s) return "–"; var p = String(s).slice(0, 10).split("-"); return p[2] + "/" + p[1] + "/" + p[0]; }
  function homNay() { return new Date().toISOString().slice(0, 10); }
  function sauThang(n) { var d = new Date(); d.setDate(d.getDate() + Math.round(n * 30.4)); return d.toISOString().slice(0, 10); }
  function note(t) { return el("p", { class: "dzq-note", text: t }); }
  function loi(r) { return r.error ? note("Lỗi: " + r.error.message) : null; }

  function dangNhap(msg) {
    root.innerHTML = "";
    var input = el("input", { type: "email", placeholder: "Email đăng nhập", autocomplete: "email", class: "dzq-input" });
    var n = note(msg || "Trang này chỉ dành cho người duyệt. Nhập email để nhận link đăng nhập.");
    var btn = el("button", { class: "dzq-btn dzq-primary", text: "Gửi link đăng nhập", onclick: function () {
      if (!input.value) return;
      btn.disabled = true;
      sb.auth.signInWithOtp({ email: input.value.trim(), options: { emailRedirectTo: location.origin + location.pathname } }).then(function (r) {
        btn.disabled = false;
        n.textContent = r.error ? "Lỗi: " + r.error.message : "Đã gửi link tới " + input.value + ". Mở email và bấm link để vào trang.";
      });
    } });
    root.appendChild(el("div", { class: "dzq-login" }, [n, input, btn]));
  }

  function thanh() {
    var out = el("button", { class: "dzq-link", text: "Đăng xuất", onclick: function () { sb.auth.signOut().then(function () { dangNhap(); }); } });
    return el("div", { class: "dzq-bar" }, [
      el("span", {}, [el("a", { href: "#", "data-router-ignore": "", text: "Tổng quan 16 mảng" }), " · ", el("a", { href: "/theo-doi-thi-truong/duyet", "data-router-ignore": "", text: "Hàng chờ duyệt" })]),
      el("span", { class: "dzq-who" }, [EMAIL + " · ", out])
    ]);
  }

  /* ---------- Trang tổng quan ---------- */
  function kpi(label, value, sub) {
    return el("div", { class: "dzq-kpi" }, [el("div", { class: "dzq-kpi-v", text: value }), el("div", { class: "dzq-kpi-l", text: label }), sub ? el("div", { class: "dzq-kpi-s", text: sub }) : null]);
  }

  function tongQuan() {
    root.innerHTML = "";
    root.appendChild(thanh());
    var box = el("div", {}, [note("Đang tải…")]);
    root.appendChild(box);
    Promise.all([
      sb.from("v_tong_quan_seg").select("*"),
      sb.from("su_kien").select("ma_sk", { count: "exact", head: true }).eq("trang_thai", "TT-NEW"),
      sb.from("su_kien").select("ngay_thu_thap").eq("trang_thai", "TT-OK").order("ngay_thu_thap", { ascending: true }).limit(1)
    ]).then(function (rs) {
      box.innerHTML = "";
      if (rs[0].error) { box.appendChild(loi(rs[0])); return; }
      DATA = rs[0].data;
      var t7 = 0, t30 = 0, hh = 0, hhTy = 0, ht = [];
      DATA.forEach(function (r) { t7 += r.tin_7; t30 += r.tin_30; hh += r.hd_het_han_6t; hhTy += Number(r.gia_tri_het_han_6t_ty || 0); if (r.hoi_tu === "hoi_tu") ht.push(r.seg); });
      var tu = rs[2].data && rs[2].data[0] ? ngay(rs[2].data[0].ngay_thu_thap) : "–";
      box.appendChild(el("div", { class: "dzq-kpis" }, [
        kpi("lượt gắn mảng trong 7 ngày", so(t7), t30 + " lượt trong 30 ngày"),
        kpi("tin chờ duyệt", so(rs[1].count), "xem ở Hàng chờ duyệt"),
        kpi("mảng hội tụ (tạm)", so(ht.length), ht.join(", ")),
        kpi("tỷ đồng thầu hết hạn 6 tháng tới", so(hhTy), hh + " hợp đồng, mới có mảng CORE")
      ]));
      box.appendChild(note("Dữ liệu tin bắt đầu từ " + tu + ", nên trạng thái hội tụ hiện chỉ là tạm tính: chưa đủ 4 quý để tính Δ. Một tin gắn nhiều mảng được đếm ở từng mảng. Điểm 6 trục đang là điểm minh họa cho đến khi anh chấm lại."));
      var tblBox = el("div", { class: "dzq-scroll" });
      box.appendChild(tblBox);
      veBang(tblBox);
      box.appendChild(chuGiai());
    });
  }

  var COLS = [
    { k: "seg", n: "Mảng", f: function (r) { return el("a", { href: "#" + r.seg, "data-router-ignore": "", class: "dzq-seg" }, [el("b", { text: r.seg }), el("span", { text: r.nhan_vi })]); } },
    { k: "tin_30", n: "Tin 30 ngày", heat: "tin_30", f: function (r) { return el("span", {}, [so(r.tin_30), r.tin_30 ? el("small", { text: " +" + r.thuan_30 + "/−" + r.nghich_30 }) : null]); } },
    { k: "dong_luong_90", n: "Động lượng 90 ngày", heat: "dong_luong_90", f: function (r) { return so(r.dong_luong_90, 1); } },
    { k: "so_loai_bat", n: "Tín hiệu bật", f: function (r) {
      return el("span", { class: "dzq-sig" }, SIG.map(function (s) { var on = r.loai_bat.indexOf(s.k) >= 0; return el("i", { class: on ? "on" : "", title: s.n + (on ? ": bật" : ": chưa"), text: s.s }); }));
    } },
    { k: "hoi_tu", n: "Hội tụ", ord: { hoi_tu: 3, hinh_thanh: 2, on_ao: 1, nguoi: 0 }, f: function (r) { return el("span", { class: "dzq-ht dzq-" + r.hoi_tu, title: HT[r.hoi_tu].d, text: HT[r.hoi_tu].n }); } },
    { k: "thau_quy_nam_ty", n: "Thầu (tỷ/năm)", f: function (r) { return r.thau_quy_nam_ty == null ? el("span", { class: "dzq-mute", text: "chưa có" }) : so(r.thau_quy_nam_ty); } },
    { k: "gia_tri_het_han_6t_ty", n: "Hết hạn 6 tháng (tỷ)", f: function (r) { return r.hd_het_han_6t ? so(r.gia_tri_het_han_6t_ty) : el("span", { class: "dzq-mute", text: "–" }); } },
    { k: "diem_san_sang", n: "Sẵn sàng", heat: "diem_san_sang", f: function (r) { return el("span", { title: "Cổng thực tế: " + (CONG[r.cong] || "–") + ", " + (NGUON_DIEM[r.nguon_diem] || "") }, [so(r.diem_san_sang), r.nguon_diem === "minh-hoa" ? el("small", { text: "*" }) : null]); } },
    { k: "cagr", n: "CAGR", f: function (r) { return r.cagr == null ? "–" : Math.round(r.cagr * 100) + "%"; } }
  ];

  function veBang(box) {
    var mx = {};
    COLS.forEach(function (c) { if (c.heat) mx[c.heat] = Math.max.apply(null, DATA.map(function (r) { return Number(r[c.heat]) || 0; }).concat([0.0001])); });
    var col = COLS.filter(function (c) { return c.k === SORT.k; })[0];
    var rows = DATA.slice().sort(function (a, b) {
      var x = a[SORT.k], y = b[SORT.k];
      if (col && col.ord) { x = col.ord[x]; y = col.ord[y]; }
      if (x == null) return 1; if (y == null) return -1;
      return (x > y ? 1 : x < y ? -1 : 0) * SORT.dir;
    });
    var thead = el("tr", {}, COLS.map(function (c) {
      return el("th", { class: c.k === SORT.k ? "on" : "", onclick: function () { SORT = { k: c.k, dir: SORT.k === c.k ? -SORT.dir : (c.k === "seg" ? 1 : -1) }; box.innerHTML = ""; veBang(box); } },
        [c.n + (c.k === SORT.k ? (SORT.dir < 0 ? " ↓" : " ↑") : "")]);
    }));
    var tbody = el("tbody", {}, rows.map(function (r) {
      return el("tr", {}, COLS.map(function (c) {
        var td = el("td", { "data-l": c.n }, [c.f(r)]);
        if (c.heat && Number(r[c.heat]) > 0) td.style.setProperty("--h", Math.max(0, Math.min(1, Number(r[c.heat]) / mx[c.heat])).toFixed(2));
        if (c.heat) td.className = "dzq-heat";
        return td;
      }));
    }));
    box.appendChild(el("table", { class: "dzq-tbl" }, [el("thead", {}, [thead]), tbody]));
  }

  function chuGiai() {
    return el("details", { class: "dzq-legend" }, [
      el("summary", { text: "Cách đọc bảng" }),
      el("ul", {}, [
        el("li", { text: "Tin 30 ngày: số tin đã duyệt có gắn mảng, thu thập trong 30 ngày; +/− là tin thuận và nghịch." }),
        el("li", { text: "Động lượng 90 ngày: tổng trọng lượng tin (hạng nguồn × cường độ × chiều) có ngày sự kiện trong 90 ngày." }),
        el("li", { text: "Tín hiệu bật: KH khoa học, PL pháp lý – BHYT, V vốn, VN thị trường VN, H hãng – hội thảo. Một loại bật khi tổng trọng lượng 12 tháng của loại đó dương." }),
        el("li", { text: "Hội tụ (tạm): ≥3 loại bật có VN. Đang hình thành: 2 loại có VN, hoặc ≥3 loại chưa có VN. Ồn ào: ≥2 loại, không có VN, cổng chưa Đã. Điều kiện Δ ≥ +5 sẽ thêm khi đủ 4 quý dữ liệu." }),
        el("li", { text: "Thầu: giá trị hợp đồng quy năm của năm gần nhất. Hiện chỉ có dữ liệu CORE (sinh hóa, HbA1c, điện giải, nước tiểu)." }),
        el("li", { text: "Sẵn sàng: điểm 6 trục có trọng số (0–100), bị chặn trần theo cổng thực tế. Dấu * là điểm minh họa, chưa được anh chấm." })
      ])
    ]);
  }

  /* ---------- Trang chi tiết mảng ---------- */
  function section(title, kids) { return el("section", { class: "dzq-sec" }, [el("h3", { text: title })].concat(kids)); }

  function chiTiet(seg) {
    root.innerHTML = "";
    root.appendChild(thanh());
    var r = DATA.filter(function (x) { return x.seg === seg; })[0];
    var head = el("div", { class: "dzq-head" }, [el("h2", { text: seg + (r ? " · " + r.nhan_vi : "") })]);
    root.appendChild(head);
    if (r) {
      head.appendChild(el("p", { class: "dzq-meta" }, [
        el("span", { class: "dzq-ht dzq-" + r.hoi_tu, text: HT[r.hoi_tu].n }), " ",
        "Tín hiệu bật: " + (r.loai_bat.map(function (k) { return SIG.filter(function (s) { return s.k === k; })[0].n; }).join(", ") || "chưa có") +
        ". Tin mới nhất: " + ngay(r.tin_moi_nhat) + "."
      ]));
    }
    var diem = section("Điểm khung 6 trục", [note("Đang tải…")]);
    var tuan = section("Tin theo tuần", [note("Đang tải…")]);
    var tin = section("Tin đã duyệt gần đây", [note("Đang tải…")]);
    var thau = section("Thầu", [note("Đang tải…")]);
    var db = section("Dự báo", [note("Đang tải…")]);
    [diem, tuan, tin, thau, db].forEach(function (s) { root.appendChild(s); });

    sb.from("diem_khung").select("*").eq("seg", seg).order("ngay_cham", { ascending: false }).order("tao_luc", { ascending: false }).then(function (q) { veDiem(diem, seg, q, r); });
    sb.from("v_tin_tuan_seg").select("*").eq("seg", seg).order("tuan").then(function (q) { veTuan(tuan, q); });
    sb.from("v_tin_seg").select("*").eq("seg", seg).order("ngay_thu_thap", { ascending: false }).order("ngay", { ascending: false }).limit(25).then(function (q) { veTin(tin, q); });
    Promise.all([
      sb.from("thau_tom_nam").select("*").eq("seg", seg).order("nam"),
      sb.from("thau_tom_hang_nam").select("*").eq("seg", seg).gte("nam", new Date().getFullYear() - 1).order("nam", { ascending: false }).order("gia_tri_ty", { ascending: false }).limit(2000),
      sb.from("thau_tom_het_han").select("*").eq("seg", seg).gte("ngay_het_han_uoc", homNay()).lte("ngay_het_han_uoc", sauThang(6)).order("gia_tri_ty", { ascending: false }).limit(3000)
    ]).then(function (qs) { veThau(thau, qs); });
    sb.from("du_bao").select("*").eq("seg", seg).order("ky").then(function (q) { veDuBao(db, q); });
    window.scrollTo(0, 0);
  }

  function veDiem(box, seg, q, r) {
    box.lastChild.remove();
    if (q.error) { box.appendChild(loi(q)); return; }
    var cur = q.data[0];
    if (!cur) box.appendChild(note("Chưa có điểm cho mảng này."));
    else {
      box.appendChild(el("div", { class: "dzq-bars" }, AX.map(function (a) {
        return el("div", { class: "dzq-barrow" }, [el("span", { text: a.n }), el("span", { class: "dzq-bar-bg" }, [el("span", { class: "dzq-bar-fg", style: "width:" + (cur[a.k] * 20) + "%" })]), el("b", { text: cur[a.k] + "/5" })]);
      })));
      box.appendChild(note("Cổng thực tế: " + CONG[cur.cong] + ". Điểm sẵn sàng: " + so(r && r.diem_san_sang) + "/100. CAGR " + (cur.cagr == null ? "–" : Math.round(cur.cagr * 100) + "%") +
        ", quy mô 2030 " + so(cur.quy_mo_2030_trieu_usd) + " tr USD. Chấm ngày " + ngay(cur.ngay_cham) + " (" + (NGUON_DIEM[cur.nguon] || cur.nguon) + ")" + (cur.ly_do ? ": " + cur.ly_do : "") + "."));
      if (q.data.length > 1) {
        box.appendChild(el("details", {}, [el("summary", { text: "Lịch sử chấm (" + q.data.length + " lần)" }),
          el("table", { class: "dzq-tbl dzq-small" }, [el("tr", {}, ["Ngày", "E", "P", "V", "T", "F", "C", "Cổng", "Nguồn", "Lý do"].map(function (h) { return el("th", { text: h }); }))].concat(q.data.map(function (d) {
            return el("tr", {}, [ngay(d.ngay_cham), d.e, d.p, d.v, d.t, d.f, d.c, CONG[d.cong], NGUON_DIEM[d.nguon] || d.nguon, d.ly_do || ""].map(function (v) { return el("td", { text: String(v) }); }));
          })))]));
      }
    }
    box.appendChild(formCham(seg, cur));
  }

  function formCham(seg, cur) {
    var f = el("details", { class: "dzq-form" }, [el("summary", { text: "Chấm lại điểm" })]);
    var inputs = {};
    var grid = el("div", { class: "dzq-grid" }, AX.map(function (a) {
      var s = el("select", { class: "dzq-input" }, [0, 1, 2, 3, 4, 5].map(function (v) { var o = el("option", { value: String(v), text: String(v) }); if (cur && cur[a.k] === v) o.selected = true; return o; }));
      inputs[a.k] = s;
      return el("label", {}, [a.n, s]);
    }));
    var cong = el("select", { class: "dzq-input" }, Object.keys(CONG).map(function (k) { var o = el("option", { value: k, text: CONG[k] }); if (cur && cur.cong === k) o.selected = true; return o; }));
    grid.appendChild(el("label", {}, ["Cổng thực tế", cong]));
    var lyDo = el("textarea", { class: "dzq-input", rows: "2", placeholder: "Lý do chấm (nên ghi mã tin làm căn cứ, ví dụ SK-2026-0004)" });
    var st = el("span", { class: "dzq-note" });
    var btn = el("button", { class: "dzq-btn dzq-primary", text: "Lưu điểm", onclick: function () {
      var row = { seg: seg, cong: cong.value, nguon: "anh", ly_do: lyDo.value.trim() || null, cagr: cur ? cur.cagr : null, quy_mo_2030_trieu_usd: cur ? cur.quy_mo_2030_trieu_usd : null };
      AX.forEach(function (a) { row[a.k] = Number(inputs[a.k].value); });
      btn.disabled = true; st.textContent = "Đang lưu…";
      sb.from("diem_khung").insert(row).then(function (r) {
        btn.disabled = false;
        if (r.error) { st.textContent = "Lỗi: " + r.error.message; return; }
        st.textContent = "Đã lưu ✓";
        taiDuLieu(function () { chiTiet(seg); });
      });
    } });
    f.appendChild(grid); f.appendChild(lyDo); f.appendChild(el("div", { class: "dzq-actions" }, [btn, st]));
    return f;
  }

  function veTuan(box, q) {
    box.lastChild.remove();
    if (q.error) { box.appendChild(loi(q)); return; }
    var d = q.data;
    if (!d.length) { box.appendChild(note("Chưa có tin.")); return; }
    var W = 640, H = 160, m = { l: 28, r: 8, t: 10, b: 24 };
    var mx = Math.max.apply(null, d.map(function (x) { return x.so_tin; }));
    var bw = Math.min(48, (W - m.l - m.r) / d.length - 6);
    var g = "";
    [0, mx].forEach(function (v) { var y = H - m.b - (v / mx) * (H - m.t - m.b); g += '<text x="' + (m.l - 4) + '" y="' + (y + 4) + '" text-anchor="end" class="ax">' + v + "</text>"; });
    d.forEach(function (x, i) {
      var cx = m.l + 6 + i * (bw + 6);
      var h1 = (x.so_tin / mx) * (H - m.t - m.b);
      var hn = (x.nghich / mx) * (H - m.t - m.b);
      g += '<rect x="' + cx + '" y="' + (H - m.b - h1) + '" width="' + bw + '" height="' + h1 + '" rx="2" class="b"><title>Tuần ' + ngay(x.tuan) + ": " + x.so_tin + " tin (" + x.thuan + " thuận, " + x.nghich + " nghịch), động lượng " + x.dong_luong + "</title></rect>";
      if (hn) g += '<rect x="' + cx + '" y="' + (H - m.b - hn) + '" width="' + bw + '" height="' + hn + '" class="n"/>';
      g += '<text x="' + (cx + bw / 2) + '" y="' + (H - 8) + '" text-anchor="middle" class="ax">' + ngay(x.tuan).slice(0, 5) + "</text>";
    });
    box.appendChild(el("div", { class: "dzq-chart", html: '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Số tin theo tuần">' + g + "</svg>" }));
    box.appendChild(note("Cột là số tin theo tuần thu thập; phần tô đậm ở đáy là tin nghịch. Đường xu hướng sẽ có ý nghĩa khi đủ khoảng 12 tuần."));
  }

  function veTin(box, q) {
    box.lastChild.remove();
    if (q.error) { box.appendChild(loi(q)); return; }
    if (!q.data.length) { box.appendChild(note("Chưa có tin đã duyệt cho mảng này.")); return; }
    var CH = { "+": "Thuận", "-": "Nghịch", "0": "Trung tính" };
    box.appendChild(el("ul", { class: "dzq-news" }, q.data.map(function (t) {
      var sig = SIG.filter(function (s) { return s.k === t.loai_th; })[0];
      return el("li", { class: t.chieu === "-" ? "neg" : t.chieu === "+" ? "pos" : "" }, [
        el("div", { class: "dzq-meta", text: [ngay(t.ngay), t.ten_nguon, "Hạng " + (t.hang_nguon || "?"), sig ? sig.n : t.loai_th, CH[t.chieu] || t.chieu, t.ma_sk].filter(Boolean).join(" · ") }),
        t.url ? el("a", { href: t.url, target: "_blank", rel: "noopener", text: t.tieu_de }) : el("span", { text: t.tieu_de }),
        t.nhan_dinh ? el("p", { class: "dzq-nd", text: t.nhan_dinh }) : null
      ]);
    })));
  }

  function veThau(box, qs) {
    box.lastChild.remove();
    for (var i = 0; i < qs.length; i++) if (qs[i].error) { box.appendChild(loi(qs[i])); return; }
    var nam = qs[0].data, hang = qs[1].data, hh = qs[2].data;
    if (!nam.length) { box.appendChild(note("Chưa có dữ liệu thầu cho mảng này. Hiện chỉ có nhóm CORE; cần xuất thêm các nhóm SHPT, NIPT, miễn dịch… từ công cụ quản trị thông tin đối thủ.")); return; }
    var byYear = {};
    nam.forEach(function (x) { var y = byYear[x.nam] || (byYear[x.nam] = { g: 0, q: 0, goi: 0, cs: 0 }); y.g += Number(x.gia_tri_ty); y.q += Number(x.gia_tri_quy_nam_ty); y.goi += Number(x.so_goi); y.cs = Math.max(y.cs, Number(x.so_csyt)); });
    box.appendChild(el("table", { class: "dzq-tbl dzq-small" }, [el("tr", {}, ["Năm", "Giá trị HĐ (tỷ)", "Quy năm (tỷ)", "Số gói", "Số CSYT (nhóm lớn nhất)"].map(function (h) { return el("th", { text: h }); }))].concat(
      Object.keys(byYear).map(function (y) { var v = byYear[y]; return el("tr", {}, [y, so(v.g), so(v.q), so(v.goi), so(v.cs)].map(function (s) { return el("td", { text: s }); })); }))));
    if (hang.length) {
      var y0 = hang[0].nam, agg = {};
      hang.filter(function (h) { return h.nam === y0; }).forEach(function (h) { agg[h.hang_sx] = (agg[h.hang_sx] || 0) + Number(h.gia_tri_ty); });
      var tong = Object.keys(agg).reduce(function (a, k) { return a + agg[k]; }, 0) || 1;
      var top = Object.keys(agg).sort(function (a, b) { return agg[b] - agg[a]; }).slice(0, 8);
      box.appendChild(el("h4", { text: "Hãng dẫn đầu năm " + y0 }));
      box.appendChild(el("div", { class: "dzq-bars" }, top.map(function (k) {
        var pct = 100 * agg[k] / tong;
        return el("div", { class: "dzq-barrow" }, [el("span", { text: k }), el("span", { class: "dzq-bar-bg" }, [el("span", { class: "dzq-bar-fg", style: "width:" + Math.min(100, pct * 2.5) + "%" })]), el("b", { text: so(pct, 1) + "%" })]);
      })));
    }
    if (hh.length) {
      var sap = hh.slice().sort(function (a, b) { return b.gia_tri_ty - a.gia_tri_ty; });
      var tongHH = sap.reduce(function (a, x) { return a + Number(x.gia_tri_ty || 0); }, 0);
      box.appendChild(el("h4", { text: "Hợp đồng ước hết hạn trong 6 tháng tới: " + sap.length + " gói, " + so(tongHH) + " tỷ (20 gói lớn nhất)" }));
      box.appendChild(el("div", { class: "dzq-scroll" }, [el("table", { class: "dzq-tbl dzq-small" }, [el("tr", {}, ["Hết hạn (ước)", "CSYT", "Tỉnh", "Hạng BV", "Giá trị (tỷ)", "Hãng chính", "Nhà thầu"].map(function (h) { return el("th", { text: h }); }))].concat(
        sap.slice(0, 20).map(function (x) { return el("tr", {}, [ngay(x.ngay_het_han_uoc), x.csyt, x.tinh, x.hang_bv, so(x.gia_tri_ty, 1), x.hang_chinh, x.nha_thau_chinh].map(function (s) { return el("td", { text: s == null ? "–" : String(s) }); })); })))]));
      box.appendChild(note("Ngày hết hạn ước tính từ ngày trúng thầu + thời gian thực hiện. Khoảng 26% dòng năm 2026 có tên nhà thầu bị lỗi nguồn (ghi địa chỉ)."));
    }
  }

  function veDuBao(box, q) {
    box.lastChild.remove();
    if (q.error) { box.appendChild(loi(q)); return; }
    if (!q.data.length) { box.appendChild(note("Chưa có dự báo. Dự báo sẽ có khi mảng này qua vòng 2 (phân tích chuỗi thời gian).")); return; }
    var groups = {};
    q.data.forEach(function (x) { (groups[x.chi_so + " · " + (x.mo_hinh || "")] = groups[x.chi_so + " · " + (x.mo_hinh || "")] || []).push(x); });
    Object.keys(groups).forEach(function (k) {
      var d = groups[k], W = 640, H = 190, m = { l: 52, r: 10, t: 10, b: 26 };
      var mx = Math.max.apply(null, d.map(function (x) { return Number(x.p90 || x.p50); }));
      var X = function (i) { return m.l + i * (W - m.l - m.r) / Math.max(1, d.length - 1); };
      var Y = function (v) { return H - m.b - (Number(v) / mx) * (H - m.t - m.b); };
      var band = d.map(function (x, i) { return X(i) + "," + Y(x.p90); }).concat(d.slice().reverse().map(function (x, j) { return X(d.length - 1 - j) + "," + Y(x.p10); })).join(" ");
      var line = d.map(function (x, i) { return (i ? "L" : "M") + X(i) + "," + Y(x.p50); }).join("");
      var g = '<polygon points="' + band + '" class="band"/><path d="' + line + '" class="p50"/>';
      [0, mx / 2, mx].forEach(function (v) { g += '<text x="' + (m.l - 6) + '" y="' + (Y(v) + 4) + '" text-anchor="end" class="ax">' + so(v) + "</text>"; });
      d.forEach(function (x, i) { if (String(x.ky).slice(5, 7) === "01") g += '<text x="' + X(i) + '" y="' + (H - 8) + '" text-anchor="middle" class="ax">' + String(x.ky).slice(0, 4) + "</text>"; });
      box.appendChild(el("h4", { text: k }));
      box.appendChild(el("div", { class: "dzq-chart", html: '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Dự báo ' + k.replace(/"/g, "") + '">' + g + "</svg>" }));
      box.appendChild(note("Đường giữa là P50, dải mờ là P10–P90. Nguồn: " + (d[0].nguon || "–") + ". " + (d[0].ghi_chu || "")));
    });
  }

  /* ---------- Điều hướng ---------- */
  function taiDuLieu(cb) {
    sb.from("v_tong_quan_seg").select("*").then(function (r) { if (!r.error) DATA = r.data; cb(); });
  }
  function route() {
    if (!EMAIL) return;
    var seg = decodeURIComponent(location.hash.replace(/^#/, ""));
    if (seg && /^[A-Z]+$/.test(seg)) { if (DATA.length) chiTiet(seg); else taiDuLieu(function () { chiTiet(seg); }); }
    else tongQuan();
  }
  window.addEventListener("hashchange", route);

  function batDau(session) {
    if (!session) { dangNhap(); return; }
    var email = session.user.email;
    sb.from("nguoi_duyet").select("email").then(function (r) {
      if (r.error || !r.data || !r.data.length) { dangNhap("Email " + email + " chưa có quyền xem."); return; }
      EMAIL = email;
      route();
    });
  }
  sb.auth.getSession().then(function (r) { batDau(r.data && r.data.session); });
  sb.auth.onAuthStateChange(function (ev, session) { if (ev === "SIGNED_IN" && !EMAIL) batDau(session); });
})();
