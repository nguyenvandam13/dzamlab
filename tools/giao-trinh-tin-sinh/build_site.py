"""Đưa giáo trình Tin sinh lâm sàng (HTML) lên dzamlab.org, nội dung được mã hóa.

Trang trên site chỉ chứa tiêu đề chương; phần thân chương và dữ liệu tra cứu được mã hóa
AES-256-GCM rồi lưu trong assets/nd/. Khóa giải mã nằm ở bảng Supabase giao_trinh_khoa
(project dzamlab-thi-truong), chỉ người có email trong bảng nguoi_duyet đọc được (RLS),
cùng cơ chế đăng nhập email với mục Theo dõi thị trường.

Cách dùng (khóa không bao giờ ghi vào repo):
  pip install cryptography beautifulsoup4 lxml
  GT_KEY_FILE=/đường/dẫn/tinsinh.key python3 tools/giao-trinh-tin-sinh/build_site.py <thư mục GiaoTrinh-TinSinh> .
Chạy lại khi bản gốc thay đổi: mọi file của gói được ghi đè. Không sửa tay các file sinh ra.
"""
import base64, json, os, re, sys
from bs4 import BeautifulSoup
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

SRC, REPO = sys.argv[1], sys.argv[2]
PKG = "kien-thuc/tin-sinh/giao-trinh"
BASE = "/" + PKG
OUT = os.path.join(REPO, "content", PKG)
A_OUT = os.path.join(OUT, "assets")
ND = os.path.join(A_OUT, "nd")
TODAY = "2026-12-27"
KEY = base64.b64decode(open(os.environ["GT_KEY_FILE"]).read().strip())
assert len(KEY) == 32
TAGS = "[tin-sinh, giao-trinh-tin-sinh]"
SB_URL = "https://wvghavdszqdmaafsbmia.supabase.co"
SB_KEY = "sb_publishable_mv6eOpmhEliAEW1RkoYXiA_YZOAT-Jc"

PARTS = [
    ("1-nen-tang", "Phần I · Nền tảng", "Từ ống máu đến FASTQ, xác suất cho dữ liệu đếm, căn chỉnh, độ phủ, gọi và đánh giá biến thể, chú giải, tái lập.", range(1, 10)),
    ("2-san-khoa", "Phần II · Sản khoa", "cfDNA thai kỳ, NIPT lệch bội, fetal fraction, CNV, định kiểu gen thai, NIPD đơn gen, báo cáo.", range(10, 18)),
    ("3-ung-thu", "Phần III · Ung thư", "Biến thể soma, gọi u–thường, nhiễu kỹ thuật, CNV, ctDNA, fragmentomics, TMB/MSI, MRD.", range(18, 26)),
    ("4-thuc-hanh-tra-cuu", "Phần IV · Thực hành và tra cứu", "Bộ dữ liệu và dự án, từ điển thuật ngữ, ngân hàng câu hỏi và tài liệu tham khảo.", range(26, 29)),
    ("5-chuyen-de-ngs", "Phần V · Chuyên đề NGS lâm sàng và công cụ", "Quy trình xét nghiệm gen, vùng khó, SV và HRD, độ tin cậy dữ liệu, bộ công cụ IGV.", range(29, 34)),
]
PART_OF = {f"{c:02d}": p for p, _, _, cs in PARTS for c in cs}
URLS = {"index.html": BASE + "/"}
URLS.update({f"ch{c}.html": f"{BASE}/{p}/chuong-{c}" for c, p in PART_OF.items()})


def enc(name, text):
    iv = os.urandom(12)
    ct = AESGCM(KEY).encrypt(iv, text.encode("utf8"), None)
    with open(os.path.join(ND, name), "w") as f:
        json.dump({"iv": base64.b64encode(iv).decode(), "ct": base64.b64encode(ct).decode()}, f)


def yq(s):
    return json.dumps(s, ensure_ascii=False)


