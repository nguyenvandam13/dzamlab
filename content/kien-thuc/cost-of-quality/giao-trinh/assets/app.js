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
paf:{i:[["p","Phòng ngừa (triệu đồng/năm)",2401],["a","Đánh giá",1286],["n","Lỗi bên trong",3405],["x","Lỗi bên ngoài",6213],["r","Doanh thu năm",240000],["l","Lợi nhuận hoạt động năm",10705]],
 f:function(v){var g=v.p+v.a,b=v.n+v.x,t=g+b;return [["Tổng chi phí chất lượng",F(t)+" triệu đ"],["So với doanh thu",F(t/v.r*100,1)+"%"],["Chi phí chất lượng kém",F(b)+" triệu đ"],["Chi phí lỗi so với lợi nhuận",F(b/v.l*100,0)+"%"],["Phòng ngừa trong tổng",F(v.p/t*100,0)+"%"]]}},
loi:{i:[["n","Số lần mỗi năm",240],["v","Hàng, linh kiện mỗi lần (nghìn đồng)",0],["m","Giờ công mỗi lần",7],["g","Lương quy ra một giờ (nghìn đồng)",273],["c","Đi lại, vận chuyển mỗi lần (nghìn đồng)",568],["k","Lãi mất ước lượng mỗi lần (nghìn đồng)",0],["d","Giảm được (%)",30]],
 f:function(v){var a=v.v+v.c,b=v.m*v.g,t=a+b+v.k;return [["Chi phí một lần",F(t)+" nghìn đ"],["Mỗi năm",F(t*v.n/1e3)+" triệu đ"],["Trong đó tiền mặt",F(a*v.n/1e3)+" triệu đ"],["Giảm được mỗi năm",F(t*v.n*v.d/1e5)+" triệu đ"],["Trong đó tiền mặt",F(a*v.n*v.d/1e5)+" triệu đ"]]}},
qc:{i:[["k","Số lần nội kiểm mỗi ngày",2],["l","Số mức mỗi lần",2],["q","Chi phí một test QC (đồng)",35000],["n","Kết quả bệnh nhân mỗi ngày",77],["e","Số lần mất kiểm soát mỗi tháng",0.5],["p","Xác suất phát hiện mỗi lần (0–1)",0.9],["c","Chạy lại một kết quả (đồng)",42000],["w","Tỉ lệ kết quả sai đáng kể (%)",30],["x","Hậu quả một kết quả sai đã trả (đồng)",800000]],
 f:function(v){function T(k){var a=v.l*k*v.q*26/1e6,m=v.e*v.n/k*(1/v.p-.5);return [a,m,m*(v.c+v.w/100*v.x)/1e6]}var t=T(v.k),b=1,i;for(i=1;i<=12;i++){var u=T(i),w=T(b);if(u[0]+u[2]<w[0]+w[2])b=i}
 return [["Tiền nội kiểm",F(t[0],2)+" triệu đ/tháng"],["Kết quả bị ảnh hưởng, bình quân tháng",F(t[1],1)],["Chi phí lỗi kỳ vọng",F(t[2],2)+" triệu đ/tháng"],["Tổng",F(t[0]+t[2],2)+" triệu đ/tháng"],["Số lần mỗi ngày có tổng thấp nhất",b]]}},
rr:{i:[["f","Số lần xảy ra mỗi năm khi chưa làm gì",0.3],["s","Thiệt hại mỗi lần (triệu đồng)",400],["r","Biện pháp giảm được (%)",60],["c","Chi phí biện pháp mỗi năm (triệu đồng)",50]],
 f:function(v){var a=v.f*v.s,b=a*v.r/100;return [["Tổn thất kỳ vọng mỗi năm",F(a,1)+" triệu đ"],["Khả năng gặp ít nhất một lần trong năm",F((1-Math.exp(-v.f))*100,0)+"%"],["Tổn thất tránh được",F(b,1)+" triệu đ"],["Lợi ích ròng",F(b-v.c,1)+" triệu đ"],["Phải tránh ít nhất",F(v.c/v.s,2)+" lần/năm để hòa"]]}},
