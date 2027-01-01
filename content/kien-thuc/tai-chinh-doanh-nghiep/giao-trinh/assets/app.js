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
var gs=D.g.slice().sort(function(a,b){return b.t.length-a.t.length}).filter(function(g){return g.a&&!/^(Nhánh|Neo|Cỡ)$/.test(g.t)});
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
lon:{i:[["r","Doanh thu năm nay (tỷ đồng)",240],["g","Tăng trưởng năm tới (%)",8],["v","Vốn lưu động trên doanh thu (%)",37.5],["m","Tiền mua máy mới trên doanh thu (%)",5.8],["k","Khấu hao trên doanh thu (%)",5.3],["p","Lãi sau thuế trên doanh thu (%)",1.7],["c","Phần lãi đem chia (%)",30]],
 f:function(v){var n=v.r*(1+v.g/100),w=n-v.r,a=w*v.v/100,b=n*v.m/100,k=n*v.k/100,l=n*v.p/100*(1-v.c/100),d=a+b-k-l,z=v.k/100+v.p/100*(1-v.c/100)-v.m/100,q=v.v/100-z,h=z/q*100;return [["Doanh thu thêm",F(w,1)+" tỷ"],["Vốn lưu động phải thêm",F(a,1)+" tỷ"],["Mua máy trừ khấu hao",F(b-k,1)+" tỷ"],["Lãi giữ lại",F(l,1)+" tỷ"],[d>0?"Phải đi vay hoặc góp thêm":"Dư ra",F(Math.abs(d),1)+" tỷ"],["Tốc độ lớn không cần tiền ngoài",q>0?F(h,1)+"% một năm":"không giới hạn"]]}},
vay:{i:[["a","Số tiền vay (triệu đồng)",1500],["r","Lãi suất năm (%)",9],["n","Số tháng",60]],
 f:function(v){var i=v.r/1200,n=Math.max(1,v.n),p=i?v.a*i/(1-Math.pow(1+i,-n)):v.a/n,g=v.a/n,t2=v.a*i*(n+1)/2;return [["Trả đều: mỗi tháng",F(p,1)+" triệu"],["Trong đó lãi tháng đầu",F(v.a*i,1)+" triệu"],["Trả đều: tổng lãi",F(p*n-v.a)+" triệu"],["Gốc đều: tháng đầu phải trả",F(g+v.a*i,1)+" triệu"],["Gốc đều: tổng lãi",F(t2)+" triệu"],["Lãi suất thực một năm",F((Math.pow(1+i,12)-1)*100,2)+"%"]]}},
wacc:{i:[["f","Lãi suất gốc, trái phiếu chính phủ (%)",4.39],["b","Beta ngành, chưa có nợ",0.8],["p","Phần bù rủi ro cổ phiếu (%)",8.13],["d","Nợ vay (tỷ)",62],["e","Vốn chủ (tỷ)",78],["i","Lãi vay (%)",9],["t","Thuế (%)",20]],
 f:function(v){var q=v.e>0?v.d/v.e:NaN,b=v.b*(1+(1-v.t/100)*q),k=v.f+b*v.p,s=v.i*(1-v.t/100),w=v.e/(v.d+v.e);return [["Beta có nợ",F(b,2)],["Chủ sở hữu nên đòi",F(k,1)+"%"],["Lãi vay sau thuế",F(s,1)+"%"],["Tỉ trọng vốn chủ",F(w*100)+"%"],["Chi phí vốn bình quân",F(w*k+(1-w)*s,1)+"%"]]}},
dcf:{i:[["a","Dòng tiền tự do năm 1 (tỷ)",14],["b","Năm 2",17.5],["c","Năm 3",16.8],["d","Năm 4",13.9],["e","Năm 5",11.7],["o","Lợi nhuận hoạt động sau thuế năm 5 (tỷ)",20.8],["g","Tăng trưởng mãi về sau (%)",4],["w","Chi phí vốn (%)",12],["r","Sinh lời của vốn mới (%)",12],["n","Nợ ròng hôm nay (tỷ)",54]],
 f:function(v){var w=v.w/100,g=v.g/100,s=0;[v.a,v.b,v.c,v.d,v.e].forEach(function(x,i){s+=x/Math.pow(1+w,i+1)});var t=w>g&&v.r>0?v.o*(1+g)*(1-v.g/v.r)/(w-g):NaN,p=t/Math.pow(1+w,5),E=s+p;return [["Năm năm đầu, quy về hôm nay",F(s,1)+" tỷ"],["Giá trị cuối, ở năm 5",F(t,1)+" tỷ"],["Giá trị cuối, quy về hôm nay",F(p,1)+" tỷ"],["Giá trị doanh nghiệp",F(E,1)+" tỷ"],["Phần nằm ở giá trị cuối",F(p/E*100)+"%"],["Giá trị phần của chủ",F(E-v.n,1)+" tỷ"]]}},
