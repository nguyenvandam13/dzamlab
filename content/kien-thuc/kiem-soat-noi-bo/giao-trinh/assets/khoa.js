/* Mở giáo trình Kiểm soát nội bộ và quản trị rủi ro cho công ty nhập khẩu, phân phối thiết bị y tế: đăng nhập email (Supabase, dùng chung với Theo dõi thị trường),
   lấy khóa từ bảng giao_trinh_khoa (RLS: chỉ email trong nguoi_duyet), giải mã AES-GCM nội dung chương.
   Sinh tự động bởi tools/giao-trinh-khoa-hoc/build_site.py. */
(function () {
  "use strict";
  var URL_SB = "https://wvghavdszqdmaafsbmia.supabase.co", KEY = "sb_publishable_mv6eOpmhEliAEW1RkoYXiA_YZOAT-Jc", BASE = "/kien-thuc/kiem-soat-noi-bo/giao-trinh", GOI = "kiem-soat-noi-bo";
  var root = document.getElementById("gt-noidung");
  if (!root) return;
  var page = root.getAttribute("data-page") || "index";
  window.FB_LOADED = location.pathname;
  function note(t) { root.innerHTML = ""; var p = document.createElement("p"); p.className = "gt-note"; p.textContent = t; root.appendChild(p); return p; }
  if (!window.supabase || !window.crypto || !crypto.subtle) { note("Trình duyệt không hỗ trợ giải mã nội dung."); return; }
  var sb = window.supabase.createClient(URL_SB, KEY);
  var started = false;
  function b64(s) { var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  function giaiMa(key, name) {
    return fetch(BASE + "/assets/nd/" + name + ".json", { cache: "no-cache" }).then(function (r) { if (!r.ok) throw new Error("tải " + name); return r.json(); })
      .then(function (j) { return key.then(function (k) { return crypto.subtle.decrypt({ name: "AES-GCM", iv: b64(j.iv) }, k, b64(j.ct)); }); });
  }
  function chu(buf) { return new TextDecoder().decode(buf); }
  function nap(src) { return new Promise(function (res, rej) { var s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = function () { rej(new Error("tải " + src.split("/").pop())); }; document.body.appendChild(s); }); }
  function nutDangXuat() {
    var o = document.createElement("button"); o.className = "gt-link"; o.textContent = "Đăng xuất";
    o.onclick = function () { sb.auth.signOut().then(function () { location.reload(); }); };
    return o;
  }
  function dangNhap(msg) {
    started = false;
    note(msg || "Giáo trình chỉ dành cho người được cấp quyền. Nhập email để nhận link đăng nhập (dùng chung với mục Theo dõi thị trường).");
    var box = document.createElement("div"); box.className = "gt-login";
    var inp = document.createElement("input"); inp.type = "email"; inp.placeholder = "Email đăng nhập"; inp.autocomplete = "email"; inp.setAttribute("aria-label", "Email đăng nhập");
    var btn = document.createElement("button"); btn.className = "gt-btn"; btn.textContent = "Gửi link đăng nhập";
    btn.onclick = function () {
      var e = inp.value.trim(); if (!e) return; btn.disabled = true;
      sb.auth.signInWithOtp({ email: e, options: { emailRedirectTo: location.origin + location.pathname } }).then(function (r) {
        btn.disabled = false;
        if (r.error) dangNhap("Không gửi được link: " + r.error.message);
        else note("Đã gửi link đăng nhập tới " + e + ". Mở email trên thiết bị này và bấm vào link.");
      });
    };
    inp.addEventListener("keydown", function (ev) { if (ev.key === "Enter") btn.click(); });
    box.appendChild(inp); box.appendChild(btn); root.appendChild(box);
  }
  function thanh(email) {
    var bar = document.createElement("div"); bar.className = "gt-bar";
    var who = document.createElement("span"); who.textContent = email || "";
    bar.appendChild(who); bar.appendChild(nutDangXuat()); root.parentNode.insertBefore(bar, root);
  }
  /* File Excel đi kèm cũng được mã hóa: giải mã trong trình duyệt rồi mới lưu về máy */
  function taiFile(key) {
    root.addEventListener("click", function (ev) {
      var a = ev.target.closest && ev.target.closest("a[data-tai]"); if (!a) return;
      ev.preventDefault();
      var name = a.getAttribute("data-tai");
      giaiMa(key, name.toLowerCase()).then(function (buf) {
        var u = URL.createObjectURL(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
        var d = document.createElement("a"); d.href = u; d.download = name; document.body.appendChild(d); d.click(); d.remove();
        setTimeout(function () { URL.revokeObjectURL(u); }, 60000);
      }).catch(function (e) { a.textContent = "Không tải được " + name + " (" + e.message + ")"; });
    });
  }
  function mo(session) {
    if (!session) { dangNhap(); return; }
    if (started) return; started = true;
    note("Đang mở giáo trình…");
    sb.from("giao_trinh_khoa").select("khoa").eq("goi", GOI).maybeSingle().then(function (r) {
      if (r.error || !r.data) {
        note("Tài khoản " + (session.user && session.user.email || "") + " chưa được cấp quyền xem giáo trình. ").appendChild(nutDangXuat());
        return;
      }
      var key = crypto.subtle.importKey("raw", b64(r.data.khoa), "AES-GCM", false, ["decrypt"]);
      return Promise.all([giaiMa(key, page), giaiMa(key, "data")]).then(function (v) {
        window.KT = JSON.parse(chu(v[1]));
        root.innerHTML = chu(v[0]);
        thanh(session.user && session.user.email);
        taiFile(key);
        return nap(BASE + "/assets/app.js").then(function () { return nap(BASE + "/assets/figs.js"); });
      }).then(function () {
        /* Quartz đặt fill cho mọi thẻ <text>; chuyển màu của hình sang style để giữ đúng màu */
        Array.prototype.forEach.call(root.querySelectorAll("svg text[fill]"), function (t) { t.style.fill = t.getAttribute("fill"); });
        if (location.hash) { var t = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (t) t.scrollIntoView(); }
      });
    }).catch(function (e) { note("Không mở được nội dung (" + e.message + "). Thử tải lại trang."); started = false; });
  }
  sb.auth.getSession().then(function (r) { mo(r.data && r.data.session); });
  sb.auth.onAuthStateChange(function (ev, session) { if (ev === "SIGNED_IN") mo(session); });
})();
