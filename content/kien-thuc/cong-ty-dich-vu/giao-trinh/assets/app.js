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
var gs=D.g.slice().sort(function(a,b){return b.t.length-a.t.length}).filter(function(g){return g.a});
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
ln:{i:[["m","Biên lợi nhuận trên phí (%)",20],["r","Giá giờ thực nhận (nghìn đồng)",800],["h","Giờ phục vụ khách mỗi người mỗi năm",1000],["l","Số người trên một người đứng đầu",8]],
 f:function(v){var p=v.m/100*v.r*v.h*v.l/1000;return [["Phí mỗi người mỗi năm",F(v.r*v.h/1000)+" triệu đ"],["Phí mỗi người đứng đầu",F(v.r*v.h*v.l/1000)+" triệu đ"],["Lợi nhuận mỗi người đứng đầu",F(p)+" triệu đ"],["Nếu giá giờ tăng 10%, chi phí giữ nguyên",F(p+.1*v.r*v.h*v.l/1000)+" triệu đ"],["Nếu giờ phục vụ tăng 10%, chi phí giữ nguyên",F(p+.1*v.r*v.h*v.l/1000)+" triệu đ"]]}},
gia:{i:[["a","Giờ chuyên gia trưởng",40],["b","Giờ trưởng nhóm",120],["c","Giờ chuyên viên",160],["o","Tiền ngoài (triệu đồng)",12.5],["x","Dự phòng vượt giờ (%)",15],["m","Biên mong muốn trên giá (%)",40],["g","Giá khách chấp nhận (triệu đồng)",260]],
 f:function(v){var k=(v.a*584+v.b*448+v.c*300)/1000*(1+v.x/100)+v.o,s=v.m<100?k/(1-v.m/100):NaN,h=v.a+v.b+v.c;return [["Chi phí gồm dự phòng",F(k,1)+" triệu đ"],["Giá để đạt biên mong muốn",F(s,1)+" triệu đ"],["Biên ở giá khách chấp nhận",v.g>0?F((v.g-k)/v.g*100,1)+"%":"–"],["Giá giờ thực nhận",h>0?F((v.g-v.o)/(h*(1+v.x/100))*1000)+" nghìn đ":"–"],["Vượt giờ tối đa trước khi lỗ",F(((v.g-v.o)/((v.a*584+v.b*448+v.c*300)/1000)-1)*100)+"%"]]}},
sla:{i:[["c","Số người cùng làm được dòng máy này",2],["n","Số ca mỗi tháng",25],["t","Giờ một ca, gồm đi đường",7],["h","Giờ hữu ích mỗi người mỗi tháng",103],["s","Cam kết có mặt trong (giờ làm việc)",8]],
 f:function(v){var c=Math.max(1,Math.round(v.c)),a=v.n*v.t/v.h,r=a/c;if(r>=1)return [["Độ bận",F(r*100)+"%"],["Kết luận","Quá tải: hàng đợi dài mãi"]];var s=0,q=1;for(var k=0;k<c;k++){if(k)q*=a/k;s+=q}var z=q*a/c*c/(c-a),p=z/(s+z),w=p*v.t/(c-a),e=p*Math.exp(-(c-a)*v.s/v.t);return [["Độ bận",F(r*100)+"%"],["Khả năng phải chờ",F(p*100)+"%"],["Chờ trung bình",F(w,1)+" giờ làm việc"],["Khả năng chờ quá cam kết",F(e*100,1)+"%"],["Số ca trễ mỗi tháng",F(e*v.n,1)]]}},
da:{i:[["g","Giá hợp đồng (triệu đồng)",260],["o","Tiền ngoài (triệu đồng)",12.5],["k","Giờ kế hoạch",320],["c","Chi phí bình quân một giờ (nghìn đồng)",391],["t","Phần thời gian đã qua (%)",50],["d","Phần việc đã xong (%)",40],["u","Giờ đã dùng",184]],
 f:function(v){var e=v.k*v.d/100,c=e/v.u,x=v.k/c;return [["Giờ làm ra (EV)",F(e)+" giờ"],["Hiệu quả giờ (CPI)",F(c,2)],["Tiến độ (SPI)",F(v.d/v.t,2)],["Dự báo tổng giờ",F(x)+" giờ"],["Lãi theo kế hoạch",F(v.g-v.o-v.k*v.c/1000,1)+" triệu đ"],["Lãi dự báo",F(v.g-v.o-x*v.c/1000,1)+" triệu đ"]]}},
