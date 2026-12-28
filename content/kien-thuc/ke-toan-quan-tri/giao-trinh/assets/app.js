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
kit:{i:[["p","Giá hộp kit (đồng)",3500000],["n","Số test trong hộp",100],["k","Kết quả trả trong tháng",200],["q","Test nội kiểm trong tháng",52],["c","Test hiệu chuẩn",10],["r","Test chạy lại",4],["h","Test bỏ do hết hạn, thể tích chết",0]],
 f:function(v){var t=v.k+v.q+v.c+v.r+v.h,u=v.p/v.n,c=t*u/v.k;return [["Giá kit trên một test",F(u)+" đ"],["Test tiêu thụ thật",F(t)],["Hệ số tiêu thụ",F(t/v.k,2)],["Hóa chất trên một kết quả",F(c)+" đ"],["Cao hơn giá test",F((c/u-1)*100,1)+"%"]]}},
nhap:{i:[["p","Giá hãng (ngoại tệ/kit)",72],["x","Tỷ giá (đồng)",26500],["c","Cước lạnh (% giá hàng)",7],["o","Bảo hiểm, sân bay, thông quan (%)",2.6],["v","Về kho, kiểm nhập, ngân hàng (%)",2.6],["h","Hao hỏng bình quân (%)",1.5],["t","Thuế nhập khẩu (%)",0],["g","Giá bán (đồng/kit)",3220000]],
 f:function(v){var a=v.p*v.x,n=a*(1+(v.c+v.o+v.v+v.h+v.t)/100),n5=n*1.05;return [["Giá hàng quy ra đồng",F(a)+" đ"],["Giá vốn nhập kho",F(n)+" đ"],["Chi phí đưa hàng về",F((n/a-1)*100,1)+"%"],["Biên lãi gộp",F((v.g-n)/v.g*100,1)+"%"],["Biên lãi gộp nếu tỷ giá tăng 5%",F((v.g-n5)/v.g*100,1)+"%"]]}},
tien:{i:[["d","Doanh thu một năm, chưa VAT (triệu đồng)",3000],["g","Số ngày khách trả",150],["l","Lãi suất vay (%/năm)",9],["v","VAT (%)",5],["b","Biên lãi trên biến phí (%)",31.8],["m","Số ngày muốn rút xuống",90]],
 f:function(v){var k=function(n){return v.d*(1+v.v/100)*n/365},c=k(v.g)*v.l/100,e=k(v.m)*v.l/100;return [["Tiền khách đang giữ bình quân",F(k(v.g))+" triệu đ"],["Chi phí vốn một năm",F(c,1)+" triệu đ"],["Bằng phần trăm doanh thu",F(c/v.d*100,2)+"%"],["Lấy mất bao nhiêu phần lãi trên biến phí",F(c/(v.d*v.b/100)*100,1)+"%"],["Rút ngày trả thì tiết kiệm",F(c-e,1)+" triệu đ/năm"],["Chiết khấu trả sớm tối đa để hòa",F((c-e)/v.d*100,2)+"%"]]}},
cvp:{i:[["r","Doanh thu một năm (triệu đồng)",240000],["m","Tỉ lệ lãi trên biến phí (%)",24.52],["f","Định phí một năm (triệu đồng)",48135],["t","Lợi nhuận mong muốn (triệu đồng)",15000],["d","Giảm giá thử (%)",3]],
 f:function(v){var m=v.m/100,b=v.f/m,l=v.r*m-v.f,d=v.d/100;return [["Doanh thu hòa vốn",F(b)+" triệu đ"],["Lợi nhuận hoạt động",F(l)+" triệu đ"],["Vùng an toàn",F((1-b/v.r)*100,1)+"%"],["Đòn bẩy hoạt động",l>0?F(v.r*m/l,1):"đang lỗ"],["Doanh thu để đạt lợi nhuận mong muốn",F((v.f+v.t)/m)+" triệu đ"],["Giảm giá như trên phải bán thêm",m>d?F(d/(m-d)*100,1)+"%":"không bù được"]]}},
