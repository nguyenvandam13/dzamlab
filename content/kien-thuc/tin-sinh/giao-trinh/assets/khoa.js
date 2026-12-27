/* Mở giáo trình Tin sinh: đăng nhập email (Supabase, dùng chung với Theo dõi thị trường),
   lấy khóa từ bảng giao_trinh_khoa (RLS: chỉ email trong nguoi_duyet), giải mã AES-GCM nội dung chương.
   Sinh tự động bởi tools/giao-trinh-tin-sinh/build_site.py. */
(function () {
  "use strict";
  var URL_SB = "https://wvghavdszqdmaafsbmia.supabase.co", KEY = "sb_publishable_mv6eOpmhEliAEW1RkoYXiA_YZOAT-Jc", BASE = "/kien-thuc/tin-sinh/giao-trinh", MAP = {"index.html": "/kien-thuc/tin-sinh/giao-trinh/", "ch01.html": "/kien-thuc/tin-sinh/giao-trinh/1-nen-tang/chuong-01", "ch02.html": "/kien-thuc/tin-sinh/giao-trinh/1-nen-tang/chuong-02", "ch03.html": "/kien-thuc/tin-sinh/giao-trinh/1-nen-tang/chuong-03", "ch04.html": "/kien-thuc/tin-sinh/giao-trinh/1-nen-tang/chuong-04", "ch05.html": "/kien-thuc/tin-sinh/giao-trinh/1-nen-tang/chuong-05", "ch06.html": "/kien-thuc/tin-sinh/giao-trinh/1-nen-tang/chuong-06", "ch07.html": "/kien-thuc/tin-sinh/giao-trinh/1-nen-tang/chuong-07", "ch08.html": "/kien-thuc/tin-sinh/giao-trinh/1-nen-tang/chuong-08", "ch09.html": "/kien-thuc/tin-sinh/giao-trinh/1-nen-tang/chuong-09", "ch10.html": "/kien-thuc/tin-sinh/giao-trinh/2-san-khoa/chuong-10", "ch11.html": "/kien-thuc/tin-sinh/giao-trinh/2-san-khoa/chuong-11", "ch12.html": "/kien-thuc/tin-sinh/giao-trinh/2-san-khoa/chuong-12", "ch13.html": "/kien-thuc/tin-sinh/giao-trinh/2-san-khoa/chuong-13", "ch14.html": "/kien-thuc/tin-sinh/giao-trinh/2-san-khoa/chuong-14", "ch15.html": "/kien-thuc/tin-sinh/giao-trinh/2-san-khoa/chuong-15", "ch16.html": "/kien-thuc/tin-sinh/giao-trinh/2-san-khoa/chuong-16", "ch17.html": "/kien-thuc/tin-sinh/giao-trinh/2-san-khoa/chuong-17", "ch18.html": "/kien-thuc/tin-sinh/giao-trinh/3-ung-thu/chuong-18", "ch19.html": "/kien-thuc/tin-sinh/giao-trinh/3-ung-thu/chuong-19", "ch20.html": "/kien-thuc/tin-sinh/giao-trinh/3-ung-thu/chuong-20", "ch21.html": "/kien-thuc/tin-sinh/giao-trinh/3-ung-thu/chuong-21", "ch22.html": "/kien-thuc/tin-sinh/giao-trinh/3-ung-thu/chuong-22", "ch23.html": "/kien-thuc/tin-sinh/giao-trinh/3-ung-thu/chuong-23", "ch24.html": "/kien-thuc/tin-sinh/giao-trinh/3-ung-thu/chuong-24", "ch25.html": "/kien-thuc/tin-sinh/giao-trinh/3-ung-thu/chuong-25", "ch26.html": "/kien-thuc/tin-sinh/giao-trinh/4-thuc-hanh-tra-cuu/chuong-26", "ch27.html": "/kien-thuc/tin-sinh/giao-trinh/4-thuc-hanh-tra-cuu/chuong-27", "ch28.html": "/kien-thuc/tin-sinh/giao-trinh/4-thuc-hanh-tra-cuu/chuong-28", "ch29.html": "/kien-thuc/tin-sinh/giao-trinh/5-chuyen-de-ngs/chuong-29", "ch30.html": "/kien-thuc/tin-sinh/giao-trinh/5-chuyen-de-ngs/chuong-30", "ch31.html": "/kien-thuc/tin-sinh/giao-trinh/5-chuyen-de-ngs/chuong-31", "ch32.html": "/kien-thuc/tin-sinh/giao-trinh/5-chuyen-de-ngs/chuong-32", "ch33.html": "/kien-thuc/tin-sinh/giao-trinh/5-chuyen-de-ngs/chuong-33"};
  var root = document.getElementById("gt-noidung");
  if (!root) return;
  var page = root.getAttribute("data-page") || "index.html";
  window.FB_PAGE = page; window.FB_LOADED = location.pathname;
  window.GT_URL = function (h) {
    var m = /^([^#]*)(#.*)?$/.exec(h || ""), p = m[1], hs = m[2] || "";
    if (!p || p === page) return hs || "#";
    return MAP[p] ? MAP[p] + hs : h;
  };
  if (!window.supabase || !window.crypto || !crypto.subtle) { root.innerHTML = "<p class='gt-note'>Trình duyệt không hỗ trợ giải mã nội dung.</p>"; return; }
  var sb = window.supabase.createClient(URL_SB, KEY);
  var started = false;
  function b64(s) { var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  function giaiMa(key, name) {
    return fetch(BASE + "/assets/nd/" + name, { cache: "no-cache" }).then(function (r) { if (!r.ok) throw new Error("tải " + name); return r.json(); })
      .then(function (j) { return key.then(function (k) { return crypto.subtle.decrypt({ name: "AES-GCM", iv: b64(j.iv) }, k, b64(j.ct)); }); })
      .then(function (buf) { return new TextDecoder().decode(buf); });
  }
  function nap(src) { return new Promise(function (res) { var s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = res; document.body.appendChild(s); }); }
  function note(t) { root.innerHTML = ""; var p = document.createElement("p"); p.className = "gt-note"; p.textContent = t; root.appendChild(p); return p; }
  function dangNhap(msg) {
    started = false;
    note(msg || "Giáo trình chỉ dành cho người được cấp quyền. Nhập email để nhận link đăng nhập (dùng chung với mục Theo dõi thị trường).");
    var box = document.createElement("div"); box.className = "gt-login";
    var inp = document.createElement("input"); inp.type = "email"; inp.placeholder = "Email đăng nhập"; inp.autocomplete = "email";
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
    var out = document.createElement("button"); out.className = "gt-link"; out.textContent = "Đăng xuất";
    out.onclick = function () { sb.auth.signOut().then(function () { location.reload(); }); };
    bar.appendChild(who); bar.appendChild(out); root.parentNode.insertBefore(bar, root);
  }
  function mo(session) {
    if (!session) { dangNhap(); return; }
    if (started) return; started = true;
    note("Đang mở giáo trình…");
    sb.from("giao_trinh_khoa").select("khoa").eq("goi", "tin-sinh").maybeSingle().then(function (r) {
      if (r.error || !r.data) {
        var p = note("Tài khoản " + (session.user && session.user.email || "") + " chưa được cấp quyền xem giáo trình. ");
        var o = document.createElement("button"); o.className = "gt-link"; o.textContent = "Đăng xuất";
        o.onclick = function () { sb.auth.signOut().then(function () { location.reload(); }); }; p.appendChild(o);
        return;
      }
      var key = crypto.subtle.importKey("raw", b64(r.data.khoa), "AES-GCM", false, ["decrypt"]);
      Promise.all([giaiMa(key, page.replace(".html", ".json")), giaiMa(key, "data.json")]).then(function (v) {
        window.GT_DATA = JSON.parse(v[1]);
        root.innerHTML = v[0];
        Array.prototype.forEach.call(root.querySelectorAll("a[href]"), function (a) {
          var h = a.getAttribute("href"); if (/^(ch\d\d|index)\.html(#|$)/.test(h)) a.setAttribute("href", window.GT_URL(h));
        });
        thanh(session.user && session.user.email);
        return nap(BASE + "/assets/app.js").then(function () { return nap(BASE + "/assets/figs.js"); });
      }).then(function () {
        /* Quartz đặt fill cho mọi thẻ <text>; chuyển màu của hình sang style để giữ đúng màu */
        Array.prototype.forEach.call(root.querySelectorAll("svg text[fill], svg tspan[fill]"), function (t) { t.style.fill = t.getAttribute("fill"); });
        if (location.hash) { var t = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (t) t.scrollIntoView(); }
      }).catch(function (e) { note("Không mở được nội dung (" + e.message + "). Thử tải lại trang."); started = false; });
    });
  }
  sb.auth.getSession().then(function (r) { mo(r.data && r.data.session); });
  sb.auth.onAuthStateChange(function (ev, session) { if (ev === "SIGNED_IN") mo(session); });
})();