def stub(page, title, desc, chuong=None):
    fm = ["---", f"title: {yq(title)}", f"description: {yq(desc)}", f"tags: {TAGS}",
          "trang-thai: 🌳 hoàn thiện", f"cap-nhat: {TODAY}"]
    if chuong:
        fm.append(f"chuong: {yq(chuong)}")
    fm.append("---")
    body = f"""<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Literata:opsz,wght@7..72,500;7..72,700&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap">
<link rel="stylesheet" href="{BASE}/assets/style.css">

<div class="gt-ts"><div id="gt-tim"></div><div id="gt-noidung" data-page="{page}"><p class="gt-note">Nội dung giáo trình chỉ dành cho người được cấp quyền. Đang kiểm tra đăng nhập…</p><noscript><p class="gt-note">Cần bật JavaScript để đăng nhập và xem nội dung.</p></noscript></div></div>

<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js"></script>
<script src="{BASE}/assets/khoa.js"></script>

*Biên soạn cùng AI · Dam duyệt*"""
    return "\n".join(fm) + "\n\n" + body + "\n"


def main_html(fname):
    soup = BeautifulSoup(open(os.path.join(SRC, fname), encoding="utf8").read(), "lxml")
    m = soup.find("main")
    h1 = m.find("header", class_="chap").find("h1")
    title = h1.get_text(" ", strip=True)
    h1.decompose()
    return title, m.decode_contents()


def scope_css(css):
    css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
    out, i = [], 0

    def blocks(t):
        res, i, n = [], 0, len(t)
        while i < n:
            j = t.find("{", i)
            if j < 0:
                break
            pre = t[i:j].strip(); d, k = 1, j + 1
            while d:
                d += {"{": 1, "}": -1}.get(t[k], 0); k += 1
            res.append((pre, t[j + 1:k - 1])); i = k
        return res

    DROP = re.compile(r"^(html|body|\.layout.*|h1|#toc a\.ch.*|#toc \.brand.*|#toc \.part|#toc ul\.secs.*)$")

    def sel(pre):
        keep = []
        for p in pre.split(","):
            p = p.strip()
            if not p or DROP.match(p):
                continue
            if p == "#toc":
                continue
            if p in ("main", "*"):
                keep.append(".gt-ts" if p == "main" else ".gt-ts *")
                continue
            p = p.replace("#toc", "#gt-tim")
            p = re.sub(r"(^|[\s>+~])main(?=[\s>.:#\[]|$)", r"\1.gt-ts", p)
            keep.append(p if p.startswith(".gt-ts") else ".gt-ts " + p)
        return ",".join(keep)

    def proc(bs):
        res = []
        for pre, body in bs:
            if pre.startswith("@media"):
                inner = proc(blocks(body))
                if inner:
                    res.append(f"{pre}{{{inner}}}")
            elif pre.startswith("@"):
                continue
            elif pre == ":root":
                res.append(".gt-ts{" + body + "}")
            else:
                s = sel(pre)
                if s:
                    res.append(f"{s}{{{body}}}")
        return "\n".join(res)

    extra = """
/* Quartz đặt màu chữ và fill cho p, li, td, text… theo giao diện sáng/tối; khung giáo trình luôn giữ nền sáng. */
.gt-ts p,.gt-ts li,.gt-ts td,.gt-ts th,.gt-ts dd,.gt-ts dt,.gt-ts h2,.gt-ts h3,.gt-ts h4,.gt-ts summary,.gt-ts span,.gt-ts b,.gt-ts strong,.gt-ts em,.gt-ts i,.gt-ts ol,.gt-ts ul,.gt-ts figcaption,.gt-ts label{color:var(--ink)}
.gt-ts a,.gt-ts a b,.gt-ts a span{color:var(--accent)}
.gt-ts{background:var(--paper) !important;color:var(--ink);font:16px/1.65 var(--sans);border-radius:10px;padding:4px 2px;color-scheme:light}
.gt-ts #gt-tim{position:relative;max-width:420px;margin:0 0 12px}
.gt-ts #gt-tim .search{position:relative}
.gt-ts #gt-tim input{width:100%;padding:8px 10px;border:1px solid var(--line);border-radius:8px;font:14px var(--sans);background:var(--bg);color:var(--ink)}
.gt-ts .gt-note{color:var(--ink2);font-size:.95rem}
.gt-ts .gt-login{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0 18px}
.gt-ts .gt-login input{flex:1 1 240px;padding:8px 10px;border:1px solid var(--line);border-radius:8px;font:15px var(--sans)}
.gt-ts .gt-btn{padding:8px 14px;border-radius:8px;border:1px solid var(--accent);background:var(--accent);color:#fff;font:600 14px var(--sans);cursor:pointer}
.gt-ts .gt-link{background:none;border:none;color:var(--accent);cursor:pointer;font:13px var(--sans);padding:0}
/* Ô định nghĩa thuật ngữ gắn vào <body>, nằm ngoài .gt-ts nên cần kiểu riêng */
.gt-tip{position:absolute;z-index:1000;max-width:340px;background:#1f2528;color:#f1f3f4;font:13.5px/1.5 "IBM Plex Sans",system-ui,sans-serif;padding:8px 11px;border-radius:8px;box-shadow:0 6px 20px rgba(0,0,0,.25);pointer-events:none}
.gt-tip,.gt-tip i,.gt-tip small,.gt-tip br{color:#f1f3f4}
.gt-tip b{color:#9ee3da}
.gt-tip small{opacity:.8}
.gt-ts .gt-bar{display:flex;justify-content:flex-end;gap:10px;font-size:12.5px;color:var(--muted);margin:0 0 6px}
"""
    return "/* Sinh tự động từ assets/style.css của giáo trình gốc (tools/giao-trinh-tin-sinh). */\n" + proc(blocks(css)) + extra