ngs:{i:[["n","Mẫu bệnh nhân mỗi mẻ",12],["m","Mẫu mỗi tháng",60],["fc","Hóa chất chạy máy một mẻ (triệu đồng)",40],["lib","Tách chiết và thư viện một mẫu (triệu đồng)",3.3],["r","Tỉ lệ chạy lại (%)",5],["nc","Nhân công một mẻ (triệu đồng)",1.68],["np","Nhân công, phân tích một mẫu (triệu đồng)",0.519],["fx","Định phí máy, bảo trì, phần mềm/tháng (triệu đồng)",93],["g","Giá gửi phòng khác (triệu đồng/mẫu)",9.5]],
 f:function(v){var a=(v.fc+v.lib+v.nc)/v.n,vc=(a+v.lib+v.np)*(1+v.r/100),fx=v.fx/v.m,m=v.g-vc;return [["Chi phí chung của mẻ chia cho một mẫu",F(a,2)+" triệu đ"],["Biến phí một mẫu, gồm chạy lại",F(vc,2)+" triệu đ"],["Định phí trên một mẫu",F(fx,2)+" triệu đ"],["Giá thành đầy đủ của khách",F(vc+fx,2)+" triệu đ"],["Rẻ hơn gửi ngoài",F(v.g-vc-fx,2)+" triệu đ/mẫu"],["Số mẫu mỗi tháng để tự làm bằng gửi ngoài",m>0?F(Math.ceil(v.fx/m)):"không bằng được"]]}},
may:{i:[["g","Giá vốn máy và lắp đặt (triệu đồng)",1560],["p","Giá bán một test (đồng)",35000],["c","Giá vốn một test (đồng)",21700],["b","Biến phí bán hàng (% giá bán)",6.2],["s","Bảo trì, hỗ trợ một năm (triệu đồng)",120],["q","Test mỗi tháng",6000],["n","Số năm hợp đồng",5],["d","Số ngày khách trả",118],["r","Tỉ lệ chiết khấu (%)",12],["w","Giá trị máy cuối kỳ (triệu đồng)",150]],
 f:function(v){function A(q){var t=q*12,dt=t*v.p/1e6,cm=t*(v.p-v.c-v.p*v.b/100)/1e6,net=cm-v.s,vl=dt*1.05*v.d/365+t*v.c/1e6*55/365,s=-v.g-vl,k;for(k=1;k<=v.n;k++)s+=net/Math.pow(1+v.r/100,k);s+=(vl+v.w)/Math.pow(1+v.r/100,v.n);return {net:net,vl:vl,npv:s}}
 var a=A(v.q),lo=0,hi=200000,k;for(k=0;k<60;k++){var m=(lo+hi)/2;if(A(m).npv>0)hi=m;else lo=m}
 return [["Vốn phải bỏ ra, gồm vốn lưu động",F(v.g+a.vl)+" triệu đ"],["Lãi sau dịch vụ mỗi năm",F(a.net)+" triệu đ"],["Thời gian thu hồi tiền máy",a.net>0?F(v.g/a.net,1)+" năm":"không thu hồi được"],["NPV",F(a.npv)+" triệu đ"],["Test mỗi tháng để NPV bằng 0",hi<199999?F(hi):"không đạt được"]]}},
npv:{i:[["i","Vốn ban đầu (triệu đồng)",5000],["a","Dòng tiền ròng năm 1",-2594],["b","Năm 2",-2540],["c","Năm 3",-932],["d","Năm 4",2207],["e","Năm 5",22886],["r","Tỉ lệ chiết khấu (%)",12]],
 f:function(v){var cf=[-v.i,v.a,v.b,v.c,v.d,v.e];function N(r){return cf.reduce(function(s,x,t){return s+x/Math.pow(1+r,t)},0)}
 var lo=-.9,hi=2,k;if(N(lo)*N(hi)<0)for(k=0;k<80;k++){var m=(lo+hi)/2;if(N(m)>0)lo=m;else hi=m}else lo=NaN;
 var s=0,pb=NaN,mn=0;for(k=0;k<cf.length;k++){if(k&&s<0&&s+cf[k]>=0&&!isFinite(pb))pb=k-1+(-s/cf[k]);s+=cf[k];mn=Math.min(mn,s)}
 return [["NPV",F(N(v.r/100))+" triệu đ"],["IRR",F(lo*100,1)+(isFinite(lo)?"%":"")],["Thời gian thu hồi",isFinite(pb)?F(pb,1)+" năm":"chưa thu hồi trong 5 năm"],["Đáy dòng tiền",F(mn)+" triệu đ"]]}}};
$$("[data-calc]").forEach(function(b){var c=C[b.dataset.calc],g=el("div","grid"),o=el("div","out"),I={};if(!c)return;
 c.i.forEach(function(x){var l=el("label","",x[1]),n=el("input");n.type="number";n.step="any";n.value=x[2];n.oninput=run;l.appendChild(n);g.appendChild(l);I[x[0]]=n});b.appendChild(g);b.appendChild(o);
 function run(){var v={};for(var k in I)v[k]=parseFloat(I[k].value)||0;o.textContent="";c.f(v).forEach(function(r){var d=el("div");d.appendChild(el("span","",r[0]));d.appendChild(el("b","",r[1]));o.appendChild(d)})}run()});
})();
