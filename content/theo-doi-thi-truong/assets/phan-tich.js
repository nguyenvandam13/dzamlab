/* Phân tích tương tác (kiểu BI) – theo dõi thị trường xét nghiệm.
   Dữ liệu ở Supabase (project dzamlab-thi-truong), khóa công khai: quyền đọc do RLS quyết định,
   chỉ email trong bảng nguoi_duyet mới thấy số liệu. Bấm thanh trên biểu đồ để lọc chéo. */
(function () {
  "use strict";
  var URL_SB = "https://wvghavdszqdmaafsbmia.supabase.co";
  var KEY = "sb_publishable_mv6eOpmhEliAEW1RkoYXiA_YZOAT-Jc";
  var root = document.getElementById("dz-bi");
  if (!root || !window.supabase) return;
  var sb = window.supabase.createClient(URL_SB, KEY);
  var D = { thau: null, tin: null, hq: null, hqn: null, db: null, label: {} };
  var TABS = { thau: "Thầu", tin: "Tin thị trường", hq: "Nhập khẩu", dubao: "Dự báo" };
  var TAB = (location.hash || "").slice(1);
  if (!TABS[TAB]) TAB = "thau";
  var EMAIL = "";

  /* ---------- tiện ích ---------- */
  function el(tag, attrs, kids) {
    var e = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false) return;
      if (k === "text") e.textContent = v;
      else if (k.indexOf("on") === 0) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v);
    });
    (kids || []).forEach(function (c) { if (c != null && c !== false) e.appendChild(typeof c === "string" || typeof c === "number" ? document.createTextNode(String(c)) : c); });
    return e;
  }
  var nf1 = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 1 });
  var nf0 = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 0 });
  function f1(x) { return nf1.format(x || 0); }
  function f0(x) { return nf0.format(x || 0); }
  function pct(a, b) { return b ? nf1.format(100 * a / b) + "%" : "–"; }
  function thang(s) { return s ? s.slice(5, 7) + "/" + s.slice(0, 4) : ""; }
  function sum(rows, k) { var s = 0; for (var i = 0; i < rows.length; i++) s += +rows[i][k] || 0; return s; }
  function group(rows, key, val) {
    var m = {};
    rows.forEach(function (r) { var k = typeof key === "function" ? key(r) : r[key]; m[k] = (m[k] || 0) + (val ? (+r[val] || 0) : 1); });
    return Object.keys(m).map(function (k) { return { k: k, v: m[k] }; }).sort(function (a, b) { return b.v - a.v; });
  }
  async function loadAll(table, cols, order) {
    var out = [], step = 1000, from = 0;
    for (;;) {
      var q = sb.from(table).select(cols).range(from, from + step - 1);
      if (order) q = q.order(order);
      var r = await q;
      if (r.error) throw r.error;
      out = out.concat(r.data || []);
      if (!r.data || r.data.length < step) break;
      from += step;
    }
    return out;
  }
  function taiCSV(name, rows, cols) {
    var esc = function (v) { v = v == null ? "" : String(v); return /[",;\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    var txt = "﻿" + cols.join(",") + "\n" + rows.map(function (r) { return cols.map(function (c) { return esc(r[c]); }).join(","); }).join("\n");
    var a = el("a", { href: URL.createObjectURL(new Blob([txt], { type: "text/csv;charset=utf-8" })), download: name });
    document.body.appendChild(a); a.click(); a.remove();
  }

  /* ---------- biểu đồ ---------- */
  // Thanh ngang, bấm để lọc chéo. items: [{k, v, lbl?}], sel: Set
  function hbar(items, sel, onPick, fmt, top) {
    var max = items.reduce(function (m, x) { return Math.max(m, x.v); }, 0) || 1;
    var shown = items.slice(0, top || 12);
    var rest = items.slice(top || 12);
    if (rest.length) shown.push({ k: "__khac", lbl: "Khác (" + rest.length + ")", v: rest.reduce(function (s, x) { return s + x.v; }, 0), off: true });
    var g = el("div", { class: "dzb-hb", role: "list" });
    shown.forEach(function (x) {
      var on = sel && sel.has(x.k), dim = sel && sel.size && !on;
      var b = el("button", { class: on ? "row-on" : dim ? "row-off" : "", title: (x.lbl || x.k) + ": " + fmt(x.v), "aria-pressed": on ? "true" : "false",
        onclick: x.off || !onPick ? null : function () { onPick(x.k); } }, [
        el("span", { class: "k", text: x.lbl || x.k }),
        el("span", { class: "t" }, [el("span", { class: "f", style: "display:block;width:" + Math.max(1, 100 * x.v / max) + "%" })]),
        el("span", { class: "v", text: fmt(x.v) })
      ]);
      g.appendChild(b);
    });
    if (!items.length) g.appendChild(el("span", { class: "dzb-mute", text: "Không có dữ liệu theo bộ lọc." }));
    return g;
  }
  // Cột theo thời gian. pts: [{k (YYYY-MM-DD), v, lo?, hi?, fc?}]
  function cols(pts, fmt, onPick, sel) {
    var max = pts.reduce(function (m, p) { return Math.max(m, p.hi != null ? p.hi : p.v); }, 0) || 1;
    var wrap = el("div", {}), c = el("div", { class: "dzb-col" }), ax = el("div", { class: "dzb-axis" });
    var every = Math.max(1, Math.ceil(pts.length / 12));
    pts.forEach(function (p, i) {
      var dim = sel && sel.size && !sel.has(p.k);
      var col = el("div", { title: thang(p.k) + ": " + fmt(p.v) + (p.hi != null ? " (P10–P90: " + fmt(p.lo) + "–" + fmt(p.hi) + ")" : ""), style: onPick ? "cursor:pointer" : null, onclick: onPick ? function () { onPick(p.k); } : null });
      if (p.hi != null) {
        col.appendChild(el("i", { class: "lo", style: "position:absolute;bottom:" + (100 * p.lo / max) + "%;left:20%;right:20%;height:" + (100 * (p.hi - p.lo) / max) + "%" }));
      }
      col.appendChild(el("i", { class: p.fc ? "fc" : "", style: "height:" + (100 * p.v / max) + "%;position:relative;opacity:" + (dim ? 0.35 : 1) }));
      c.appendChild(col);
      ax.appendChild(el("span", { text: i % every === 0 ? thang(p.k) : "" }));
    });
    wrap.appendChild(c); wrap.appendChild(ax);
    return wrap;
  }
  function card(title, sub, body, wide) {
    return el("section", { class: "dzb-card" + (wide ? " dzb-wide" : "") }, [el("h3", { text: title }), sub ? el("p", { class: "dzb-sub", text: sub }) : null, body]);
  }
  function kpi(v, l, s, cls) {
    return el("div", { class: "dzb-kpi" }, [el("div", { class: "dzb-kpi-v", text: v }), el("div", { class: "dzb-kpi-l", text: l }), s ? el("div", { class: "dzb-kpi-s " + (cls || ""), text: s }) : null]);
  }
  // Bộ lọc nhiều lựa chọn dạng thả xuống
  function slicer(name, values, set, onChange) {
    var d = el("details", { class: "dzb-sl" + (set.size ? " has" : "") });
    d.appendChild(el("summary", { text: name + (set.size ? " (" + set.size + ")" : "") + " ▾" }));
    var pop = el("div", { class: "dzb-pop" }), listEl = el("div");
    var search = values.length > 12 ? el("input", { class: "dzb-input", type: "search", placeholder: "Tìm…" }) : null;
    function ve() {
      listEl.innerHTML = "";
      var q = search ? search.value.trim().toLowerCase() : "";
      values.filter(function (v) { return !q || v.toLowerCase().indexOf(q) >= 0; }).slice(0, 300).forEach(function (v) {
        var cb = el("input", { type: "checkbox" }); cb.checked = set.has(v);
        cb.addEventListener("change", function () { cb.checked ? set.add(v) : set.delete(v); onChange(); });
        listEl.appendChild(el("label", {}, [cb, D.label[v] ? v + " · " + D.label[v] : v]));
      });
    }
    if (search) { search.addEventListener("input", ve); pop.appendChild(search); }
    pop.appendChild(el("button", { class: "dzb-link", text: "Bỏ chọn", onclick: function () { set.clear(); onChange(); } }));
    pop.appendChild(listEl); ve();
    d.appendChild(pop);
    return d;
  }
  document.addEventListener("click", function (e) {
    root.querySelectorAll(".dzb-sl[open]").forEach(function (d) { if (!d.contains(e.target)) d.removeAttribute("open"); });
  });
  function chipBar(dims, F, labels, redraw) {
    var bar = el("div", { class: "dzb-chips" });
    var any = false;
    dims.forEach(function (dm) {
      F[dm].forEach(function (v) {
        any = true;
        bar.appendChild(el("button", { class: "dzb-chip", title: "Bỏ lọc này", text: labels[dm] + ": " + (dm === "thang" ? thang(v) : v) + " ✕", onclick: function () { F[dm].delete(v); redraw(); } }));
      });
    });
    if (any) bar.appendChild(el("button", { class: "dzb-link", text: "Xóa tất cả bộ lọc", onclick: function () { dims.forEach(function (dm) { F[dm].clear(); }); redraw(); } }));
    else bar.appendChild(el("span", { class: "dzb-mute", text: "Chưa lọc. Bấm vào thanh trên biểu đồ hoặc chọn ở ô lọc để lọc chéo cả trang." }));
    return bar;
  }
  function toggle(set, v) { set.has(v) ? set.delete(v) : set.add(v); }

  /* ---------- Tab Thầu ---------- */
  var FT = { tinh: new Set(), hang_bv: new Set(), nhom_sp: new Set(), hang_sx: new Set(), thang: new Set() };
  var LT = { tinh: "Tỉnh", hang_bv: "Tuyến", nhom_sp: "Nhóm SP", hang_sx: "Hãng", thang: "Tháng" };
  var RT = { tu: "", den: "" };
  function locThau(except) {
    return D.thau.filter(function (r) {
      if (RT.tu && r.thang < RT.tu) return false;
      if (RT.den && r.thang > RT.den) return false;
      for (var dm in FT) { if (dm !== except && FT[dm].size && !FT[dm].has(r[dm])) return false; }
      return true;
    });
  }
  function veThau(box) {
    var redraw = function () { veThau(box); };
    box.innerHTML = "";
    var months = Array.from(new Set(D.thau.map(function (r) { return r.thang; }))).sort();
    var uniq = function (k) { return Array.from(new Set(D.thau.map(function (r) { return r[k]; }))).sort(function (a, b) { return a.localeCompare(b, "vi"); }); };
    var tuSel = el("select", { "aria-label": "Từ tháng" }), denSel = el("select", { "aria-label": "Đến tháng" });
    [["", "Từ đầu"]].concat(months.map(function (m) { return [m, thang(m)]; })).forEach(function (o) { var op = el("option", { value: o[0], text: o[1] }); if (o[0] === RT.tu) op.selected = true; tuSel.appendChild(op); });
    [["", "Đến nay"]].concat(months.map(function (m) { return [m, thang(m)]; })).forEach(function (o) { var op = el("option", { value: o[0], text: o[1] }); if (o[0] === RT.den) op.selected = true; denSel.appendChild(op); });
    tuSel.onchange = function () { RT.tu = tuSel.value; redraw(); };
    denSel.onchange = function () { RT.den = denSel.value; redraw(); };
    box.appendChild(el("div", { class: "dzb-slicers" }, [
      el("span", { class: "dzb-range" }, ["Thời gian trúng thầu", tuSel, "→", denSel]),
      slicer("Tỉnh", uniq("tinh"), FT.tinh, redraw),
      slicer("Tuyến", uniq("hang_bv"), FT.hang_bv, redraw),
      slicer("Nhóm SP", uniq("nhom_sp"), FT.nhom_sp, redraw),
      slicer("Hãng", uniq("hang_sx"), FT.hang_sx, redraw),
      el("button", { class: "dzb-btn", text: "Tải CSV đã lọc", onclick: function () { taiCSV("thau_da_loc.csv", locThau(), ["thang", "tinh", "hang_bv", "nhom_sp", "hang_sx", "gia_tri_ty", "so_dong"]); } })
    ]));
    box.appendChild(chipBar(Object.keys(FT), FT, LT, redraw));

    var rows = locThau();
    var tong = sum(rows, "gia_tri_ty"), dong = sum(rows, "so_dong");
    // So cùng kỳ: mỗi tháng đang chọn so với đúng tháng đó năm trước (chỉ tính tháng có cả hai năm)
    var ms = Array.from(new Set(rows.map(function (r) { return r.thang; })));
    var allM = new Set(D.thau.map(function (r) { return r.thang; }));
    var lui = function (m) { return (+m.slice(0, 4) - 1) + m.slice(4); };
    var cmp = new Set(ms.filter(function (m) { return allM.has(lui(m)); }));
    var prevM = new Set(Array.from(cmp).map(lui));
    var cur = sum(rows.filter(function (r) { return cmp.has(r.thang); }), "gia_tri_ty");
    var prev = sum(D.thau.filter(function (r) {
      if (!prevM.has(r.thang)) return false;
      for (var dm in FT) { if (dm !== "thang" && FT[dm].size && !FT[dm].has(r[dm])) return false; }
      return true;
    }), "gia_tri_ty");
    var byHang = group(rows, "hang_sx", "gia_tri_ty");
    var d = prev && cmp.size ? (cur - prev) / prev * 100 : null;
    box.appendChild(el("div", { class: "dzb-kpis" }, [
      kpi(f1(tong) + " tỷ", "Giá trị trúng thầu", d == null ? "Không có kỳ trước để so" : (d >= 0 ? "▲ " : "▼ ") + f1(Math.abs(d)) + "% so cùng kỳ (" + cmp.size + " tháng)", d == null ? "" : d >= 0 ? "up" : "dn"),
      kpi(f0(dong), "Dòng trúng thầu", ms.length + " tháng có dữ liệu"),
      kpi(f0(byHang.length), "Hãng có mặt", byHang[0] ? "Dẫn đầu: " + byHang[0].k : ""),
      kpi(byHang[0] ? pct(byHang[0].v, tong) : "–", "Thị phần hãng dẫn đầu", byHang[1] ? "Thứ hai: " + byHang[1].k + " " + pct(byHang[1].v, tong) : "")
    ]));

    var fmtTy = function (v) { return f1(v) + " tỷ"; };
    var pick = function (dm) { return function (k) { toggle(FT[dm], k); redraw(); }; };
    var g = el("div", { class: "dzb-grid" });
    var rT = locThau("thang");
    var tpts = group(rT, "thang", "gia_tri_ty").sort(function (a, b) { return a.k < b.k ? -1 : 1; });
    g.appendChild(card("Giá trị theo tháng trúng thầu", "Bấm cột để chọn tháng (chọn được nhiều tháng).", cols(tpts, fmtTy, pick("thang"), FT.thang), true));
    var rH = locThau("hang_sx"), tH = sum(rH, "gia_tri_ty");
    g.appendChild(card("Hãng", "Thị phần theo giá trị; bấm để lọc.", hbar(group(rH, "hang_sx", "gia_tri_ty"), FT.hang_sx, pick("hang_sx"), function (v) { return f1(v) + " tỷ · " + pct(v, tH); }, 12)));
    g.appendChild(card("Tỉnh / thành", "34 tỉnh mới.", hbar(group(locThau("tinh"), "tinh", "gia_tri_ty"), FT.tinh, pick("tinh"), fmtTy, 12)));
    g.appendChild(card("Tuyến bệnh viện", "Hạng G0–G5, tư nhân…", hbar(group(locThau("hang_bv"), "hang_bv", "gia_tri_ty"), FT.hang_bv, pick("hang_bv"), fmtTy, 12)));
    g.appendChild(card("Nhóm sản phẩm", "Dữ liệu hiện chỉ có mảng CORE.", hbar(group(locThau("nhom_sp"), "nhom_sp", "gia_tri_ty"), FT.nhom_sp, pick("nhom_sp"), fmtTy, 12)));

    // Ma trận hãng × năm
    var years = Array.from(new Set(rows.map(function (r) { return r.thang.slice(0, 4); }))).sort();
    var totY = {}; years.forEach(function (y) { totY[y] = 0; });
    var mat = {};
    rows.forEach(function (r) { var y = r.thang.slice(0, 4); totY[y] += +r.gia_tri_ty; (mat[r.hang_sx] = mat[r.hang_sx] || {})[y] = (mat[r.hang_sx][y] || 0) + (+r.gia_tri_ty); });
    var tb = el("table", { class: "dzb-tbl" });
    tb.appendChild(el("thead", {}, [el("tr", {}, [el("th", { text: "Hãng" })].concat(years.map(function (y) { return el("th", { class: "n", text: y + " (tỷ · %)" }); })))]));
    var body = el("tbody");
    byHang.slice(0, 15).forEach(function (h) {
      body.appendChild(el("tr", {}, [el("td", { text: h.k })].concat(years.map(function (y) { var v = (mat[h.k] || {})[y] || 0; return el("td", { class: "n", text: v ? f1(v) + " · " + pct(v, totY[y]) : "–" }); }))));
    });
    tb.appendChild(body);
    g.appendChild(card("Ma trận hãng × năm", "15 hãng lớn nhất theo bộ lọc. Năm 2026 tính đến tháng 10.", el("div", { class: "dzb-scroll" }, [tb]), true));
    box.appendChild(g);
    box.appendChild(el("p", { class: "dzb-note", text: "Nguồn: file thầu anh cung cấp (bảng thau_dong, gộp theo tháng). Số được làm mới khi nạp file thầu mới." }));
  }

  /* ---------- Tab Tin thị trường ---------- */
  var FN = { seg: new Set(), loai_th: new Set(), chieu: new Set(), hang_nguon: new Set() };
  var LN = { seg: "Mảng", loai_th: "Loại tín hiệu", chieu: "Chiều", hang_nguon: "Hạng nguồn" };
  var CH = { "+": "Thuận", "-": "Nghịch", "0": "Trung tính" };
  function locTin(except) {
    return D.tin.filter(function (r) { for (var dm in FN) { if (dm !== except && FN[dm].size && !FN[dm].has(r[dm])) return false; } return true; });
  }
  function veTin(box) {
    var redraw = function () { veTin(box); };
    box.innerHTML = "";
    var uniq = function (k) { return Array.from(new Set(D.tin.map(function (r) { return r[k]; }).filter(Boolean))).sort(); };
    box.appendChild(el("div", { class: "dzb-slicers" }, [
      slicer("Mảng", uniq("seg"), FN.seg, redraw), slicer("Loại tín hiệu", uniq("loai_th"), FN.loai_th, redraw),
      slicer("Chiều", uniq("chieu"), FN.chieu, redraw), slicer("Hạng nguồn", uniq("hang_nguon"), FN.hang_nguon, redraw)
    ]));
    box.appendChild(chipBar(Object.keys(FN), FN, LN, redraw));
    var rows = locTin();
    var ids = new Set(rows.map(function (r) { return r.ma_sk; }));
    var pos = new Set(rows.filter(function (r) { return r.chieu === "+"; }).map(function (r) { return r.ma_sk; })).size;
    var neg = new Set(rows.filter(function (r) { return r.chieu === "-"; }).map(function (r) { return r.ma_sk; })).size;
    box.appendChild(el("div", { class: "dzb-kpis" }, [
      kpi(f0(ids.size), "Tin đã duyệt", "Một tin có thể thuộc nhiều mảng"),
      kpi(f0(pos), "Tin thuận", "Theo góc nhìn nhà phân phối", "up"),
      kpi(f0(neg), "Tin nghịch", "", "dn"),
      kpi(f1(sum(rows, "trong_luong")), "Tổng trọng lượng", "Hạng nguồn × cường độ")
    ]));
    var pick = function (dm) { return function (k) { toggle(FN[dm], k); redraw(); }; };
    var g = el("div", { class: "dzb-grid" });
    var wk = function (r) { var d = new Date(r.ngay + "T00:00:00"); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
    var wpts = group(rows, wk).sort(function (a, b) { return a.k < b.k ? -1 : 1; });
    var wc = cols(wpts, function (v) { return f0(v) + " tin-mảng"; });
    wc.querySelectorAll(".dzb-axis span").forEach(function (s, i) { if (s.textContent) s.textContent = wpts[i].k.slice(8, 10) + "/" + wpts[i].k.slice(5, 7); });
    g.appendChild(card("Tin theo tuần", "Đếm theo cặp tin × mảng, tuần bắt đầu thứ Hai.", wc, true));
    g.appendChild(card("Mảng", "Bấm để lọc.", hbar(group(locTin("seg"), "seg"), FN.seg, pick("seg"), f0, 16)));
    g.appendChild(card("Loại tín hiệu", "", hbar(group(locTin("loai_th"), "loai_th"), FN.loai_th, pick("loai_th"), f0, 8)));
    g.appendChild(card("Chiều tác động", "", hbar(group(locTin("chieu"), "chieu").map(function (x) { x.lbl = CH[x.k] || x.k; return x; }), FN.chieu, pick("chieu"), f0, 5)));
    g.appendChild(card("Hạng nguồn", "", hbar(group(locTin("hang_nguon"), "hang_nguon"), FN.hang_nguon, pick("hang_nguon"), f0, 5)));
    var seen = {}, list = el("ul", { class: "dzb-list" });
    rows.slice().sort(function (a, b) { return a.ngay < b.ngay ? 1 : -1; }).forEach(function (r) {
      if (seen[r.ma_sk]) { seen[r.ma_sk].push(r.seg); return; }
      seen[r.ma_sk] = [r.seg];
      var segs = seen[r.ma_sk];
      var li = el("li", {}, [
        el("span", { class: "dzb-tag " + (r.chieu === "+" ? "p" : r.chieu === "-" ? "m" : ""), text: CH[r.chieu] || r.chieu || "?" }),
        r.url ? el("a", { href: r.url, target: "_blank", rel: "noopener", text: r.tieu_de }) : r.tieu_de
      ]);
      var meta = el("small");
      li.appendChild(meta);
      li._fill = function () { meta.textContent = [r.ngay, r.ten_nguon, "Hạng " + (r.hang_nguon || "?"), r.loai_th, segs.join(", ")].filter(Boolean).join(" · "); };
      list.appendChild(li);
    });
    list.querySelectorAll("li").forEach(function (li) { li._fill(); });
    g.appendChild(card("Danh sách tin", ids.size + " tin theo bộ lọc, mới nhất trước.", list, true));
    box.appendChild(g);
  }

  /* ---------- Tab Nhập khẩu ---------- */
  var HQY = "";
  function veHQ(box) {
    box.innerHTML = "";
    var pts = D.hq.map(function (r) { return { k: r.ky, v: +r.doi_ung_trieu_usd }; });
    var last12 = pts.slice(-12), prev12 = pts.slice(-24, -12);
    var s12 = last12.reduce(function (s, p) { return s + p.v; }, 0), p12 = prev12.reduce(function (s, p) { return s + p.v; }, 0);
    var dd = p12 ? (s12 - p12) / p12 * 100 : null;
    box.appendChild(el("div", { class: "dzb-kpis" }, [
      kpi(f1(s12) + " tr USD", "12 tháng gần nhất (số đối ứng)", last12.length ? thang(last12[0].k) + " – " + thang(last12[last12.length - 1].k) : ""),
      kpi(dd == null ? "–" : (dd >= 0 ? "▲ " : "▼ ") + f1(Math.abs(dd)) + "%", "So với 12 tháng trước đó", "", dd == null ? "" : dd >= 0 ? "up" : "dn"),
      kpi(f1(s12 / 0.635) + " tr USD", "Ước theo số VN báo cáo (÷ 0,635)", "Tỷ lệ đối ứng/VN trung bình 5 năm")
    ]));
    var g = el("div", { class: "dzb-grid" });
    g.appendChild(card("Thuốc thử HS 3822 nhập vào VN theo tháng", "Triệu USD, FOB, theo số các nước báo xuất sang VN (trễ 3–6 tháng).", cols(pts, function (v) { return f1(v) + " tr USD"; }), true));
    var years = Array.from(new Set(D.hqn.map(function (r) { return String(r.nam); }))).sort();
    if (!HQY) HQY = years[years.length - 1] || "";
    var ysel = el("select", { "aria-label": "Năm" });
    years.forEach(function (y) { var o = el("option", { value: y, text: y }); if (y === HQY) o.selected = true; ysel.appendChild(o); });
    ysel.onchange = function () { HQY = ysel.value; veHQ(box); };
    var nuoc = D.hqn.filter(function (r) { return String(r.nam) === HQY && r.nguon === "doi-ung"; }).map(function (r) { return { k: r.nuoc_ten || r.nuoc_iso, v: +r.trieu_usd }; }).sort(function (a, b) { return b.v - a.v; });
    var tN = nuoc.reduce(function (s, x) { return s + x.v; }, 0);
    g.appendChild(card("Nước xuất xứ", "", el("div", {}, [el("p", { class: "dzb-range" }, ["Năm ", ysel]), hbar(nuoc, null, null, function (v) { return f1(v) + " tr · " + pct(v, tN); }, 12)])));
    box.appendChild(g);
    box.appendChild(el("p", { class: "dzb-note", text: "Nguồn: UN Comtrade (bảng hq_comtrade), cập nhật ngày 22 hằng tháng." }));
  }

  /* ---------- Tab Dự báo ---------- */
  var DBK = "";
  function veDB(box) {
    box.innerHTML = "";
    var keys = Array.from(new Set(D.db.map(function (r) { return r.seg + " · " + r.chi_so; })));
    if (!keys.length) { box.appendChild(el("p", { class: "dzb-note", text: "Chưa có dự báo nào trong bảng du_bao." })); return; }
    if (!DBK || keys.indexOf(DBK) < 0) DBK = keys[0];
    var sel = el("select", { "aria-label": "Chỉ số dự báo" });
    keys.forEach(function (k) { var o = el("option", { value: k, text: k }); if (k === DBK) o.selected = true; sel.appendChild(o); });
    sel.onchange = function () { DBK = sel.value; veDB(box); };
    box.appendChild(el("div", { class: "dzb-slicers" }, [el("span", { class: "dzb-range" }, ["Chỉ số ", sel])]));
    var rows = D.db.filter(function (r) { return r.seg + " · " + r.chi_so === DBK; }).sort(function (a, b) { return a.ky < b.ky ? -1 : 1; });
    var unit = rows[0] && rows[0].don_vi || "";
    var fm = function (v) { return f0(v) + " " + unit; };
    var yrs = {};
    rows.forEach(function (r) { var y = r.ky.slice(0, 4); yrs[y] = yrs[y] || { p50: 0, n: 0 }; yrs[y].p50 += +r.p50; yrs[y].n++; });
    var pk = rows.reduce(function (m, r) { return !m || +r.p50 > +m.p50 ? r : m; }, null);
    box.appendChild(el("div", { class: "dzb-kpis" }, Object.keys(yrs).map(function (y) { return kpi(f0(yrs[y].p50), "Tổng P50 năm " + y, yrs[y].n + " tháng dự báo"); }).concat(pk ? [kpi(f0(pk.p50), "Tháng đỉnh P50", thang(pk.ky) + " · P90 " + f0(pk.p90))] : [])));
    var pts = rows.map(function (r) { return { k: r.ky, v: +r.p50, lo: +r.p10, hi: +r.p90 }; });
    var g = el("div", { class: "dzb-grid" });
    g.appendChild(card("P50 và khoảng P10–P90 theo tháng", rows[0] ? "Mô hình: " + (rows[0].mo_hinh || "") : "", cols(pts, fm), true));
    var tb = el("table", { class: "dzb-tbl" });
    tb.appendChild(el("thead", {}, [el("tr", {}, ["Tháng", "P10", "P50", "P90"].map(function (h, i) { return el("th", { class: i ? "n" : null, text: h }); }))]));
    var b = el("tbody");
    rows.forEach(function (r) { b.appendChild(el("tr", {}, [el("td", { text: thang(r.ky) }), el("td", { class: "n", text: f0(r.p10) }), el("td", { class: "n", text: f0(r.p50) }), el("td", { class: "n", text: f0(r.p90) })])); });
    tb.appendChild(b);
    g.appendChild(card("Bảng số", "", el("div", { class: "dzb-scroll" }, [tb]), true));
    box.appendChild(g);
    box.appendChild(el("p", { class: "dzb-note", text: "Nguồn: bảng du_bao (vòng 2). Số test theo chặng sẽ thêm khi anh chốt hệ số quy đổi." }));
  }

  /* ---------- khung trang ---------- */
  var body;
  function veTab() {
    root.querySelectorAll(".dzb-tab").forEach(function (b) { b.classList.toggle("on", b.dataset.t === TAB); });
    body.innerHTML = "";
    var need = { thau: "thau", tin: "tin", hq: "hq", dubao: "db" }[TAB];
    if (!D[need]) { body.appendChild(el("p", { class: "dzb-note", text: "Đang tải dữ liệu…" })); taiDuLieu(TAB).then(veTab, loi); return; }
    ({ thau: veThau, tin: veTin, hq: veHQ, dubao: veDB })[TAB](body);
  }
  function loi(e) { body.innerHTML = ""; body.appendChild(el("p", { class: "dzb-note", text: "Lỗi tải dữ liệu: " + (e && e.message || e) + ". Thử tải lại trang." })); }
  async function taiDuLieu(t) {
    if (t === "thau") D.thau = (await loadAll("thau_bi", "thang,tinh,hang_bv,nhom_sp,hang_sx,gia_tri_ty,so_dong")).map(function (r) { r.gia_tri_ty = +r.gia_tri_ty; return r; });
    if (t === "tin") {
      D.tin = await loadAll("v_tin_seg", "seg,ma_sk,ngay,tieu_de,url,ten_nguon,hang_nguon,loai_th,chieu,trong_luong");
      try { var tv = await sb.from("tu_vung").select("ma,nhan_vi").eq("bo", "SEG"); (tv.data || []).forEach(function (x) { D.label[x.ma] = x.nhan_vi; }); } catch (e) { /* nhãn không bắt buộc */ }
    }
    if (t === "hq") { D.hq = await loadAll("v_hq_thang", "ky,doi_ung_trieu_usd", "ky"); D.hqn = await loadAll("v_hq_nuoc_nam", "nguon,nam,nuoc_iso,nuoc_ten,trieu_usd"); }
    if (t === "dubao") D.db = await loadAll("du_bao", "seg,chi_so,ky,p10,p50,p90,don_vi,mo_hinh", "ky");
    if (t === "thau" && !D.thau.length) { D.thau = null; throw new Error("Không thấy dữ liệu. Email này có trong danh sách người duyệt không?"); }
  }
  function khung(email) {
    root.innerHTML = "";
    var tabs = el("div", { class: "dzb-tabs", role: "tablist" }, Object.keys(TABS).map(function (k) {
      return el("button", { class: "dzb-tab", role: "tab", "data-t": k, text: TABS[k], onclick: function () { TAB = k; history.replaceState(null, "", "#" + k); veTab(); } });
    }));
    var out = el("button", { class: "dzb-link", text: "Đăng xuất", onclick: function () { sb.auth.signOut().then(function () { dangNhap(); }); } });
    root.appendChild(el("div", { class: "dzb-bar" }, [tabs, el("span", { class: "dzb-who" }, [email + " · ", out])]));
    body = el("div");
    root.appendChild(body);
    veTab();
  }
  function dangNhap(msg) {
    root.innerHTML = "";
    var input = el("input", { type: "email", placeholder: "Email đăng nhập", autocomplete: "email", class: "dzb-input" });
    var note = el("p", { class: "dzb-note", text: msg || "Trang này chỉ dành cho người duyệt. Nhập email để nhận link đăng nhập (dùng chung với trang Hàng chờ duyệt)." });
    var btn = el("button", { class: "dzb-btn dzb-primary", text: "Gửi link đăng nhập", onclick: function () {
      if (!input.value) return;
      btn.disabled = true;
      sb.auth.signInWithOtp({ email: input.value.trim(), options: { emailRedirectTo: location.origin + location.pathname } }).then(function (r) {
        btn.disabled = false;
        note.textContent = r.error ? "Lỗi: " + r.error.message : "Đã gửi link tới " + input.value + ". Mở email và bấm link để vào trang.";
      });
    } });
    root.appendChild(el("div", { class: "dzb-login" }, [note, input, btn]));
  }
  var started = false;
  function batDau(session) {
    if (!session) { started = false; dangNhap(); return; }
    if (started && EMAIL === session.user.email) return;
    started = true; EMAIL = session.user.email;
    khung(EMAIL);
  }
  sb.auth.getSession().then(function (r) { batDau(r.data && r.data.session); });
  sb.auth.onAuthStateChange(function (_e, session) { batDau(session); });
})();