ngs:{i:[["n","Mẫu khách làm mỗi tháng",60],["b","Mẫu kém chất lượng (%)",10],["s","Kiểm đầu vào bắt được (%)",90],["q","Chi phí kiểm đầu vào mỗi mẫu (triệu đồng)",0.05],["a","Tiền thêm đến hết chiết tách (triệu đồng)",0.45],["z","Tiền thêm đến hết chạy máy (triệu đồng)",7.35]],
 f:function(v){var b=v.n*v.b/100,s=v.s/100,k=b*v.z,c=v.n*v.q+b*s*v.a+b*(1-s)*v.z;return [["Mẫu kém mỗi tháng",F(b,1)],["Mất nếu không kiểm đầu vào",F(k,1)+" triệu đ"],["Mất khi có kiểm đầu vào",F(c,1)+" triệu đ"],["Lợi mỗi tháng",F(k-c,1)+" triệu đ"],["Hòa vốn khi tỉ lệ mẫu kém",F(v.q/(s*(v.z-v.a))*100,2)+"%"]]}},
pc:{i:[["a","Tỉ lệ quay lại thời kỳ gốc (%)",36],["n","Số sự cố trong kỳ",55],["x","Số sự cố phải quay lại kỳ này",15]],
 f:function(v){var p=v.a/100,s=Math.sqrt(p*(1-p)/v.n),l=Math.max(0,p-3*s),u=p+3*s,q=v.x/v.n;return [["Giới hạn dưới",F(l*100,2)+"%, tức "+F(l*v.n,1)+" ca"],["Giới hạn trên",F(u*100,2)+"%, tức "+F(u*v.n,1)+" ca"],["Tháng này",F(q*100,2)+"%"],["Đọc",q<l?"Giảm thật":q>u?"Tăng thật, tìm nguyên nhân":"Trong dao động bình thường"]]}},
so3:{i:[["n","Số mẫu dương đã thử, tất cả đều đúng",20],["t","Độ nhạy muốn chứng minh (%)",95]],
 f:function(v){return [["Độ nhạy chứng minh được (tin cậy 95%)",F(100*Math.pow(.05,1/v.n),1)+"%"],["Tỉ lệ bỏ sót còn có thể cao đến",F(100*(1-Math.pow(.05,1/v.n)),1)+"%"],["Ước nhanh 3 ÷ n",F(300/v.n,1)+"%"],["Số mẫu cần để đạt mức muốn có",F(Math.ceil(Math.log(.05)/Math.log(v.t/100)-1e-9))]]}},
sla:{i:[["b","Trung bình giữa hai lần hỏng (ngày)",90],["r","Trung bình một lần sửa (ngày)",2.7],["m","Lãi trên biến phí một ngày máy (triệu đồng)",2.1],["w","Phần test mất hẳn khi dừng (%)",60],["d","Ngày làm việc mỗi năm",312]],
 f:function(v){var a=v.b/(v.b+v.r),x=v.d*(1-a);return [["Tỉ lệ sẵn sàng",F(a*100,1)+"%"],["Số ngày dừng mỗi năm",F(x,1)],["Lãi mất mỗi năm, một máy",F(x*v.m*v.w/100,1)+" triệu đ"],["Nếu sửa nhanh gấp đôi",F(v.d*(v.r/2)/(v.b+v.r/2)*v.m*v.w/100,1)+" triệu đ"],["Nếu hỏng thưa gấp đôi",F(v.d*v.r/(2*v.b+v.r)*v.m*v.w/100,1)+" triệu đ"]]}},
tmau:{i:[["g","Số người ghi",14],["d","Số ngày ghi",10],["k","Số dấu mỗi người mỗi ngày",8],["x","Số dấu của việc cần đo",134],["p","Giờ hữu ích cả nhóm mỗi năm",17248],["c","Đơn giá một giờ (nghìn đồng)",310]],
 f:function(v){var n=v.g*v.d*v.k,q=v.x/n,s=2*Math.sqrt(q*(1-q)/n),h=v.p*v.c/1e3;return [["Tổng số dấu",F(n)],["Tỉ lệ thời gian",F(q*100,1)+"% ± "+F(s*100,1)+" điểm"],["Thành tiền mỗi năm",F(q*h)+" triệu đ"],["Khoảng hợp lý",F(Math.max(0,q-s)*h)+" đến "+F((q+s)*h)+" triệu đ"]]}},
