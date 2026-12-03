/* Hàng chờ duyệt – theo dõi thị trường xét nghiệm.
   Dữ liệu ở Supabase (project dzamlab-thi-truong). Khóa dưới đây là khóa công khai (publishable):
   quyền đọc/ghi do chính sách RLS quyết định, chỉ email trong bảng nguoi_duyet mới xem và duyệt được. */
(function () {
  "use strict";
  var URL_SB = "https://wvghavdszqdmaafsbmia.supabase.co";
  var KEY = "sb_publishable_mv6eOpmhEliAEW1RkoYXiA_YZOAT-Jc";
  var root = document.getElementById("dz-duyet");
  if (!root || !window.supabase) return;
  var sb = window.supabase.createClient(URL_SB, KEY);
  var LABEL = {};
  var VIEW = "cho";

  var VIEWS = {
    cho: { ten: "Chờ duyệt", loc: function (q) { return q.eq("trang_thai", "TT-NEW").order("ngay_su_kien", { ascending: false }); } },
    docsau: { ten: "Đọc sâu", loc: function (q) { return q.eq("doc_sau", true).order("cap_nhat", { ascending: false }); } },
    daduyet: { ten: "Đã duyệt gần đây", loc: function (q) { return q.in("trang_thai", ["TT-OK", "TT-REJ"]).order("ngay_duyet", { ascending: false }).limit(30); } }
  };
  var CHIEU = { "+": "Thuận", "-": "Nghịch", "0": "Trung tính" };

  function el(tag, attrs, kids) {
    var e = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === "text") e.textContent = attrs[k];
      else if (k.indexOf("on") === 0) e.addEventListener(k.slice(2), attrs[k]);
      else e.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (c) { if (c) e.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return e;
  }
  function nhan(ma) { return LABEL[ma] ? ma + " · " + LABEL[ma] : ma; }
  function chips(list, cls) {
    return el("span", { class: "dzd-chips" }, (list || []).map(function (m) { return el("span", { class: "dzd-chip " + (cls || ""), text: nhan(m), title: m }); }));
  }

  function dangNhap(msg) {
    root.innerHTML = "";
    var input = el("input", { type: "email", placeholder: "Email đăng nhập", autocomplete: "email", class: "dzd-input" });
    var note = el("p", { class: "dzd-note", text: msg || "Trang này chỉ dành cho người duyệt. Nhập email để nhận link đăng nhập." });
    var btn = el("button", { class: "dzd-btn dzd-primary", text: "Gửi link đăng nhập", onclick: function () {
      if (!input.value) return;
      btn.disabled = true;
      sb.auth.signInWithOtp({ email: input.value.trim(), options: { emailRedirectTo: location.origin + location.pathname } }).then(function (r) {
        btn.disabled = false;
        note.textContent = r.error ? "Lỗi: " + r.error.message : "Đã gửi link tới " + input.value + ". Mở email và bấm link để vào trang.";
      });
    } });
    root.appendChild(el("div", { class: "dzd-login" }, [note, input, btn]));
  }

  function thanhTab(email) {
    var tabs = el("div", { class: "dzd-tabs" }, Object.keys(VIEWS).map(function (k) {
      return el("button", { class: "dzd-tab" + (k === VIEW ? " on" : ""), text: VIEWS[k].ten, onclick: function () { VIEW = k; taiTin(email); } });
    }));
    var out = el("button", { class: "dzd-link", text: "Đăng xuất", onclick: function () { sb.auth.signOut().then(function () { dangNhap(); }); } });
    return el("div", { class: "dzd-bar" }, [tabs, el("span", { class: "dzd-who" }, [email + " · ", out])]);
  }

  function the(sk, email) {
    var ghiChu = el("textarea", { class: "dzd-input dzd-ghichu", rows: "2", placeholder: "Ghi chú hoặc nhận định của anh (không bắt buộc). Với \"Sửa nhãn\": ghi nhãn đúng, ví dụ \"chiều -, chủ đề CDE-HSMD-A4\"." });
    var trangThai = el("span", { class: "dzd-status" });
    function bam(hd) {
      if (hd === "sua" && !ghiChu.value.trim()) { trangThai.textContent = "Ghi nhãn cần sửa vào ô ghi chú trước."; ghiChu.focus(); return; }
      var row = { ma_sk: sk.ma_sk, hanh_dong: hd, ghi_chu: ghiChu.value.trim() || null };
      if (hd === "sua") row.sua = { yeu_cau: ghiChu.value.trim() };
      trangThai.textContent = "Đang lưu…";
      sb.from("duyet").insert(row).then(function (r) {
        if (r.error) { trangThai.textContent = "Lỗi: " + r.error.message; return; }
        trangThai.textContent = { dong_y: "Đã đồng ý ✓", sua: "Đã gửi yêu cầu sửa ✓", loai: "Đã loại ✓", doc_sau: "Đã đánh dấu đọc sâu ✓" }[hd];
        card.classList.add("dzd-done");
      });
    }
    var meta = [sk.ngay_su_kien, sk.ten_nguon, "Hạng " + (sk.hang_nguon || "?"), sk.loai_sk, (CHIEU[sk.chieu] || sk.chieu) + (sk.cuong_do ? " · cường độ " + sk.cuong_do : "")].filter(Boolean).join(" · ");
    var card = el("article", { class: "dzd-card" }, [
      el("div", { class: "dzd-ma", text: sk.ma_sk + (sk.tin_cay != null ? " · AI tin cậy " + sk.tin_cay : "") + (sk.trang_thai !== "TT-NEW" ? " · " + sk.trang_thai : "") }),
      el("h3", {}, [sk.url ? el("a", { href: sk.url, target: "_blank", rel: "noopener", text: sk.tieu_de }) : sk.tieu_de]),
      el("div", { class: "dzd-meta", text: meta }),
      sk.trich ? el("blockquote", { class: "dzd-trich", text: sk.trich }) : null,
      sk.tom_tat ? el("p", { text: sk.tom_tat }) : null,
      el("div", { class: "dzd-tags" }, [chips(sk.chu_de, "cde"), chips(sk.phan_khuc), chips(sk.truc, "truc")]),
      sk.ghi_chu ? el("p", { class: "dzd-note", text: "AI ghi chú: " + sk.ghi_chu }) : null,
      ghiChu,
      el("div", { class: "dzd-actions" }, [
        el("button", { class: "dzd-btn dzd-ok", text: "Đồng ý", onclick: function () { bam("dong_y"); } }),
        el("button", { class: "dzd-btn", text: "Sửa nhãn", onclick: function () { bam("sua"); } }),
        el("button", { class: "dzd-btn dzd-no", text: "Loại", onclick: function () { bam("loai"); } }),
        el("button", { class: "dzd-btn", text: "Đọc sâu", onclick: function () { bam("doc_sau"); } }),
        trangThai
      ])
    ]);
    return card;
  }

  function taiTin(email) {
    root.innerHTML = "";
    root.appendChild(thanhTab(email));
    var list = el("div", { class: "dzd-list" }, [el("p", { class: "dzd-note", text: "Đang tải…" })]);
    root.appendChild(list);
    VIEWS[VIEW].loc(sb.from("su_kien").select("*")).then(function (r) {
      list.innerHTML = "";
      if (r.error) { list.appendChild(el("p", { class: "dzd-note", text: "Lỗi: " + r.error.message })); return; }
      if (!r.data.length) {
        list.appendChild(el("p", { class: "dzd-note", text: VIEW === "cho" ? "Không còn tin chờ duyệt." : "Chưa có tin." }));
        return;
      }
      if (VIEW === "cho") list.appendChild(el("p", { class: "dzd-note", text: r.data.length + " tin chờ duyệt. Tin hạng A có độ tin cậy từ 0,8 tự duyệt sau 7 ngày." }));
      r.data.forEach(function (sk) { list.appendChild(the(sk, email)); });
    });
  }

  function batDau(session) {
    if (!session) { dangNhap(); return; }
    var email = session.user.email;
    sb.from("nguoi_duyet").select("email").then(function (r) {
      if (r.error || !r.data || !r.data.length) { dangNhap("Email " + email + " chưa có quyền duyệt."); return; }
      sb.from("tu_vung").select("ma,nhan_vi").in("bo", ["CDE", "SEG", "TRUC"]).then(function (t) {
        (t.data || []).forEach(function (x) { LABEL[x.ma] = x.nhan_vi; });
        taiTin(email);
      });
    });
  }

  sb.auth.getSession().then(function (r) { batDau(r.data && r.data.session); });
  sb.auth.onAuthStateChange(function (ev, session) { if (ev === "SIGNED_IN") batDau(session); });
})();
