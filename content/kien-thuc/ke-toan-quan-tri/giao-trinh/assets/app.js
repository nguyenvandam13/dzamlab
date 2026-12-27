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
  D.ch.forEach(function(c){if(nz(c.t).indexOf(v)>=0)add(c.f,c.n+" "+c.t,"Chương");c.s.forEach(function(s){if(nz(s[1]).indexOf(v)>=0)add(c.f+"#"+s[0],s[1],"Chương "+c.n)})});
  if(!n)res.appendChild(el("p","","Không thấy. Thử từ ngắn hơn."))};
 document.addEventListener("keydown",function(e){if((e.key==="/"&&!/INPUT|TEXTAREA/.test(document.activeElement.tagName))){e.preventDefault();q.focus()}});
}
var box=$("#chapcards");if(box)D.ch.forEach(function(c){if(!c.n)return;var a=el("a");a.href=c.f;a.appendChild(el("small","","Chương "+c.n));a.appendChild(el("b","",c.t));a.appendChild(el("span","",c.d));box.appendChild(a)});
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
kit:{i:[["p","Giá hộp kit (đồng)",2500000],["n","Số test trong hộp",500],["k","Kết quả trả trong tháng",400],["q","Test nội kiểm trong tháng",52],["c","Test hiệu chuẩn",10],["r","Test chạy lại",8],["h","Test bỏ do hết hạn, thể tích chết",0]],
 f:function(v){var t=v.k+v.q+v.c+v.r+v.h,u=v.p/v.n,c=t*u/v.k;return [["Giá kit trên một test",F(u)+" đ"],["Test tiêu thụ thật",F(t)],["Chi phí trên một kết quả",F(c)+" đ"],["Cao hơn giá kit",F((c/u-1)*100,1)+"%"]]}},
cvp:{i:[["p","Giá bán bình quân (đồng)",45000],["v","Biến phí một xét nghiệm (đồng)",20000],["f","Định phí tháng (triệu đồng)",450],["q","Sản lượng dự kiến/tháng",24000],["t","Lợi nhuận mong muốn (triệu đồng)",200]],
 f:function(v){var m=v.p-v.v,b=v.f*1e6/m,l=(m*v.q-v.f*1e6)/1e6;return [["Lãi trên biến phí một xét nghiệm",F(m)+" đ"],["Sản lượng hòa vốn",F(Math.ceil(b))],["Lợi nhuận ở sản lượng dự kiến",F(l,1)+" triệu đ"],["Biên an toàn",F((1-b/v.q)*100,1)+"%"],["Sản lượng để đạt lợi nhuận mong muốn",F(Math.ceil((v.f+v.t)*1e6/m))]]}},
ngs:{i:[["n","Mẫu bệnh nhân mỗi mẻ",12],["m","Mẫu mỗi tháng",60],["fc","Hóa chất chạy máy một mẻ (triệu đồng)",45],["lib","Chiết tách + thư viện một mẫu (triệu đồng)",3.55],["r","Tỉ lệ chạy lại (%)",5],["nc","Nhân công một mẻ (triệu đồng)",1.68],["np","Nhân công, phân tích một mẫu (triệu đồng)",0.519],["fx","Định phí máy, bảo trì, phần mềm/tháng (triệu đồng)",93],["g","Giá bán một mẫu (triệu đồng)",12]],
 f:function(v){var a=(v.fc+v.lib+v.nc)/v.n,vc=(a+v.lib+v.np)*(1+v.r/100),fx=v.fx/v.m,m=v.g-vc;return [["Chi phí chung của mẻ chia cho một mẫu",F(a,2)+" triệu đ"],["Chi phí theo mẫu và mẻ, gồm chạy lại",F(vc,2)+" triệu đ"],["Định phí trên một mẫu",F(fx,2)+" triệu đ"],["Giá thành đầy đủ",F(vc+fx,2)+" triệu đ"],["Lãi trên biến phí một mẫu",F(m,2)+" triệu đ"],["Mẫu mỗi tháng để hòa vốn",m>0?F(Math.ceil(v.fx/m)):"không hòa vốn được"]]}},
may:{i:[["g","Giá mua máy (triệu đồng)",2400],["y","Số năm dùng",7],["b","Bảo trì mỗi năm (% giá máy)",6],["h1","Hóa chất/test khi tự mua máy (đồng)",32000],["h2","Hóa chất/test khi đặt máy (đồng)",42000],["q","Test mỗi tháng",6000],["c","Cam kết tối thiểu/tháng khi đặt máy",5000]],
 f:function(v){var f=(v.g/v.y+v.g*v.b/100)/12,a=f+v.h1*v.q/1e6,b=v.h2*Math.max(v.q,v.c)/1e6;return [["Mua máy: tổng chi phí tháng",F(a,1)+" triệu đ"],["Đặt máy: tổng chi phí tháng",F(b,1)+" triệu đ"],["Phương án rẻ hơn",a<b?"Mua máy":"Đặt máy"],["Chênh lệch",F(Math.abs(a-b),1)+" triệu đ/tháng"],["Sản lượng hai phương án bằng nhau (chưa tính cam kết)",F(f*1e6/(v.h2-v.h1))]]}},
npv:{i:[["i","Vốn ban đầu (triệu đồng)",5280],["a","Dòng tiền ròng năm 1",-660],["b","Năm 2",1057],["c","Năm 3",2774],["d","Năm 4",4072],["e","Năm 5",5386],["r","Suất chiết khấu (%)",12]],
 f:function(v){var cf=[-v.i,v.a,v.b,v.c,v.d,v.e];function N(r){return cf.reduce(function(s,x,t){return s+x/Math.pow(1+r,t)},0)}
 var lo=-.9,hi=2,k;if(N(lo)*N(hi)<0)for(k=0;k<80;k++){var m=(lo+hi)/2;if(N(m)>0)lo=m;else hi=m}else lo=NaN;
 var s=0,pb=NaN;for(k=0;k<cf.length;k++){if(k&&s<0&&s+cf[k]>=0){pb=k-1+(-s/cf[k]);break}s+=cf[k]}
 return [["NPV",F(N(v.r/100))+" triệu đ"],["IRR",F(lo*100,1)+(isFinite(lo)?"%":"")],["Thời gian hoàn vốn",isFinite(pb)?F(pb,1)+" năm":"chưa hoàn vốn trong 5 năm"]]}}};
$$("[data-calc]").forEach(function(b){var c=C[b.dataset.calc],g=el("div","grid"),o=el("div","out"),I={};if(!c)return;
 c.i.forEach(function(x){var l=el("label","",x[1]),n=el("input");n.type="number";n.step="any";n.value=x[2];n.oninput=run;l.appendChild(n);g.appendChild(l);I[x[0]]=n});b.appendChild(g);b.appendChild(o);
 function run(){var v={};for(var k in I)v[k]=parseFloat(I[k].value)||0;o.textContent="";c.f(v).forEach(function(r){var d=el("div");d.appendChild(el("span","",r[0]));d.appendChild(el("b","",r[1]));o.appendChild(d)})}run()});
})();
