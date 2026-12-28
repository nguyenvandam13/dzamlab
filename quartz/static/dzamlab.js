/* Hành vi nhỏ của giao diện DzamLab: menu trên điện thoại, nút Tìm ở trang chủ, "Đọc tiếp".
   Sự kiện gắn vào document nên vẫn chạy sau khi chuyển trang kiểu SPA. */
;(function () {
  "use strict"
  var KHOA = "dzamlab-doc-tiep"

  // Cây mục lục tự cuộn tới bài đang đọc bằng scrollIntoView, kéo theo cả trang và che mất tiêu đề
  // bài. Với các mục trong cây, chỉ cuộn khung của cây.
  var cuonGoc = Element.prototype.scrollIntoView
  Element.prototype.scrollIntoView = function () {
    var khung = this.closest(".explorer-content")
    if (!khung) return cuonGoc.apply(this, arguments)
    for (var o = this.parentElement; o && khung.contains(o); o = o.parentElement) {
      if (o.scrollHeight > o.clientHeight && /auto|scroll/.test(getComputedStyle(o).overflowY)) {
        o.scrollTop +=
          this.getBoundingClientRect().top - o.getBoundingClientRect().top - o.clientHeight / 3
        return
      }
    }
  }

  function menu(mo) {
    var nav = document.getElementById("site-nav")
    if (!nav) return
    nav.classList.toggle("mo", mo)
    var nut = nav.querySelector(".site-burger")
    nut.setAttribute("aria-expanded", String(mo))
    nut.setAttribute("aria-label", mo ? "Đóng menu" : "Mở menu")
  }

  document.addEventListener("click", function (ev) {
    var t = ev.target
    if (!t || !t.closest) return
    if (t.closest(".site-burger")) {
      menu(!document.getElementById("site-nav").classList.contains("mo"))
    } else if (t.closest("[data-mo-tim]")) {
      var tim = document.querySelector(".site-nav .search-button")
      if (tim) tim.click()
    }
  })
  document.addEventListener("keydown", function (ev) {
    if (ev.key !== "Escape") return
    menu(false)
    var a = document.activeElement
    if (a && a.closest && a.closest(".site-menu")) a.blur()
  })

  document.addEventListener("nav", function () {
    menu(false)
    var a = document.activeElement
    if (a && a.closest && a.closest(".site-menu")) a.blur()

    try {
      // chỉ nhớ chương giáo trình; lưu ngay trên máy người đọc
      if (/^\/kien-thuc\/[^/]+\/giao-trinh\/[^/]+\/[^/]+/.test(location.pathname)) {
        localStorage.setItem(KHOA, JSON.stringify({ href: location.pathname, ten: document.title }))
      }
      var o = document.getElementById("dz-doc-tiep")
      var luu = JSON.parse(localStorage.getItem(KHOA) || "null")
      if (o && luu && /^\/kien-thuc\//.test(luu.href)) {
        o.href = luu.href
        o.querySelector("span").textContent = luu.ten
        o.hidden = false
      }
    } catch (e) {}
  })
})()
