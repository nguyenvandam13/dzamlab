/* Sinh tự động từ app.js của giáo trình gốc (tools/giao-trinh-khoa-hoc). */
(function(){
var D=window.KT||{ch:[],g:[]};
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
function nz(s){return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"d")}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
var toc=$("#gt-tim");
if(toc){
 var q=el("input");q.id="q";q.type="search";q.placeholder="Tìm thuật ngữ, chương ( / )";q.setAttribute("aria-label","Tìm thuật ngữ");toc.appendChild(q);
 var res=el("div");res.id="res";toc.appendChild(res); q.oninput=function(){var v=nz(q.value.trim());res.textContent="";if(!v)return;var n=0;
  function add(h,t,d){if(n++>40)return;var a=el("a","",t);a.href=h;a.appendChild(el("small","",d));res.appendChild(a)}
  D.g.forEach(function(g){if(nz(g.t+" "+g.e).indexOf(v)>=0)add(g.f+"#g-"+g.i,g.t,g.d)});
  D.ch.forEach(function(c){if(nz(c.t).indexOf(v)>=0)add(c.f,c.n+" "+c.t,"Chương");c.s.forEach(function(s){if(nz(s[1]).indexOf(v)>=0)add(c.f+"#"+s[0],s[1],(c.n.charAt(0)==="T"?"Thực hành "+c.n.charAt(1):"Chương "+c.n))})});
  if(!n)res.appendChild(el("p","","Không thấy. Thử từ ngắn hơn."))};
 document.addEventListener("keydown",function(e){if((e.key==="/"&&!/INPUT|TEXTAREA/.test(document.activeElement.tagName))){e.preventDefault();q.focus()}});
}
var box=$("#chapcards");if(box)D.ch.forEach(function(c){if(!c.n)return;var a=el("a");a.href=c.f;a.appendChild(el("small","",(c.n.charAt(0)==="T"?"Thực hành "+c.n.charAt(1):"Chương "+c.n)));a.appendChild(el("b","",c.t));a.appendChild(el("span","",c.d));box.appendChild(a)});
// thuật ngữ
var tip=el("div");tip.id="gt-tip";document.body.appendChild(tip);
var gs=D.g.slice().sort(function(a,b){return b.t.length-a.t.length}).filter(function(g){return g.a&&!/^(Hồ|Ca|Việc|Làn|Kẹt|Cổng|Đối chiếu)$/.test(g.t)});
var L="A-Za-zÀ-ỹ0-9";
if(gs.length){var by={};var alt=[];gs.forEach(function(g){by[g.t]=g;alt.push(g.t);var c=g.t.charAt(1);if(c!==c.toUpperCase()||c===" "){var y=g.t.charAt(0).toLowerCase()+g.t.slice(1);if(y!==g.t){by[y]=g;alt.push(y)}}});
 var re=new RegExp("(^|[^"+L+"])("+alt.map(function(g){return g.replace(/[.*+?^${}()|[\]\\\/]/g,"\\$&")}).join("|")+")(?=$|[^"+L+"])");
 var sec={};$$("#gt-noidung p,#gt-noidung li,#gt-noidung td").forEach(function(p){if(p.closest(".glossbox,.eq,.gtab,.calc,.quiz"))return;
  var w=document.createTreeWalker(p,NodeFilter.SHOW_TEXT),ns=[];while(w.nextNode())ns.push(w.currentNode);
  ns.forEach(function(n){if(n.parentNode.closest("a,code,abbr,summary"))return;var m=re.exec(n.nodeValue);if(!m)return;var g=by[m[2]];sec[g.i]=(sec[g.i]||0)+1;if(sec[g.i]>4)return;
   var i=m.index+m[1].length,r=n.splitText(i);r.splitText(m[2].length);var ab=el("abbr","g",m[2]);ab.tabIndex=0;ab.dataset.i=g.i;r.parentNode.replaceChild(ab,r)})});
 var show=function(e){var a=e.target.closest&&e.target.closest("abbr.g");if(!a){tip.style.display="none";return}var g=by[a.textContent];tip.textContent=g.e+": "+g.d;tip.style.display="block";var r=a.getBoundingClientRect();tip.style.left=Math.max(8,Math.min(scrollX+r.left,scrollX+innerWidth-345))+"px";tip.style.top=(scrollY+r.bottom+6)+"px"};
 ["mouseover","focusin","click"].forEach(function(t){document.addEventListener(t,show)})}
// trắc nghiệm
$$(".tukt,.bank").forEach(function(t){var qs=$$(".quiz",t),sc=$(".score",t),ok=0,n=0;qs.forEach(function(z){$$("button",z).forEach(function(b){b.onclick=function(){if(z.classList.contains("done"))return;z.classList.add("done");n++;var r=z.dataset.answer;if(b.dataset.k===r)ok++;else b.classList.add("w");$('button[data-k="'+r+'"]',z).classList.add("r");if(sc)sc.textContent="Đúng "+ok+" trên "+n+" câu đã làm (tổng "+qs.length+" câu)."}})})});
// máy tính
function F(x,d){if(!isFinite(x))return "không xác định";return x.toLocaleString("vi-VN",{maximumFractionDigits:d||0})}
var C={
ltl:{i:[["n","Đơn vào mỗi ngày làm việc",40],["w","Số đơn đang mở lúc này",80],["h","Giờ làm việc mỗi ngày",8],["m","Hẹn giao (giờ làm việc)",16]],
 f:function(v){var t=v.n>0?v.w/v.n:NaN;return [["Thời gian trung bình một đơn nằm trong hệ thống",F(t,2)+" ngày"],["Quy ra giờ làm việc",F(t*v.h,1)+" giờ"],["So với giờ hẹn",t*v.h>v.m?"Trung bình đã vượt hẹn":"Trung bình còn trong hẹn, chưa nói gì về phần đuôi"],["Muốn trung bình bằng nửa giờ hẹn, chỉ nên để mở",F(v.n*v.m/2/v.h)+" đơn"]]}},
fe:{i:[["a","Phút làm thật của một ca",85],["b","Thời gian từ đầu tới cuối (giờ làm việc)",16],["x","Bớt được bao nhiêu % giờ LÀM",20],["y","Bớt được bao nhiêu % giờ CHỜ",20]],
 f:function(v){var l=v.a/60,c=v.b-l;return [["Hiệu suất dòng",F(l/v.b*100,1)+"%"],["Giờ chờ",F(c,1)+" giờ"],["Nếu chỉ làm nhanh hơn, ca xong trong",F(v.b-l*v.x/100,1)+" giờ"],["Nếu chỉ bớt chờ, ca xong trong",F(v.b-c*v.y/100,1)+" giờ"]]}},
cap:{i:[["a","Bước 1: phút một ca",11],["p","Bước 1: số người",2],["b","Bước 2: phút một ca",18],["q","Bước 2: số người",3],["c","Bước 3: phút một ca",48],["r","Bước 3: số người",6],["g","Giờ hữu ích mỗi người mỗi ngày",5.6],["d","Ca vào mỗi ngày",40]],
 f:function(v){var k=[[v.a,v.p],[v.b,v.q],[v.c,v.r]].map(function(z){return z[0]>0?z[1]*v.g*60/z[0]:Infinity}),m=Math.min.apply(0,k),i=k.indexOf(m);return [["Sức làm ba bước (ca mỗi ngày)",k.map(function(x){return F(x)}).join(" / ")],["Nút cổ chai","Bước "+(i+1)],["Sức làm cả quy trình",F(m,1)+" ca mỗi ngày"],["Độ bận của nút cổ chai",F(v.d/m*100)+"%"],["Kết luận",v.d>=m?"Quá tải, hàng chờ dài mãi":v.d/m>.85?"Chưa quá tải nhưng rất dễ dồn":"Còn chỗ thở"]]}},
no:{i:[["h","Hạn mức nợ của khách (triệu)",800],["n","Đang nợ (triệu)",760],["d","Giá trị đơn mới (triệu)",70],["q","Số ngày quá hạn dài nhất",20],["k","Khách đang chờ kết quả cấp cứu? (1 có, 0 không)",0]],
 f:function(v){var t=(v.n+v.d)/v.h*100,r;if(v.k>=1)r=["Giao ngay, báo trưởng phòng tài chính trong ngày","Quy tắc 1"];else if(v.q>90)r=["Chuyển trưởng phòng tài chính","Quy tắc 2"];else if(t<=100)r=["Tự động duyệt","Quy tắc 3"];else if(t<=110&&v.q<=30)r=["Tự động duyệt, gửi thông báo","Quy tắc 4"];else r=["Chuyển trưởng phòng tài chính","Quy tắc 5"];return [["Nợ sau đơn này so với hạn mức",F(t,1)+"%"],["Kết quả",r[0]],["Dòng áp dụng trong bảng",r[1]]]}},
tdh:{i:[["n","Số ca mỗi năm",9600],["a","Phút làm tay mỗi ca",3],["p","Phần ca máy làm được (%)",85],["e","Phần ca máy làm sai, phải sửa tay (%)",2],["s","Phút sửa một ca sai",25],["v","Tiền làm (triệu đồng)",85],["m","Tiền nuôi mỗi năm (triệu đồng)",24],["g","Chi phí một giờ người (nghìn đồng)",321],["w","Phần giờ tiết kiệm thật sự được dùng lại (%)",50]],
 f:function(v){var h=v.n*v.p/100*(v.a-v.e/100*v.s)/60,t=h*v.g/1000*v.w/100-v.m;return [["Giờ tiết kiệm ròng mỗi năm",F(h)+" giờ"],["Quy ra tiền, sau khi trừ phần không dùng lại được",F(h*v.g/1000*v.w/100)+" triệu đ"],["Còn lại sau tiền nuôi",F(t)+" triệu đ mỗi năm"],["Thu lại vốn sau",t>0?F(v.v/t*12)+" tháng":"không bao giờ"],["Phần ca sai để lợi ích bằng 0",F(v.a/v.s*100,1)+"%"]]}},
von:{i:[["v","Vốn bỏ ra (triệu đồng)",152],["t","Tiền mặt thêm mỗi năm (triệu đồng)",280],["n","Tiền nuôi mỗi năm (triệu đồng)",30],["g","Giờ giải phóng mỗi năm",1200],["c","Chi phí một giờ (nghìn đồng)",321],["u","Phần giờ có việc khác để dùng (%)",0],["d","Đạt được bao nhiêu % kế hoạch",60],["r","Tỉ lệ chiết khấu (%)",12]],
 f:function(v){var x=v.t*v.d/100-v.n,y=x+v.g*v.d/100*v.c/1000*v.u/100,q=v.r/100,a=q?(1-Math.pow(1+q,-3))/q:3,b=(v.t+v.g*v.c/1000*v.u/100)*a;return [["Tiền mặt ròng mỗi năm",F(x)+" triệu đ"],["Hoàn vốn theo tiền mặt",x>0?F(v.v/x*12)+" tháng":"không bao giờ"],["NPV 3 năm, chỉ tính tiền mặt",F(x*a-v.v)+" triệu đ"],["NPV 3 năm, tính cả giờ dùng lại được",F(y*a-v.v)+" triệu đ"],["Phải đạt tối thiểu bao nhiêu % kế hoạch",b>0?F((v.v+v.n*a)/b*100)+"%":"–"]]}},
kt:{i:[["n","Số ca một năm",9600],["p","Tỉ lệ sai thật (%)",3.5],["k","Số ca lấy ra kiểm",60]],
 f:function(v){var q=1-v.p/100,z=1.96*Math.sqrt(v.p/100*q/Math.max(1,v.k))*100;return [["Khả năng không thấy ca sai nào",F(Math.pow(q,v.k)*100,1)+"%"],["Số ca sai trung bình trong mẫu",F(v.k*v.p/100,1)],["Khoảng dao động của tỉ lệ đo được","±"+F(z,1)+" điểm phần trăm"],["Cần kiểm bao nhiêu ca để 95% chắc chắn gặp ít nhất một",v.p>0&&v.p<100?F(Math.ceil(Math.log(.05)/Math.log(q))):"–"],["Số ca sai cả năm, nếu tỉ lệ đúng như trên",F(v.n*v.p/100)]]}}};
$$("[data-calc]").forEach(function(b){var c=C[b.dataset.calc],g=el("div","grid"),o=el("div","out"),I={};if(!c)return;
 c.i.forEach(function(x){var l=el("label","",x[1]),n=el("input");n.type="number";n.step="any";n.value=x[2];n.oninput=run;l.appendChild(n);g.appendChild(l);I[x[0]]=n});b.appendChild(g);b.appendChild(o);
 function run(){var v={};for(var k in I)v[k]=parseFloat(I[k].value)||0;o.textContent="";c.f(v).forEach(function(r){var d=el("div");d.appendChild(el("span","",r[0]));d.appendChild(el("b","",r[1]));o.appendChild(d)})}run()});

})();
