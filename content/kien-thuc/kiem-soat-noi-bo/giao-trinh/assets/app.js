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
rr:{i:[["l","Số lần mỗi năm",0.4],["m","Thiệt hại điển hình, trung vị (triệu đồng)",150],["p","Thiệt hại xấu, 10 lần mới có 1 (triệu đồng)",600],["a","Biện pháp giảm tần suất (%)",50],["b","Biện pháp giảm thiệt hại (%)",70],["c","Chi phí biện pháp mỗi năm (triệu đồng)",36]],
 f:function(v){var s=v.p>v.m?Math.log(v.p/v.m)/1.2816:0,t=v.m*Math.exp(s*s/2),x=v.l*t,y=x*(1-v.a/100)*(1-v.b/100);return [["Thiệt hại trung bình một lần",F(t)+" triệu đ"],["ALE trước",F(x)+" triệu đ/năm"],["Gặp ít nhất một lần trong năm",F((1-Math.exp(-v.l))*100)+"%"],["ALE sau",F(y)+" triệu đ/năm"],["Lợi ích ròng",F(x-y-v.c)+" triệu đ/năm"],["Tránh được trên 1 đồng chi",v.c>0?F((x-y)/v.c,1)+" đ":"không tốn chi phí"]]}},
phat:{i:[["m","Thất thoát mỗi tháng (triệu đồng)",17],["k","Số lần kiểm tra mỗi năm hiện nay",1],["n","Số lần kiểm tra mỗi năm dự kiến",12],["x","Thời gian xử lý sau khi thấy (tháng)",1],["c","Chi phí một lần kiểm tra (triệu đồng)",1]],
 f:function(v){if(v.k<=0||v.n<=0)return [["Cần số lần kiểm tra lớn hơn 0","–"]];var a=v.m*(6/v.k+v.x),b=v.m*(6/v.n+v.x);return [["Mất mỗi vụ, hiện nay",F(a,1)+" triệu đ"],["Mất mỗi vụ, dự kiến",F(b,1)+" triệu đ"],["Giảm được mỗi vụ",F(a-b,1)+" triệu đ"],["Chi phí kiểm tra thêm mỗi năm",F((v.n-v.k)*v.c,1)+" triệu đ"],["Hòa vốn khi số vụ mỗi năm từ",a>b?F((v.n-v.k)*v.c/(a-b),2):"không áp dụng"]]}},
mau:{i:[["c","Mức tin cậy (%)",90],["t","Tỉ lệ sai chấp nhận được (%)",10],["n","Số phiếu định kiểm",25],["p","Giả sử tỉ lệ sai thật (%)",5]],
 f:function(v){var ok=v.c>0&&v.c<100&&v.t>0&&v.t<100;return [["Số phiếu cần, không ngoại lệ",ok?F(Math.ceil(Math.log(1-v.c/100)/Math.log(1-v.t/100))):"nhập từ 1 đến 99"],["Khả năng gặp ít nhất một lỗi",F((1-Math.pow(1-v.p/100,v.n))*100,1)+"%"],["Số lỗi dự kiến gặp",F(v.n*v.p/100,1)]]}},
kk:{i:[["a","Tồn đầu (test)",5200],["b","Nhập",8000],["c","Tồn cuối",5220],["m","Bộ đếm máy",7640],["k","Kết quả trên LIS",6000],["q","QC, hiệu chuẩn, chạy lại đã biết",1400],["h","Hủy có phiếu",100],["g","Giá một test (đồng)",35000]],
 f:function(v){var x=v.a+v.b-v.c,l=v.k+v.q+v.h,d=x-l;return [["Xuất thực tế",F(x)+" test"],["Tiêu hao lý thuyết",F(l)+" test"],["Không giải thích",F(d)+" test ("+(x>0?F(d/x*100,1):"–")+"%)"],["Kho trừ máy trừ hủy",F(x-v.m-v.h)+" test"],["Máy trừ LIS và lý do đã biết",F(v.m-v.k-v.q)+" test"],["Giá trị không giải thích",F(d*v.g/1e6,1)+" triệu đ"]]}},