dup:{i:[["r","Doanh thu (tỷ)",240],["l","Lãi sau thuế (tỷ)",4.1],["a","Tổng tài sản (tỷ)",175.3],["e","Vốn chủ (tỷ)",78.1],["o","Lợi nhuận hoạt động (tỷ)",10.7],["d","Nợ vay (tỷ)",62],["c","Tiền (tỷ)",8],["t","Thuế (%)",20]],
 f:function(v){var i=v.e+v.d-v.c,n=v.o*(1-v.t/100);return [["Biên ròng",F(v.l/v.r*100,1)+"%"],["Vòng quay tài sản",F(v.r/v.a,2)+" lần"],["Đòn bẩy",F(v.a/v.e,2)+" lần"],["ROE",F(v.l/v.e*100,1)+"%"],["Vốn đầu tư",F(i,1)+" tỷ"],["ROIC",F(n/i*100,1)+"%"]]}},
boi:{i:[["e","EBITDA đã chỉnh (tỷ)",23.8],["m","Bội số",5],["d","Nợ vay (tỷ)",62],["c","Tiền (tỷ)",8],["k","Khoản giống nợ: thuế, thưởng chưa trả... (tỷ)",2],["w","Vốn lưu động thiếu so với mức chuẩn (tỷ)",0],["s","Phần đem bán (%)",30],["x","Giảm vì không nắm quyền, khó bán lại (%)",20]],
 f:function(v){var E=v.e*v.m,q=E-v.d+v.c-v.k-v.w;return [["Giá trị doanh nghiệp",F(E,1)+" tỷ"],["Giá trị phần của chủ, 100%",F(q,1)+" tỷ"],["Phần đem bán, chưa giảm",F(q*v.s/100,1)+" tỷ"],["Sau khi giảm",F(q*v.s/100*(1-v.x/100),1)+" tỷ"],["Bội số thêm 1 thì 100% đổi",F(v.e,1)+" tỷ, tức "+F(v.e/q*100)+"%"]]}},
tygia:{i:[["u","Tiền phải trả hãng mỗi năm (triệu USD)",5.08],["n","Số ngày từ lúc báo giá tới lúc trả tiền",150],["s","Tỷ giá lúc báo giá (đồng)",26500],["x","Đồng mất giá trong lúc chờ (%)",2],["h","Phần đã khóa tỷ giá (%)",50],["f","Giá khóa cao hơn tỷ giá nay (%)",1],["p","Lãi trước thuế năm (triệu đồng)",5125]],
 f:function(v){var o=v.u*v.n/365,c=o*v.s*(1-v.h/100)*v.x/100,k=o*v.s*v.h/100*v.f/100;return [["Khoản đang phơi ra",F(o,2)+" triệu USD"],["Mất nếu không khóa gì",F(o*v.s*v.x/100)+" triệu đồng mỗi vòng"],["Mất ở phần chưa khóa",F(c)+" triệu đồng"],["Trả thêm ở phần đã khóa",F(k)+" triệu đồng"],["Tổng",F(c+k)+" triệu đồng"],["So với lãi trước thuế năm",F((c+k)/v.p*100)+"%"]]}}};
$$("[data-calc]").forEach(function(b){var c=C[b.dataset.calc],g=el("div","grid"),o=el("div","out"),I={};if(!c)return;
 c.i.forEach(function(x){var l=el("label","",x[1]),n=el("input");n.type="number";n.step="any";n.value=x[2];n.oninput=run;l.appendChild(n);g.appendChild(l);I[x[0]]=n});b.appendChild(g);b.appendChild(o);
 function run(){var v={};for(var k in I)v[k]=parseFloat(I[k].value)||0;o.textContent="";c.f(v).forEach(function(r){var d=el("div");d.appendChild(el("span","",r[0]));d.appendChild(el("b","",r[1]));o.appendChild(d)})}run()});

})();
