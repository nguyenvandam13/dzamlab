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
moic:{i:[["v","Bỏ vào (tỷ)",54.5],["r","Nhận về (tỷ)",131.6],["n","Số năm",5]],
 f:function(v){var m=v.r/v.v,i=Math.pow(m,1/v.n)-1;return [["Bội vốn",F(m,2)+" lần"],["Sinh lời mỗi năm",F(i*100,1)+"%"],["Nếu kéo thêm một năm, cùng số tiền",F((Math.pow(m,1/(v.n+1))-1)*100,1)+"%"],["Phải nhận về bao nhiêu để đạt 20% một năm",F(v.v*Math.pow(1.2,v.n),1)+" tỷ"],["Để đạt 25%",F(v.v*Math.pow(1.25,v.n),1)+" tỷ"]]}},
giay:{i:[["e","EBITDA năm mua (tỷ)",20],["b","Bội số mua",5],["d","Nợ vay lúc mua (tỷ)",50],["l","Lãi vay (%)",10],["g","EBITDA tăng mỗi năm (%)",8],["k","Khấu hao mỗi năm (tỷ)",5],["c","Mua sắm mỗi năm (tỷ)",6],["w","Vốn lưu động tăng mỗi năm (tỷ)",1],["t","Thuế (%)",20],["x","Bội số lúc bán",5],["n","Số năm giữ",5]],
 f:function(v){var e=v.e,d=v.d,q=e*v.b-d,n=Math.max(1,Math.min(15,Math.round(v.n))),m,w=1e9;for(var i=0;i<n;i++){e*=1+v.g/100;var l=d*v.l/100,t=Math.max(0,(e-v.k-l)*v.t/100),c=e-l-t-v.c-v.w;if(d>0&&l>0)w=Math.min(w,(e-v.c)/l);d-=c}var E=e*v.x-d;m=E/q;return [["Vốn chủ bỏ vào",F(q,1)+" tỷ"],["EBITDA lúc bán",F(e,1)+" tỷ"],["Giá trị doanh nghiệp lúc bán",F(e*v.x,1)+" tỷ"],[d>0?"Nợ còn lại":"Tiền dư",F(Math.abs(d),1)+" tỷ"],["Vốn chủ nhận về",F(E,1)+" tỷ"],["Bội vốn",F(m,2)+" lần"],["Sinh lời mỗi năm",m>0?F((Math.pow(m,1/n)-1)*100,1)+"%":"mất hết vốn"],["(EBITDA − mua sắm) ÷ lãi vay, năm thấp nhất",w<1e9?F(w,1)+" lần":"không vay"]]}},
thac:{i:[["v","Tiền người góp vốn đã nộp (tỷ)",580],["d","Tiền thu về từ các công ty (tỷ)",1200],["n","Giữ tiền bình quân (năm)",5],["h","Mức ưu tiên (% một năm)",8],["c","Phần chia của bên quản lý (%)",20]],
 f:function(v){var u=v.v*(Math.pow(1+v.h/100,v.n)-1),x=v.d,a=Math.min(x,v.v);x-=a;var b=Math.min(x,u);x-=b;var c=v.c/100,k=Math.min(x,c/(1-c)*b);x-=k;var g=k+x*c,l=a+b+x*(1-c);return [["Bậc 1. Trả lại vốn",F(a,1)+" tỷ"],["Bậc 2. Phần ưu tiên cho người góp",F(b,1)+" tỷ"],["Bậc 3. Bù cho bên quản lý",F(k,1)+" tỷ"],["Bậc 4. Còn lại để chia",F(x,1)+" tỷ"],["Người góp vốn nhận",F(l,1)+" tỷ"],["Bên quản lý nhận",F(g,1)+" tỷ"],["Phần của bên quản lý trong tổng lãi",v.d>v.v?F(g/(v.d-v.v)*100,1)+"%":"0%"]]}},