dung:{i:[["d","Số ngày ngừng",3],["n","Kết quả mỗi ngày",1723],["g","Làm được bằng quy trình giấy (%)",30],["b","Phần còn lại chờ được, làm bù (%)",50],["m","Lãi trên biến phí mỗi ngày (triệu đồng)",57.2],["t","Công suất thêm khi làm bù (%)",25]],
 f:function(v){var u=1-v.g/100,q=v.d*v.n*u,w=v.d*v.m*u*(1-v.b/100),r=v.t>0?function(x){return F(x/(v.t/100*v.n),1)+" ngày"}:function(){return "không xác định"};return [["Lãi mất hẳn",F(w)+" triệu đ"],["Kết quả chưa làm",F(q)],["Trong đó khách chờ, phải làm bù",F(q*v.b/100)],["Ngày để hết, nếu làm bù tất cả",r(q)],["Ngày để hết, nếu chỉ khách chờ",r(q*v.b/100)]]}},
mt:{i:[["a","Rủi ro A: lần mỗi năm",.9],["x","Rủi ro A: triệu đồng mỗi lần",190],["b","Rủi ro B: lần mỗi năm",.2],["y","Rủi ro B: triệu đồng mỗi lần",50]],
 f:function(v){var p=function(z){return z<.05?1:z<.2?2:z<1?3:z<5?4:5},m=function(z){return z<10?1:z<50?2:z<200?3:z<1000?4:5},A=p(v.a)*m(v.x),B=p(v.b)*m(v.y),e=v.a*v.x,h=v.b*v.y;return [["A: điểm ma trận",p(v.a)+" × "+m(v.x)+" = "+A],["B: điểm ma trận",p(v.b)+" × "+m(v.y)+" = "+B],["A: kỳ vọng mỗi năm",F(e,1)+" triệu đ"],["B: kỳ vọng mỗi năm",F(h,1)+" triệu đ"],["Ma trận và tiền có xếp cùng thứ tự không?",A===B?(Math.abs(e-h)<1e-9?"Như nhau":"Ma trận nói hòa, tiền nói khác"):((A>B)===(e>h)?"Cùng thứ tự":"Ngược nhau")]]}},
snp:{i:[["k","Số SNP",10],["f","Tần số alen ít gặp hơn (%)",50],["n","Mẫu mỗi năm",720],["e","Tỉ lệ nhầm: 1 trên",1500]],
 f:function(v){var p=v.f/100,q=1-p,z=p*p*p*p+4*p*p*q*q+q*q*q*q,t=Math.pow(z,v.k),s=v.e>0?v.n/v.e:0;return [["Trùng ngẫu nhiên ở một SNP",F(z,3)],["Trùng ở mọi SNP",t>0?"1 trên "+F(1/t):"gần 0"],["Ca nhầm dự kiến mỗi năm",F(s,2)],["Bỏ sót mỗi năm nếu chỉ so giới tính",F(s*.5,2)],["Bỏ sót mỗi năm khi so SNP",F(s*t,6)]]}}};
$$("[data-calc]").forEach(function(b){var c=C[b.dataset.calc],g=el("div","grid"),o=el("div","out"),I={};if(!c)return;
 c.i.forEach(function(x){var l=el("label","",x[1]),n=el("input");n.type="number";n.step="any";n.value=x[2];n.oninput=run;l.appendChild(n);g.appendChild(l);I[x[0]]=n});b.appendChild(g);b.appendChild(o);
 function run(){var v={};for(var k in I)v[k]=parseFloat(I[k].value)||0;o.textContent="";c.f(v).forEach(function(r){var d=el("div");d.appendChild(el("span","",r[0]));d.appendChild(el("b","",r[1]));o.appendChild(d)})}run()});

