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
paf:{i:[["p","Phòng ngừa (triệu đồng/tháng)",34],["a","Đánh giá",88],["n","Lỗi bên trong",93],["x","Lỗi bên ngoài",90],["r","Doanh thu tháng",2290],["l","Lợi nhuận hoạt động tháng",298]],
 f:function(v){var g=v.p+v.a,b=v.n+v.x,t=g+b;return [["Tổng chi phí chất lượng",F(t)+" triệu đ"],["So với doanh thu",F(t/v.r*100,1)+"%"],["Chi phí chất lượng kém",F(b)+" triệu đ"],["Chi phí lỗi so với lợi nhuận",F(b/v.l*100,0)+"%"],["Phòng ngừa trong tổng",F(v.p/t*100,0)+"%"]]}},
loi:{i:[["n","Số lần mỗi tháng",150],["v","Vật tư, hóa chất mỗi lần (đồng)",43000],["m","Phút công mỗi lần",15],["g","Đơn giá một phút (đồng)",1500],["c","Vận chuyển, chi khác mỗi lần (đồng)",30000],["k","Lãi mất ước lượng mỗi lần (đồng)",40000],["d","Giảm được (%)",33]],
 f:function(v){var a=v.v+v.c,b=v.m*v.g,t=a+b+v.k;return [["Chi phí một lần",F(t)+" đ"],["Mỗi tháng",F(t*v.n/1e6,1)+" triệu đ"],["Trong đó tiền mặt",F(a*v.n/1e6,1)+" triệu đ"],["Mỗi năm",F(t*v.n*12/1e6)+" triệu đ"],["Giảm được mỗi tháng",F(t*v.n*v.d/1e8,1)+" triệu đ"],["Trong đó tiền mặt",F(a*v.n*v.d/1e8,1)+" triệu đ"]]}},
qc:{i:[["k","Số lần nội kiểm mỗi ngày",2],["l","Số mức mỗi lần",2],["q","Chi phí một test QC (đồng)",35000],["n","Kết quả bệnh nhân mỗi ngày",77],["e","Số lần mất kiểm soát mỗi tháng",0.5],["p","Xác suất phát hiện mỗi lần (0–1)",0.9],["c","Chạy lại một kết quả (đồng)",42000],["w","Tỉ lệ kết quả sai đáng kể (%)",30],["x","Hậu quả một kết quả sai đã trả (đồng)",800000]],
 f:function(v){function T(k){var a=v.l*k*v.q*26/1e6,m=v.e*v.n/k*(1/v.p-.5);return [a,m,m*(v.c+v.w/100*v.x)/1e6]}var t=T(v.k),b=1,i;for(i=1;i<=12;i++){var u=T(i),w=T(b);if(u[0]+u[2]<w[0]+w[2])b=i}
 return [["Tiền nội kiểm",F(t[0],2)+" triệu đ/tháng"],["Kết quả bị ảnh hưởng, bình quân tháng",F(t[1],1)],["Chi phí lỗi kỳ vọng",F(t[2],2)+" triệu đ/tháng"],["Tổng",F(t[0]+t[2],2)+" triệu đ/tháng"],["Số lần mỗi ngày có tổng thấp nhất",b]]}},
rr:{i:[["f","Số lần xảy ra mỗi năm khi chưa làm gì",0.8],["s","Thiệt hại mỗi lần (triệu đồng)",223],["r","Biện pháp giảm được (%)",60],["c","Chi phí biện pháp mỗi năm (triệu đồng)",80]],
 f:function(v){var a=v.f*v.s,b=a*v.r/100;return [["Tổn thất kỳ vọng mỗi năm",F(a,1)+" triệu đ"],["Khả năng gặp ít nhất một lần trong năm",F((1-Math.exp(-v.f))*100,0)+"%"],["Tổn thất tránh được",F(b,1)+" triệu đ"],["Lợi ích ròng",F(b-v.c,1)+" triệu đ"],["Phải tránh ít nhất",F(v.c/v.s,2)+" lần/năm để hòa"]]}},
ngs:{i:[["n","Mẫu mỗi tháng",60],["b","Mẫu kém chất lượng (%)",10],["s","QC đầu vào bắt được (%)",90],["q","Chi phí QC đầu vào mỗi mẫu (triệu đồng)",0.05],["a","Chi phí đến hết chiết tách (triệu đồng)",0.35],["z","Chi phí đến hết chạy máy (triệu đồng)",7.83]],
 f:function(v){var b=v.n*v.b/100,s=v.s/100,k=b*v.z,c=v.n*v.q+b*s*v.a+b*(1-s)*v.z;return [["Mẫu kém mỗi tháng",F(b,1)],["Mất nếu không kiểm đầu vào",F(k,1)+" triệu đ"],["Mất khi có kiểm đầu vào",F(c,1)+" triệu đ"],["Lợi mỗi tháng",F(k-c,1)+" triệu đ"],["Hòa vốn khi tỉ lệ mẫu kém",F(v.q/(s*(v.z-v.a))*100,2)+"%"]]}},
dt:{i:[["i","Vốn ban đầu (triệu đồng)",240],["r","Chi thêm mỗi tháng",5],["a","Tiền mặt giảm mỗi tháng",9],["b","Giờ công quy tiền mỗi tháng",4],["c","Lãi giữ được mỗi tháng",3],["y","Số năm",3],["d","Suất chiết khấu (%)",12]],
 f:function(v){function N(x){var s=-v.i,t;for(t=1;t<=v.y;t++)s+=x*12/Math.pow(1+v.d/100,t);return s}function H(x){return x>0?F(v.i/x,1)+" tháng":"không hoàn vốn"}var a=v.a-v.r,b=a+v.b+v.c;return [["Ròng mỗi tháng, chỉ tiền mặt",F(a,1)+" triệu đ"],["Hoàn vốn, chỉ tiền mặt",H(a)],["NPV, chỉ tiền mặt",F(N(a))+" triệu đ"],["Ròng mỗi tháng, cả ba loại",F(b,1)+" triệu đ"],["Hoàn vốn, cả ba loại",H(b)],["NPV, cả ba loại",F(N(b))+" triệu đ"]]}}};
$$("[data-calc]").forEach(function(b){var c=C[b.dataset.calc],g=el("div","grid"),o=el("div","out"),I={};if(!c)return;
 c.i.forEach(function(x){var l=el("label","",x[1]),n=el("input");n.type="number";n.step="any";n.value=x[2];n.oninput=run;l.appendChild(n);g.appendChild(l);I[x[0]]=n});b.appendChild(g);b.appendChild(o);
 function run(){var v={};for(var k in I)v[k]=parseFloat(I[k].value)||0;o.textContent="";c.f(v).forEach(function(r){var d=el("div");d.appendChild(el("span","",r[0]));d.appendChild(el("b","",r[1]));o.appendChild(d)})}run()});
})();