kh:{i:[["a","Mua 12 tháng trước (triệu đồng)",2100],["b","Mua 12 tháng này (triệu đồng)",1700],["c","Phần giảm do khách ít bệnh nhân (%)",30],["d","Phần giảm do lỗi của ta, trong số còn lại (%)",60],["m","Lãi trên biến phí (%)",31.8],["k","Sai số của ước lượng (± %)",40]],
 f:function(v){var g=Math.max(0,v.a-v.b),t=g*(1-v.c/100),l=t*v.d/100,x=l*v.m/100;return [["Doanh thu giảm",F(g)+" triệu đ"],["Giảm không do bệnh nhân",F(t)+" triệu đ"],["Giảm do lỗi của ta",F(l)+" triệu đ"],["Lãi mất, mức giữa",F(x,1)+" triệu đ/năm"],["Khoảng nên trình bày",F(x*(1-v.k/100))+" đến "+F(x*(1+v.k/100))+" triệu đ"]]}},
dt:{i:[["i","Vốn ban đầu (triệu đồng)",650],["r","Chi thêm mỗi năm",90],["a","Tiền mặt giảm mỗi năm",780],["b","Giờ công quy tiền mỗi năm",60],["c","Lãi giữ được mỗi năm",0],["y","Số năm",3],["d","Chi phí vốn (%)",12]],
 f:function(v){function N(x){var s=-v.i,t;for(t=1;t<=v.y;t++)s+=x/Math.pow(1+v.d/100,t);return s}function H(x){return x>0?F(v.i/x*12,1)+" tháng":"không hoàn vốn"}var a=v.a-v.r,b=a+v.b+v.c;return [["Ròng mỗi năm, chỉ tiền mặt",F(a)+" triệu đ"],["Hoàn vốn, chỉ tiền mặt",H(a)],["NPV, chỉ tiền mặt",F(N(a))+" triệu đ"],["Ròng mỗi năm, cả ba loại",F(b)+" triệu đ"],["Hoàn vốn, cả ba loại",H(b)],["NPV, cả ba loại",F(N(b))+" triệu đ"]]}}};