def patch_app(s):
    def sub1(s, a, b):
        assert s.count(a) == 1, a
        return s.replace(a, b)
    s = sub1(s, 'var here = (location.pathname.split("/").pop() || "index.html");\n  if (here.indexOf(".html") < 0) here = "index.html";',
             'var here = window.FB_PAGE || "index.html"; var U = window.GT_URL || function(h){ return h; };')
    s = sub1(s, 'var toc = document.getElementById("toc");', 'var toc = document.getElementById("gt-tim");')
    i = s.index('    toc.appendChild(el("div",{class:"brand"}'); j = s.index("\n", i)
    s = s[:i] + s[j + 1:]
    i = s.index("    var lastPart = null;"); j = s.index("    /* Tìm kiếm */")
    s = s[:i] + s[j:]
    s = sub1(s, 'h:g.f+"#g-"+g.id}', 'h:U(g.f+"#g-"+g.id)}')
    s = sub1(s, 'h:s.f+"#"+s.id}', 'h:U(s.f+"#"+s.id)}')
    s = sub1(s, 'h:c.f}); });', 'h:U(c.f)}); });')
    s = sub1(s, ' || (e.key==="k" && (e.ctrlKey||e.metaKey))', '')
    s = sub1(s, 'var tip = el("div",{class:"tip"});', 'var tip = el("div",{class:"tip gt-tip"});')
    s = sub1(s, 'var main = document.querySelector("main");', 'var main = document.getElementById("gt-noidung");')
    s = sub1(s, 'el("a",{href:p.f}', 'el("a",{href:U(p.f)}')
    s = sub1(s, 'el("a",{href:n.f,class:"next"}', 'el("a",{href:U(n.f),class:"next"}')
    s = sub1(s, 'box.appendChild(el("a",{href:c.f,', 'box.appendChild(el("a",{href:U(c.f),')
    return s


