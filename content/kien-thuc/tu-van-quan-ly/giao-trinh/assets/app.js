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
may:{i:[["p","Giá một test (đồng)",35000],["v","Giá vốn một test (đồng)",21700],["b","Chi phí bán, giao (% giá)",6.2],["q","Số test mỗi tháng",3900],["m","Giá máy (triệu đồng)",1500],["n","Khấu hao (năm)",6],["s","Linh kiện và lượt đến mỗi năm (triệu)",85],["d","Khách trả sau (ngày)",118],["l","Lãi vay (%)",9]],
 f:function(v){var g=v.p*(1-v.b/100)-v.v,w=v.p*1.05*v.d/365*v.l/100,c=v.m/Math.max(1,v.n)+v.s+v.m/2*v.l/100,t=v.q*12,r=(g-w)*t/1e6-c;return [["Còn lại trên mỗi test, sau lãi vay cho nợ",F(g-w)+" đồng"],["Chi phí cố định của máy mỗi năm",F(c)+" triệu đ"],["Máy này lãi hoặc lỗ mỗi năm",F(r)+" triệu đ"],["Hòa vốn ở",g>w?F(c*1e6/(g-w)/12)+" test mỗi tháng":"không bao giờ"],["Khoảng an toàn",g>w?F((1-c*1e6/(g-w)/12/v.q)*100)+"%":"–"]]}},
uoc:{i:[["c","Số ca mỗi năm",23085],["a","Bệnh viện có ung bướu lớn (%)",70],["b","Còn chỉ định toàn thân (%)",60],["d","Đủ mẫu để làm (%)",75],["e","Bác sĩ chỉ định bảng rộng (%)",20],["g","Chi trả được (%)",60],["h","Thị phần ta với tới (%)",20],["p","Doanh thu mỗi mẫu (triệu đồng)",6.8]],
 f:function(v){var t=v.c*v.a*v.b*v.d*v.e*v.g/1e10,x=[["Nơi chữa",v.a],["Còn chỉ định",v.b],["Đủ mẫu",v.d],["Chỉ định bảng rộng",v.e],["Chi trả",v.g]].sort(function(a,b){return a[1]-b[1]})[0];return [["Cả thị trường",F(t)+" mẫu mỗi năm"],["Phần của ta",F(t*v.h/100)+" mẫu mỗi năm"],["Doanh thu của ta",F(t*v.h/100*v.p)+" triệu đ mỗi năm"],["Mắt lọc mạnh nhất, nên kiểm trước",x[0]+" ("+F(x[1])+"%)"],["Nếu mắt đó gấp đôi (tối đa 100%)",F(t*Math.min(100,2*x[1])/x[1])+" mẫu"]]}},
gia:{i:[["a","Giờ trưởng nhóm",240],["x","Chi phí giờ trưởng nhóm (nghìn đồng)",420],["b","Giờ chuyên viên",760],["y","Chi phí giờ chuyên viên (nghìn đồng)",281],["k","Dự phòng (%)",15],["m","Biên muốn có (%)",30],["v","Giá trị mang lại mỗi năm (triệu đồng)",1400]],
 f:function(v){var c=(v.a*v.x+v.b*v.y)/1000,d=c*(1+v.k/100),g=v.m<100?d/(1-v.m/100):NaN;return [["Chi phí theo giờ",F(c)+" triệu đ"],["Thêm dự phòng",F(d)+" triệu đ"],["Giá nếu bán ra ngoài",F(g)+" triệu đ"],["Giá trị năm đầu so với giá",F(v.v/g,1)+" lần"],["Phần trưởng nhóm trong tổng giờ",F(v.a/(v.a+v.b)*100)+"%"]]}},
db:{i:[["a","Đòn 1: nếu làm trọn (triệu/năm)",1158],["p","Đòn 1: tỉ lệ thành công (%)",60],["b","Đòn 2: nếu làm trọn",1187],["q","Đòn 2: tỉ lệ thành công (%)",35],["c","Đòn 3: nếu làm trọn",507],["r","Đòn 3: tỉ lệ thành công (%)",50],["o","Chồng nhau, trừ bớt (%)",0],["k","Chi phí một lần (triệu)",700]],
 f:function(v){var t=v.a+v.b+v.c,e=(v.a*v.p+v.b*v.q+v.c*v.r)/100*(1-v.o/100),x=[["Đòn 1",v.a*.1],["Đòn 2",v.b*.1],["Đòn 3",v.c*.1]].sort(function(a,b){return b[1]-a[1]})[0];return [["Trần lý thuyết",F(t)+" triệu đ"],["Con số nên hứa",F(e)+" triệu đ mỗi năm"],["Bằng bao nhiêu phần của trần",F(e/t*100)+"%"],["Thu lại chi phí sau",e>0?F(v.k/e*12,1)+" tháng":"không bao giờ"],["Thêm 10 điểm thành công ở đâu lợi nhất",x[0]+", thêm "+F(x[1])+" triệu đ"]]}},
ks:{i:[["n","Số người trả lời",40],["N","Tổng số khách",85],["p","Tỉ lệ trả lời có (%)",60]],
 f:function(v){var z=1.96*Math.sqrt(v.p/100*(1-v.p/100)/Math.max(1,v.n))*Math.sqrt(Math.max(0,(v.N-v.n)/Math.max(1,v.N-1)))*100;return [["Khoảng dao động","±"+F(z,1)+" điểm"],["Tỉ lệ thật có thể nằm từ",F(Math.max(0,v.p-z))+"% tới "+F(Math.min(100,v.p+z))+"%"],["Tỉ lệ trả lời",F(v.n/v.N*100)+"%"],["Cảnh báo",v.n/v.N<.5?"Dưới một nửa trả lời: lo người KHÔNG trả lời khác người trả lời":"Tỉ lệ trả lời tạm ổn"]]}},
dot:{i:[["k","Giờ theo kế hoạch",1000],["u","Giờ đã dùng",560],["w","Phần việc đã xong thật (%)",45],["t","Tuần đã qua",5],["T","Tổng số tuần",10]],
 f:function(v){var e=v.w>0?v.u/(v.w/100):NaN,x=v.w>0?v.t/(v.w/100):NaN;return [["Đã dùng",F(v.u/v.k*100)+"% số giờ, "+F(v.t/v.T*100)+"% thời gian"],["Nếu giữ nhịp này, cần tổng cộng",F(e)+" giờ"],["Vượt kế hoạch",F(e-v.k)+" giờ"],["Xong vào tuần",F(x,1)],["Kết luận",e>v.k*1.1?"Nói với người bảo trợ ngay tuần này: cắt phạm vi hoặc thêm giờ":"Trong vùng chấp nhận được"]]}}};
$$("[data-calc]").forEach(function(b){var c=C[b.dataset.calc],g=el("div","grid"),o=el("div","out"),I={};if(!c)return;
 c.i.forEach(function(x){var l=el("label","",x[1]),n=el("input");n.type="number";n.step="any";n.value=x[2];n.oninput=run;l.appendChild(n);g.appendChild(l);I[x[0]]=n});b.appendChild(g);b.appendChild(o);
 function run(){var v={};for(var k in I)v[k]=parseFloat(I[k].value)||0;o.textContent="";c.f(v).forEach(function(r){var d=el("div");d.appendChild(el("span","",r[0]));d.appendChild(el("b","",r[1]));o.appendChild(d)})}run()});

})();
