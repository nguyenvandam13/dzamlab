(function(){
var K={accent:"#0f766e",b488:"#2563a8",r638:"#b4364a",warn:"#b7791f",v405:"#6b4fa3",ok:"#2f855a",bad:"#c0392b",muted:"#7b8a91"},CY=["accent","b488","warn","r638","v405","ok","muted"];
function E(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;")}
function col(c,i){return K[c]||K[CY[(i||0)%7]]}
function T(x,y,s,o){o=o||{};return '<text x="'+x+'" y="'+y+'" font-size="'+(o.z||14)+'" fill="'+(o.f||"#1d2a30")+'" text-anchor="'+(o.a||"start")+'"'+(o.b?' font-weight="600"':'')+'>'+E(s)+'</text>'}
function wrap(s,w,z){var m=Math.max(4,Math.floor(w/(z*.54))),o=[],l="";String(s).split(" ").forEach(function(x){if(l&&(l+" "+x).length>m){o.push(l);l=x}else l=l?l+" "+x:x});if(l)o.push(l);return o}
function V(x,d){return Number(x).toLocaleString("vi-VN",{maximumFractionDigits:d==null?1:d})}
function R(x,y,w,h,f,o){return '<rect x="'+x+'" y="'+y+'" width="'+Math.max(0,w)+'" height="'+Math.max(0,h)+'" fill="'+f+'" '+(o||"")+'/>'}
function svg(w,h,s){return '<svg viewBox="0 0 '+w+' '+Math.ceil(h)+'" role="img">'+s+'</svg>'}
function box(x,y,w,h,c,t,d){var s=R(x,y,w,h,c,'fill-opacity=".09" stroke="'+c+'" rx="8"'),a=wrap(t,w-20,15),b=d?wrap(d,w-20,13):[],yy=y+(h-a.length*19-b.length*17)/2+14;
 a.forEach(function(l){s+=T(x+w/2,yy,l,{a:"middle",z:15,b:1,f:c});yy+=19});b.forEach(function(l){s+=T(x+w/2,yy,l,{a:"middle",z:13,f:"#42545c"});yy+=17});return s}
function bh(t,d,w){return wrap(t,w-20,15).length*19+(d?wrap(d,w-20,13).length*17:0)+22}
var X={
flow:function(o){var n=o.n,p=Math.min(o.per||n.length,n.length),W=860,g=30,w=(W-g*(p-1))/p,h=Math.max.apply(0,n.map(function(b){return bh(b[0],b[1],w)})),s="",rows=Math.ceil(n.length/p);
 n.forEach(function(b,i){var r=Math.floor(i/p),c=i%p,x=c*(w+g),y=r*(h+34)+1,k=col(b[2],i);s+=box(x+1,y,w-2,h,k,b[0],b[1]);
  if(i<n.length-1){if(c<p-1)s+='<path d="M'+(x+w+5)+' '+(y+h/2)+'h16m-6 -5l6 5l-6 5" stroke="#7b8a91" stroke-width="2" fill="none"/>';else s+='<path d="M'+(x+w/2)+' '+(y+h+4)+'v12H'+(w/2)+'v12m-5 -6l5 6l5 -6" stroke="#7b8a91" stroke-width="2" fill="none"/>'}});return svg(W,rows*(h+34)-32,s)},
cards:function(o){var n=o.n,p=o.per||3,W=860,g=14,w=(W-g*(p-1))/p,h=Math.max.apply(0,n.map(function(b){return bh(b[0],b[1],w)})),s="";n.forEach(function(b,i){s+=box((i%p)*(w+g)+1,Math.floor(i/p)*(h+g)+1,w-2,h,col(b[2],i),b[0],b[1])});return svg(W,Math.ceil(n.length/p)*(h+g)-g+2,s)},
bars:function(o){var n=o.n,W=860,lw=o.lw||230,m=o.max||Math.max.apply(0,n.map(function(b){return b[1]})),y=4,s="";n.forEach(function(b,i){var ls=wrap(b[0],lw-12,14),h=Math.max(30,ls.length*17+8),w=(W-lw-150)*b[1]/m;ls.forEach(function(l,j){s+=T(lw-10,y+h/2+5+(j-(ls.length-1)/2)*17,l,{a:"end"})});s+=R(lw,y+h/2-11,w,22,col(b[2]||"accent"),'rx="3"')+T(lw+w+8,y+h/2+5,V(b[1],o.d)+(o.u||""),{b:1});y+=h+7});return svg(W,y,s)},
stack:function(o){var W=860,lw=o.lw||190,y=6,s="",x=lw,k=o.k,ly=0;k.forEach(function(q,i){var w=q.length*7.8+34;if(x+w>W){x=lw;ly+=22}s+=R(x,y+ly,13,13,col(o.c&&o.c[i],i),'rx="2"')+T(x+19,y+ly+12,q);x+=w});y+=ly+32;
 var tot=o.n.map(function(r){return r[1].reduce(function(a,b){return a+b},0)}),m=o.pct?1:Math.max.apply(0,tot);
 o.n.forEach(function(r,j){var x=lw,M=o.pct?tot[j]:m,ls=wrap(r[0],lw-12,14);ls.forEach(function(l,q){s+=T(lw-10,y+20+(q-(ls.length-1)/2)*17,l,{a:"end"})});r[1].forEach(function(v,i){var w=(W-lw-(o.pct?10:110))*v/M;s+=R(x,y,Math.max(0,w-1.5),32,col(o.c&&o.c[i],i));var t=V(v,o.d)+(o.pct?"%":"");if(w>t.length*8+6)s+=T(x+w/2,y+21,t,{a:"middle",f:"#fff",b:1,z:13});x+=w});if(!o.pct)s+=T(x+7,y+21,V(tot[j],o.d)+(o.u||""),{b:1});y+=46});return svg(W,y,s)},
wf:function(o){var n=o.n,W=860,H=330,b=50,m=0,c=0,mn=0;n.forEach(function(r){if(r[2])c=r[1];else c+=r[1];m=Math.max(m,c);mn=Math.min(mn,c)});c=0;var w=W/n.length,s="",Y=function(v){return 26+(H-b-26)*(m-v)/(m-mn)};
 n.forEach(function(r,i){var a=r[2]?0:c,e=r[2]?r[1]:c+r[1],f=r[2]?K.accent:r[1]<0?K.bad:K.ok;if(o.cost&&!r[2])f=r[1]<0?K.ok:K.bad;s+=R(i*w+w*.14,Y(Math.max(a,e)),w*.72,Math.max(2,Math.abs(Y(a)-Y(e))),f,'rx="2"');s+=T(i*w+w/2,Y(Math.max(a,e))-7,V(r[1],o.d),{a:"middle",b:1});wrap(r[0],w-4,13).forEach(function(l,j){s+=T(i*w+w/2,H-b+18+j*16,l,{a:"middle",z:13})});c=e;if(i<n.length-1)s+='<path d="M'+(i*w+w*.86)+' '+Y(c)+'h'+w*.28+'" stroke="#9aa8ae" stroke-dasharray="3 3"/>'});
 s+='<path d="M0 '+Y(0)+'H'+W+'" stroke="#9aa8ae"/>';return svg(W,H+10,s)},
line:function(o){var W=860,H=o.H||340,l=78,r=20,t=34,b=54,all=[].concat.apply([],o.s.map(function(q){return q[1]})),xs=all.map(function(p){return p[0]}),ys=all.map(function(p){return p[1]}),x0=o.x0!=null?o.x0:Math.min.apply(0,xs),x1=o.x1||Math.max.apply(0,xs),y0=o.y0!=null?o.y0:Math.min(0,Math.min.apply(0,ys)),y1=o.y1||Math.max.apply(0,ys)*1.06,X_=function(v){return l+(W-l-r)*(v-x0)/(x1-x0)},Y=function(v){return t+(H-t-b)*(y1-v)/(y1-y0)},s="",i;
 for(i=0;i<=5;i++){var v=y0+(y1-y0)*i/5;s+='<path d="M'+l+' '+Y(v)+'H'+(W-r)+'" stroke="#e1e8ea"/>'+T(l-8,Y(v)+5,V(v,y1-y0<10?1:0),{a:"end",z:13,f:"#51636c"})}
 (o.xt||[0,1,2,3,4,5].map(function(i){return x0+(x1-x0)*i/5})).forEach(function(v){s+=T(X_(v),H-b+20,V(v),{a:"middle",z:13,f:"#51636c"})});
 if(y0<0)s+='<path d="M'+l+' '+Y(0)+'H'+(W-r)+'" stroke="#7b8a91"/>';
 (o.v||[]).forEach(function(m){s+='<path d="M'+X_(m[0])+' '+t+'V'+(H-b)+'" stroke="#7b8a91" stroke-dasharray="4 4"/>'+T(X_(m[0])+6,H-b-9,m[1],{z:13,f:"#42545c"})});
 var lx=l;o.s.forEach(function(q,i){var k=col(q[2],i);s+='<path d="M'+q[1].map(function(p){return X_(p[0]).toFixed(1)+" "+Y(p[1]).toFixed(1)}).join("L")+'" stroke="'+k+'" stroke-width="2.6" fill="none"'+(q[3]?' stroke-dasharray="7 5"':'')+'/>';if(q[4])q[1].forEach(function(p){s+='<circle cx="'+X_(p[0])+'" cy="'+Y(p[1])+'" r="4.5" fill="'+k+'"/>'});s+=R(lx,9,16,4,k)+T(lx+22,16,q[0],{f:k,b:1,z:13.5});lx+=q[0].length*7.7+44});
 s+=T(l+(W-l-r)/2,H-9,o.xl||"",{a:"middle",z:13.5,f:"#42545c"})+T(4,t-4,"",{});return svg(W,H,s)+'<div style="font-size:13.5px;color:#51636c">Trục đứng: '+E(o.yl||"")+'</div>'},
cmp:function(o){var p=o.n,W=860,g=16,w=(W-g*(p.length-1))/p.length,L=p.map(function(c){return c[1].map(function(t){return wrap(t,w-42,14)})}),h=Math.max.apply(0,L.map(function(a){return a.reduce(function(q,b){return q+b.length*18+8},0)}))+58,s="";p.forEach(function(c,i){var x=i*(w+g)+1,k=col(c[2],i),y=62;s+=R(x,1,w-2,h,"#fff",'stroke="'+k+'" rx="8"')+R(x,1,w-2,38,k,'rx="8" fill-opacity=".13"')+T(x+w/2,26,c[0],{a:"middle",b:1,f:k,z:15});L[i].forEach(function(a){s+='<circle cx="'+(x+17)+'" cy="'+(y-5)+'" r="3" fill="'+k+'"/>';a.forEach(function(q){s+=T(x+28,y,q);y+=18});y+=8})});return svg(W,h+3,s)}
};
[].forEach.call(document.querySelectorAll("figure[data-fig]"),function(f){try{var o=JSON.parse(f.getAttribute("data-fig")),d=document.createElement("div");d.className="figs";d.innerHTML=X[o.t](o);var c=f.querySelector("figcaption");if(c)d.querySelector("svg").setAttribute("aria-label",c.textContent);f.insertBefore(d,c)}catch(e){console.error("fig",e)}});
})();