KHOA_JS = r"""/* Mở giáo trình Tin sinh: đăng nhập email (Supabase, dùng chung với Theo dõi thị trường),
   lấy khóa từ bảng giao_trinh_khoa (RLS: chỉ email trong nguoi_duyet), giải mã AES-GCM nội dung chương.
   Sinh tự động bởi tools/giao-trinh-tin-sinh/build_site.py. */
(function () {
  "use strict";
  var URL_SB = "__SB_URL__", KEY = "__SB_KEY__", BASE = "__BASE__", MAP = __MAP__;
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
"""

if __name__ == "__main__":
    import shutil
    if os.path.isdir(OUT):
        shutil.rmtree(OUT)
    os.makedirs(ND)
    A_IN = os.path.join(SRC, "assets")
    data = open(os.path.join(A_IN, "data.js"), encoding="utf8").read()
    data = data[data.index("=") + 1:].strip().rstrip(";")
    D = json.loads(data)
    enc("data.json", json.dumps(D, ensure_ascii=False))
    chaps = {c["f"]: c for c in D["chapters"]}
    # trang giáo trình
    _, h = main_html("index.html")
    t = "Tin sinh lâm sàng: Sản khoa và Ung thư"
    enc("index.json", h)
    with open(os.path.join(OUT, "index.md"), "w", encoding="utf8") as f:
        f.write(stub("index.html", t, "Giáo trình tự học phân tích dữ liệu giải trình tự gen cho người làm xét nghiệm và ứng dụng: nền tảng, sản khoa, ung thư, chuyên đề NGS lâm sàng (cần đăng nhập).").replace(
            "\n*Biên soạn cùng AI", "\n" + "\n".join(f"- [{pt}]({BASE}/{slug}/)" for slug, pt, _, _ in PARTS) + "\n\n*Biên soạn cùng AI"))
    for slug, pt, pdesc, cs in PARTS:
        os.makedirs(os.path.join(OUT, slug), exist_ok=True)
        lines = ["---", f"title: {yq(pt)}", f"description: {yq(pdesc)}", f"tags: {TAGS}", "---", "", pdesc, ""]
        for c in cs:
            code = f"{c:02d}"; fn = f"ch{code}.html"
            t, h = main_html(fn)
            enc(f"ch{code}.json", h)
            title = f"{code} · {t}"
            desc = chaps[fn].get("desc") or t
            with open(os.path.join(OUT, slug, f"chuong-{code}.md"), "w", encoding="utf8") as f:
                f.write(stub(fn, title, desc, code))
            lines.append(f"- [{title}]({BASE}/{slug}/chuong-{code})")
        lines += ["", "Nội dung từng chương cần đăng nhập email.", "", f"[← Về trang giáo trình]({BASE}/)", ""]
        with open(os.path.join(OUT, slug, "index.md"), "w", encoding="utf8") as f:
            f.write("\n".join(lines))
    with open(os.path.join(A_OUT, "style.css"), "w", encoding="utf8") as f:
        f.write(scope_css(open(os.path.join(A_IN, "style.css"), encoding="utf8").read()))
    with open(os.path.join(A_OUT, "app.js"), "w", encoding="utf8") as f:
        f.write("/* Sinh tự động từ app.js của giáo trình gốc (tools/giao-trinh-tin-sinh). */\n" + patch_app(open(os.path.join(A_IN, "app.js"), encoding="utf8").read()))
    shutil.copy(os.path.join(A_IN, "figs.js"), os.path.join(A_OUT, "figs.js"))
    js = KHOA_JS.replace("__SB_URL__", SB_URL).replace("__SB_KEY__", SB_KEY).replace("__BASE__", BASE).replace("__MAP__", json.dumps(URLS, ensure_ascii=False))
    with open(os.path.join(A_OUT, "khoa.js"), "w", encoding="utf8") as f:
        f.write(js)
    print("ok", len(URLS), "trang")