gia:{i:[["e","EBITDA lúc bán (tỷ)",35],["x","Bội số lúc bán",5],["d","Nợ ròng lúc bán (tỷ)",43.4],["r","Mức sinh lời đòi (% một năm)",20],["n","Số năm giữ",5],["o","Nợ ròng vay được lúc mua (tỷ)",57],["p","Phí giao dịch (tỷ)",4.5],["b","EBITDA lúc mua (tỷ)",23.8]],
 f:function(v){var q=v.e*v.x-v.d,m=q/Math.pow(1+v.r/100,v.n),E=m+v.o-v.p;return [["Vốn chủ nhận về lúc bán",F(q,1)+" tỷ"],["Vốn chủ tối đa được bỏ vào hôm nay",F(m,1)+" tỷ"],["Giá trị doanh nghiệp tối đa",F(E,1)+" tỷ"],["Bằng bao nhiêu lần EBITDA",F(E/v.b,1)+" lần"]]}},
cau:{i:[["e","EBITDA đã chỉnh (tỷ)",23.8],["m","Bội số",4.5],["d","Nợ vay (tỷ)",62],["c","Tiền (tỷ)",8],["k","Khoản giống nợ (tỷ)",3.5],["w","Vốn lưu động thiếu so với mức chuẩn (tỷ)",0],["v","Trong đó bên bán cho nợ lại (tỷ)",10],["g","Trong đó góp lại vào công ty mới (tỷ)",12]],
 f:function(v){var E=v.e*v.m,q=E-v.d+v.c-v.k-v.w;return [["Giá trị doanh nghiệp",F(E,1)+" tỷ"],["Giá cho 100% cổ phần",F(q,1)+" tỷ"],["Cho nợ lại và góp lại",F(v.v+v.g,1)+" tỷ"],["Tiền mặt ngày chốt",F(q-v.v-v.g,1)+" tỷ"],["Tiền mặt so với giá trị doanh nghiệp",F((q-v.v-v.g)/E*100)+"%"]]}},
mip:{i:[["v","Vốn chủ bỏ vào (tỷ)",54.5],["r","Vốn chủ nhận về (tỷ)",183.3],["a","Ngưỡng bắt đầu (bội vốn)",1.5],["b","Ngưỡng cao (bội vốn)",2.5],["x","Phần chia giữa hai ngưỡng (%)",8],["y","Phần chia trên ngưỡng cao (%)",15]],
 f:function(v){var m=v.r/v.v,p=Math.max(0,Math.min(m,v.b)-v.a)*v.x/100*v.v+Math.max(0,m-v.b)*v.y/100*v.v;return [["Bội vốn trước khi chia",F(m,2)+" lần"],["Gói ban điều hành nhận",F(p,1)+" tỷ"],["Bằng bao nhiêu phần lãi",m>1?F(p/(v.r-v.v)*100,1)+"%":"0%"],["Bội vốn sau khi chia",F((v.r-p)/v.v,2)+" lần"]]}},
gop:{i:[["a","EBITDA công ty nhỏ (tỷ)",12],["p","Bội số mua công ty nhỏ",3.8],["x","Bội số của cả nhóm lúc bán",5.5],["h","EBITDA thêm nhờ ghép (tỷ)",2],["c","Chi phí ghép, một lần (tỷ)",4]],
 f:function(v){var g=v.a*v.p,t=(v.a+v.h)*v.x;return [["Giá mua",F(g,1)+" tỷ"],["Giá trị khi bán cùng cả nhóm",F(t,1)+" tỷ"],["Lãi vì bội số chênh",F(v.a*(v.x-v.p),1)+" tỷ"],["Lãi vì ghép thật",F(v.h*v.x,1)+" tỷ"],["Lãi sau chi phí ghép",F(t-g-v.c,1)+" tỷ"],["Nếu nhóm chỉ bán được bằng bội số mua",F(v.h*v.p-v.c,1)+" tỷ"]]}}};
$$("[data-calc]").forEach(function(b){var c=C[b.dataset.calc],g=el("div","grid"),o=el("div","out"),I={};if(!c)return;
 c.i.forEach(function(x){var l=el("label","",x[1]),n=el("input");n.type="number";n.step="any";n.value=x[2];n.oninput=run;l.appendChild(n);g.appendChild(l);I[x[0]]=n});b.appendChild(g);b.appendChild(o);
 function run(){var v={};for(var k in I)v[k]=parseFloat(I[k].value)||0;o.textContent="";c.f(v).forEach(function(r){var d=el("div");d.appendChild(el("span","",r[0]));d.appendChild(el("b","",r[1]));o.appendChild(d)})}run()});

})();