// mô phỏng biểu đồ nội kiểm
$$('[data-calc="lj"]').forEach(function(b){var g=el("div","grid"),o=el("div","out"),bx=el("div","simbox"),I={},sd=7;
 [["d","Độ lệch xảy ra sau lần 15 (số SD)",0,4,.1,0],["c","CV tăng gấp",1,2.5,.1,1],["m","Số mức nội kiểm mỗi lần",1,4,1,2]].forEach(function(x){var l=el("label","",x[1]),v=el("b"),n=el("input");n.type="range";n.min=x[2];n.max=x[3];n.step=x[4];n.value=x[5];n.oninput=run;l.appendChild(document.createTextNode(": "));l.appendChild(v);l.appendChild(n);g.appendChild(l);I[x[0]]=[n,v]});
 var nb=el("button","","Chạy tháng khác");nb.type="button";nb.onclick=function(){sd+=13;run()};nb.style.cssText="font:inherit;border:1px solid #0f766e;color:#0f766e;background:#fff;border-radius:7px;padding:7px 14px;cursor:pointer;align-self:end";g.appendChild(nb);b.appendChild(g);b.appendChild(bx);b.appendChild(o);
 function cdf(z){var t=1/(1+.2316419*Math.abs(z)),d=.3989423*Math.exp(-z*z/2),p=d*t*(.3193815+t*(-.3565638+t*(1.781478+t*(-1.821256+t*1.330274))));return z>0?1-p:p}
 function run(){var v={};for(var k in I){v[k]=parseFloat(I[k][0].value);I[k][1].textContent=F(v[k],1)}var s=sd*7919+1,rnd=function(){s=(s*16807)%2147483647;return s/2147483647},nm=function(){return Math.sqrt(-2*Math.log(rnd()))*Math.cos(6.2831853*rnd())},W=860,H=290,Y=function(z){return 10+(H-40)*(5-Math.max(-5,Math.min(5,z)))/10},h="",c2=0,c3=0,g2=0,g3=0,pt=[];
 h+='<rect x="50" y="'+Y(2)+'" width="800" height="'+(Y(-2)-Y(2))+'" fill="#2f855a" fill-opacity=".08"/>';[-3,-2,0,2,3].forEach(function(z){h+='<path d="M50 '+Y(z)+'H850" stroke="'+(z==0?"#1d2a30":Math.abs(z)==3?"#c0392b":"#b7791f")+'" stroke-dasharray="'+(z?"5 4":"0")+'"/><text x="42" y="'+(Y(z)+5)+'" font-size="13" text-anchor="end" fill="#51636c">'+(z?(z>0?"+":"−")+Math.abs(z)+"s":"TB")+'</text>'});
 h+='<path d="M450 10V'+(H-30)+'" stroke="#7b8a91" stroke-dasharray="3 4"/>';
 for(var i=0;i<30;i++){var q2=0,q3=0;for(var j=0;j<v.m;j++){var a=nm(),z=i<15?a:a*v.c+v.d,x=50+800*(i+.5)/30+(j-(v.m-1)/2)*5,A=Math.abs(z);if(A>2)q2=1;if(A>3)q3=1;h+='<circle cx="'+x.toFixed(1)+'" cy="'+Y(z).toFixed(1)+'" r="'+(A>2?6:4)+'" fill="'+(A>3?"#c0392b":A>2?"#b7791f":"#2563a8")+'"/>'}if(i<15){g2+=q2;g3+=q3}else{c2+=q2;c3+=q3}}
 h+='<text x="250" y="'+(H-8)+'" font-size="13.5" text-anchor="middle" fill="#42545c">Lần 1 đến 15: bình thường</text><text x="650" y="'+(H-8)+'" font-size="13.5" text-anchor="middle" fill="#42545c">Lần 16 đến 30: theo thanh trượt</text>';bx.innerHTML='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Biểu đồ nội kiểm mô phỏng">'+h+'</svg>';
 var P=function(k){return 1-Math.pow(cdf((k-v.d)/v.c)-cdf((-k-v.d)/v.c),v.m)},P0=function(k){return 1-Math.pow(cdf(k)-cdf(-k),v.m)};o.textContent="";
 [["15 lần đầu báo trượt, luật 1-2s và 1-3s",g2+" và "+g3+" lần (đều là báo động giả)"],["15 lần sau báo trượt, luật 1-2s và 1-3s",c2+" và "+c3+" lần"],["Xác suất báo giả mỗi lần chạy, 1-2s và 1-3s",F(P0(2)*100,1)+"% và "+F(P0(3)*100,1)+"%"],["Khả năng báo với mức lệch đang chọn, 1-2s và 1-3s",F(P(2)*100,0)+"% và "+F(P(3)*100,0)+"%"]].forEach(function(r){var d=el("div");d.appendChild(el("span","",r[0]));d.appendChild(el("b","",r[1]));o.appendChild(d)})}run()});
$$("[data-calc]").forEach(function(b){var c=C[b.dataset.calc],g=el("div","grid"),o=el("div","out"),I={};if(!c)return;
 c.i.forEach(function(x){var l=el("label","",x[1]),n=el("input");n.type="number";n.step="any";n.value=x[2];n.oninput=run;l.appendChild(n);g.appendChild(l);I[x[0]]=n});b.appendChild(g);b.appendChild(o);
 function run(){var v={};for(var k in I)v[k]=parseFloat(I[k].value)||0;o.textContent="";c.f(v).forEach(function(r){var d=el("div");d.appendChild(el("span","",r[0]));d.appendChild(el("b","",r[1]));o.appendChild(d)})}run()});
})();
