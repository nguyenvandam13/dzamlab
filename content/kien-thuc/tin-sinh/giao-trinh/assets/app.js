/* Sinh tự động từ app.js của giáo trình gốc (tools/giao-trinh-tin-sinh). */
/* Điều hướng, tìm kiếm, tra thuật ngữ, trắc nghiệm */
(function(){
  var D = window.GT_DATA || {chapters:[],sections:[],gloss:[]};
  var here = window.FB_PAGE || "index.html"; var U = window.GT_URL || function(h){ return h; };
  function el(t, a, h){ var e=document.createElement(t); if(a) for(var k in a) e.setAttribute(k,a[k]); if(h!=null) e.innerHTML=h; return e; }
  function fold(s){ return (s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/đ/g,"d"); }

  /* Mục lục */
  var toc = document.getElementById("gt-tim");
  if (toc){
    var sb = el("div",{class:"search"});
    var inp = el("input",{type:"search",placeholder:"Tìm thuật ngữ, mục…  ( / )","aria-label":"Tìm thuật ngữ"});
    var res = el("div",{class:"results"});
    sb.appendChild(inp); sb.appendChild(res); toc.appendChild(sb);
    /* Tìm kiếm */
    var idx = [];
    D.gloss.forEach(function(g){ idx.push({k:fold(g.term+" "+g.full), t:g.term, s:"Thuật ngữ · "+(g.full||"")+" · chương "+g.n, h:U(g.f+"#g-"+g.id)}); });
    D.sections.forEach(function(s){ idx.push({k:fold(s.t), t:s.sn+" "+s.t, s:"Mục · chương "+s.n, h:U(s.f+"#"+s.id)}); });
    D.chapters.forEach(function(c){ idx.push({k:fold(c.t+" "+(c.desc||"")), t:"Chương "+c.n+": "+c.t, s:c.desc||"", h:U(c.f)}); });
    var sel = -1;
    function run(){
      var q = fold(inp.value.trim()); res.innerHTML=""; sel=-1;
      if (q.length<2){ res.style.display="none"; return; }
      var words = q.split(/\s+/), hits = idx.filter(function(r){ return words.every(function(w){ return r.k.indexOf(w)>=0; }); }).slice(0,30);
      hits.forEach(function(r){ res.appendChild(el("a",{href:r.h},r.t+"<small>"+r.s+"</small>")); });
      if (!hits.length) res.appendChild(el("a",{},"Không tìm thấy<small>thử gõ từ khác, có dấu hoặc không dấu</small>"));
      res.style.display="block";
    }
    inp.addEventListener("input",run);
    inp.addEventListener("keydown",function(e){
      var items = res.querySelectorAll("a[href]");
      if (e.key==="ArrowDown"){ sel=Math.min(sel+1,items.length-1); }
      else if (e.key==="ArrowUp"){ sel=Math.max(sel-1,0); }
      else if (e.key==="Enter" && items.length){ location.href=items[Math.max(sel,0)].getAttribute("href"); return; }
      else if (e.key==="Escape"){ res.style.display="none"; return; } else return;
      items.forEach(function(a,i){ a.classList.toggle("on",i===sel); }); e.preventDefault();
    });
    document.addEventListener("keydown",function(e){
      if ((e.key==="/" && document.activeElement!==inp)){ e.preventDefault(); inp.focus(); }
    });
    document.addEventListener("click",function(e){ if(!sb.contains(e.target)) res.style.display="none"; });
  }

  /* Trang trước / sau */
  var main = document.getElementById("gt-noidung");
  var i = D.chapters.map(function(c){return c.f;}).indexOf(here);
  if (main && i>=0){
    var nav = el("div",{class:"navpn"}), foot = main.querySelector("footer");
    var p = D.chapters[i-1], n = D.chapters[i+1];
    nav.appendChild(p ? el("a",{href:U(p.f)},"<small>‹ Trước</small>"+p.n+". "+p.t) : el("span"));
    if (n) nav.appendChild(el("a",{href:U(n.f),class:"next"},"<small>Tiếp ›</small>"+n.n+". "+n.t));
    main.insertBefore(nav, foot);
  }

  /* Chú thích thuật ngữ viết tắt */
  var tip = el("div",{class:"tip gt-tip"}); tip.style.display="none"; document.body.appendChild(tip);
  var abbr = D.gloss.filter(function(g){ return /^[A-Za-z0-9\-\/]{2,12}$/.test(g.term) && (g.term.match(/[A-Z]/g)||[]).length>=2; });
  abbr.sort(function(a,b){ return b.term.length-a.term.length; });
  if (main && abbr.length){
    var esc = function(s){ return s.replace(/[.*+?^${}()|[\]\\\/]/g,"\\$&"); };
    var re = new RegExp("(^|[^A-Za-z0-9À-ỹ])("+abbr.map(function(g){return esc(g.term);}).join("|")+")(?![A-Za-z0-9À-ỹ])","g");
    var map = {}; abbr.forEach(function(g){ map[g.term]=g; });
    var walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT, {acceptNode:function(n){
      var p=n.parentElement; if(!p) return 2;
      if (p.closest("h1,h2,h3,code,pre,a,abbr,figure,.glossbox,summary,script,style,.eyebrow,footer,.navpn")) return 2;
      return re.test(n.nodeValue) ? 1 : 2; }});
    var nodes=[]; while(walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function(n){
      re.lastIndex=0; var s=n.nodeValue, out=document.createDocumentFragment(), last=0, m;
      while((m=re.exec(s))){ var st=m.index+m[1].length; out.appendChild(document.createTextNode(s.slice(last,st)));
        var g=map[m[2]], a=el("abbr",{class:"g","data-g":g.id},m[2]); out.appendChild(a); last=st+m[2].length; }
      out.appendChild(document.createTextNode(s.slice(last))); n.parentNode.replaceChild(out,n);
    });
  }
  var gmap={}; D.gloss.forEach(function(g){ gmap[g.id]=g; });
  function show(e){ var t=e.target.closest("abbr.g,.chips a[data-g]"); if(!t) return; var g=gmap[t.getAttribute("data-g")]; if(!g) return;
    tip.innerHTML="<b>"+g.term+"</b>"+(g.full?" · <i>"+g.full+"</i>":"")+"<br>"+g.def+"<br><small>Định nghĩa ở chương "+g.n+"</small>";
    var r=t.getBoundingClientRect(); tip.style.display="block";
    tip.style.left=Math.max(8,Math.min(window.scrollX+r.left, window.scrollX+document.documentElement.clientWidth-360))+"px";
    tip.style.top=(window.scrollY+r.bottom+6)+"px"; }
  document.addEventListener("mouseover",show);
  document.addEventListener("mouseout",function(e){ if(e.target.closest&&e.target.closest("abbr.g,.chips a[data-g]")) tip.style.display="none"; });
  document.addEventListener("click",function(e){ if(e.target.closest("abbr.g")){ show(e); } });

  /* Trắc nghiệm */
  var quizzes = document.querySelectorAll(".quiz"), right=0, done=0;
  var board = document.querySelector(".score");
  quizzes.forEach(function(q){
    var ans=q.getAttribute("data-answer");
    q.querySelectorAll("ol.opts li").forEach(function(li){
      li.addEventListener("click",function(){
        if (q.classList.contains("done")) return;
        q.classList.add("done"); done++;
        var ok = li.getAttribute("data-k")===ans; if(ok) right++;
        li.classList.add(ok?"right":"wrong");
        q.querySelector('li[data-k="'+ans+'"]').classList.add("right");
        if (board) board.textContent = "Điểm: "+right+"/"+done+" (tổng "+quizzes.length+" câu)";
      });
    });
  });

  /* Thẻ chương ở trang mở đầu */
  var box = document.getElementById("chapcards");
  if (box) D.chapters.forEach(function(c){ if(c.f==="index.html") return;
    box.appendChild(el("a",{href:U(c.f),class:c.draft?"draft":""},"<small>"+c.part+" · Chương "+c.n+"</small><b>"+c.t+"</b><span>"+(c.desc||"")+"</span>")); });
})();