ts:{i:[["a","Giờ mỗi lần làm, trước",56],["b","Giờ mỗi lần làm, sau",40],["x","Giờ xây tài sản",260],["y","Giờ nuôi mỗi năm",50],["n","Số lần làm mỗi năm",24],["d","Thực tế có dùng (%)",70]],
 f:function(v){var s=v.a-v.b,u=v.n*v.d/100,t=s*u-v.y;return [["Tiết kiệm mỗi lần dùng",F(s)+" giờ"],["Số lần hòa vốn công xây",s>0?F(v.x/s,1)+" lần":"không hòa vốn"],["Tiết kiệm ròng mỗi năm",F(t)+" giờ"],["Thu lại công xây sau",t>0?F(v.x/t*12,1)+" tháng":"không bao giờ"],["Nếu không ai dùng, mỗi năm mất",F(v.y)+" giờ"]]}},
thap:{i:[["s","Số trưởng nhóm hiện có",5],["j","Số chuyên viên hiện có",15],["y","Số năm để lên trưởng nhóm",5],["p","Tỉ lệ chuyên viên đủ sức lên (%)",50],["q","Trưởng nhóm nghỉ hoặc lên bậc mỗi năm (%)",10]],
 f:function(v){var u=v.y>0?v.j/v.y*v.p/100:0,o=v.s*v.q/100,n=u-o,g=v.s>0?n/v.s*100:0;return [["Chuyên viên đủ sức lên mỗi năm",F(u,1)+" người"],["Chỗ trống tự nhiên",F(o,1)+" chỗ"],["Chỗ phải tạo thêm",F(Math.max(0,n),1)+" chỗ mỗi năm"],["Khối phải lớn thêm",F(Math.max(0,g),1)+"% mỗi năm"],["Nếu không lớn",n>0?"Mỗi năm "+F(n,1)+" người giỏi hết đường lên":"Đủ chỗ"]]}},
ai:{i:[["n","Số bản mỗi tháng",60],["a","Phút làm tay một bản",180],["b","Phút soạn cùng AI",40],["c","Phút người soát",35],["e","Tỉ lệ bản có lỗi lọt (%)",1],["t","Thiệt hại một lỗi lọt (triệu đồng)",15],["f","Tiền phần mềm mỗi tháng (triệu đồng)",6],["g","Chi phí một giờ (nghìn đồng)",300]],
 f:function(v){var h=v.n*(v.a-v.b-v.c)/60,m=h*v.g/1000,l=v.n*v.e/100*v.t;return [["Giờ tiết kiệm mỗi tháng",F(h)+" giờ"],["Quy ra tiền",F(m,1)+" triệu đ"],["Thiệt hại kỳ vọng do lỗi lọt",F(l,1)+" triệu đ"],["Lợi ích ròng mỗi tháng",F(m-l-v.f,1)+" triệu đ"],["Tỉ lệ lỗi hòa vốn",v.n*v.t>0?F((m-v.f)/(v.n*v.t)*100,2)+"%":"–"]]}}};
$$("[data-calc]").forEach(function(b){var c=C[b.dataset.calc],g=el("div","grid"),o=el("div","out"),I={};if(!c)return;
 c.i.forEach(function(x){var l=el("label","",x[1]),n=el("input");n.type="number";n.step="any";n.value=x[2];n.oninput=run;l.appendChild(n);g.appendChild(l);I[x[0]]=n});b.appendChild(g);b.appendChild(o);
 function run(){var v={};for(var k in I)v[k]=parseFloat(I[k].value)||0;o.textContent="";c.f(v).forEach(function(r){var d=el("div");d.appendChild(el("span","",r[0]));d.appendChild(el("b","",r[1]));o.appendChild(d)})}run()});

})();