// ba máy tính có giao diện riêng
var U={
vai:function(b){var V=["Đề nghị","Duyệt","Nhận hàng","Giữ kho","Báo tiêu hao","Đối chiếu","Trả tiền"],X=["01","02","05","06","12","13","16","25","26","34","35","36","45","56"],P=["An","Bình","Chi","Dũng","Kế toán vật tư"],S=[[0,2,3],[3,4],[1],[6],[]],t=el("table"),h=el("tr"),m=el("div","msg"),I=[];h.appendChild(el("th","","Người"));V.forEach(function(v){h.appendChild(el("th","",v))});t.appendChild(h);
 P.forEach(function(p,i){var r=el("tr");r.appendChild(el("td","",p));I[i]=[];V.forEach(function(v,j){var d=el("td"),c=el("input");c.type="checkbox";c.checked=S[i].indexOf(j)>=0;c.setAttribute("aria-label",p+": "+v);c.onchange=run;d.appendChild(c);r.appendChild(d);I[i][j]=c});t.appendChild(r)});var w=el("div","tbl-wrap");w.appendChild(t);b.appendChild(w);b.appendChild(m);
 function run(){m.textContent="";var n=0;P.forEach(function(p,i){X.forEach(function(x){if(I[i][x[0]].checked&&I[i][x[1]].checked){n++;m.appendChild(el("div","","Xung đột: "+p+" vừa "+V[x[0]].toLowerCase()+" vừa "+V[x[1]].toLowerCase()))}})});V.forEach(function(v,j){if(!P.some(function(p,i){return I[i][j].checked})){n++;m.appendChild(el("div","","Vai trống: không ai "+v.toLowerCase()))}});if(!n)m.appendChild(el("div","","Không còn xung đột và không vai nào trống."))}run()},
nam:function(b){var R=[[.4,150,600,.5,.7],[1,40,150,.6,.6],[.1,900,3000,.4,.6],[.15,200,1000,.5,.3],[.67,150,450,.6,.3],[.3,150,330,0,.9],[.3,120,400,.2,.5],[.05,800,4000,.6,.2],[.4,100,250,.3,.6],[.25,120,600,.7,.3]],g=el("button","go","Tung 30 năm"),l=el("label"),c=el("input"),s=el("div","sb"),m=el("div","msg");c.type="checkbox";l.appendChild(c);l.appendChild(document.createTextNode(" Đã có bộ kiểm soát"));b.appendChild(g);b.appendChild(document.createTextNode("  "));b.appendChild(l);b.appendChild(s);b.appendChild(m);
 function z(){return Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(6.283185*Math.random())}
 function run(){var A=[],k=c.checked;for(var y=0;y<30;y++){var t=0;R.forEach(function(r){var L=Math.exp(-r[0]*(k?1-r[3]:1)),p=1,n=-1;do{n++;p*=Math.random()}while(p>L);for(;n>0;n--)t+=r[1]*Math.exp(Math.log(r[2]/r[1])/1.28155*z())*(k?1-r[4]:1)});A.push(t)}s.textContent="";A.forEach(function(v,i){var e=el("i",v>1000?"x":"");e.style.height=Math.max(1,Math.min(100,v/30))+"%";e.title="Năm "+(i+1)+": "+F(v)+" triệu đồng";s.appendChild(e)});var o=A.slice().sort(function(a,b){return a-b}),q=A.filter(function(v){return v>1000}).length;m.textContent="Năm giữa bảng: "+F((o[14]+o[15])/2)+" triệu. Năm nặng nhất: "+F(o[29])+" triệu. Số năm mất trên 1 tỷ: "+q+" trên 30. Cột cao nhất của hình là 3 tỷ; năm nặng hơn bị cắt ngọn."}g.onclick=run;c.onchange=run;run()}
};
$$("[data-calc]").forEach(function(b){if(U[b.dataset.calc])U[b.dataset.calc](b)});
})();
