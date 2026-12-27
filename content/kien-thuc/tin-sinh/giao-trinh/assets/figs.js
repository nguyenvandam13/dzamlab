/* Vẽ hình minh họa từ thuộc tính data-fig (SVG, không cần thư viện ngoài) */
(function(){
  var C = {accent:"#0f766e",b488:"#1d6fb8",v405:"#6d4bb5",r638:"#b23a48",warn:"#b7791f",ok:"#2f855a",bad:"#c53030",muted:"#7a8590"};
  var INK="#1d2329", INK2="#4a5560", LINE="#cfd5da";
  function col(c){ return C[c]||c||C.accent; }
  function esc(s){ return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"); }
  function wrap(s, max){ s=String(s||""); if(!s) return []; var w=s.split(" "), out=[], cur="";
    w.forEach(function(x){ if((cur+" "+x).trim().length>max && cur){ out.push(cur); cur=x; } else cur=(cur+" "+x).trim(); }); if(cur) out.push(cur); return out; }
  function text(x,y,s,o){ o=o||{}; var lines=wrap(s,o.max||22), lh=o.lh||16, y0=y-(lines.length-1)*lh/2;
    return lines.map(function(l,i){ return "<text x='"+x+"' y='"+(y0+i*lh)+"' text-anchor='"+(o.anchor||"middle")+"' font-size='"+(o.size||13)+"' font-weight='"+(o.w||400)+"' fill='"+(o.fill||INK)+"' font-family='IBM Plex Sans,system-ui,sans-serif'"+(o.halo?" paint-order='stroke' stroke='#fff' stroke-width='5' stroke-linejoin='round'":"")+">"+esc(l)+"</text>"; }).join(""); }
  function box(x,y,w,h,c,strong){ return "<rect x='"+x+"' y='"+y+"' width='"+w+"' height='"+h+"' rx='9' fill='"+col(c)+"' fill-opacity='"+(strong?0.16:0.08)+"' stroke='"+col(c)+"' stroke-width='"+(strong?2:1.3)+"'/>"; }
  function arrow(id,c){ return "<marker id='"+id+"' viewBox='0 0 10 10' refX='9' refY='5' markerWidth='7' markerHeight='7' orient='auto-start-reverse'><path d='M0 0L10 5L0 10z' fill='"+(c||"#8a949c")+"'/></marker>"; }
  function svg(w,h,body){ return "<svg viewBox='0 0 "+w+" "+h+"' xmlns='http://www.w3.org/2000/svg' role='img'>"+body+"</svg>"; }
  var uid=0;

  var R = {};
  function tb(x,yc,t,b,tm,bm,ts,bs){ var nt=wrap(t,tm).length, nb=b?wrap(b,bm).length:0, H=nt*17+(nb?6+nb*16:0), y0=yc-H/2;
    return text(x,y0+12+(nt-1)*17/2,t,{w:600,size:ts||14,max:tm,lh:17})+(nb?text(x,y0+nt*17+6+12+(nb-1)*8,b,{size:bs||12.5,fill:INK2,max:bm,lh:16}):""); }
  function tbH(t,b,tm,bm){ var nt=wrap(t,tm).length, nb=b?wrap(b,bm).length:0; return nt*17+(nb?6+nb*16:0); }
  R.cards = function(d){ var per=d.per||3, n=d.items.length, W=760, g=14, w=(W-g*(per-1))/per, tm=Math.floor(w/8.5), bm=Math.floor(w/7), out="";
    var h=d.h||78; d.items.forEach(function(it){ h=Math.max(h,tbH(it[0],it[1],tm,bm)+24); }); var rows=Math.ceil(n/per);
    d.items.forEach(function(it,i){ var r=Math.floor(i/per), c=i%per, x=c*(w+g), y=r*(h+g);
      out+=box(x+1,y+1,w-2,h-2,it[2])+tb(x+w/2,y+h/2,it[0],it[1],tm,bm); });
    return svg(W,rows*(h+g)-g+2,out); };
  R.flow = function(d){ var per=d.per||d.n.length, n=d.n.length, W=760, gx=34, w=(W-gx*(per-1))/per, gy=40, rows=Math.ceil(n/per), id="ar"+(uid++), out="<defs>"+arrow(id)+"</defs>", tm=Math.floor(w/8), bm=Math.floor(w/6.6);
    var h=d.h||74; d.n.forEach(function(it){ h=Math.max(h,tbH(it[0],it[1],tm,bm)+22); });
    var pos=d.n.map(function(it,i){ var r=Math.floor(i/per), c=i%per; if(d.snake && r%2) c=per-1-c; return {x:c*(w+gx), y:r*(h+gy)}; });
    pos.forEach(function(p,i){ if(i===0) return; var a=pos[i-1];
      if (a.y===p.y){ var x1=a.x<p.x?a.x+w:a.x, x2=a.x<p.x?p.x:p.x+w; out+="<line x1='"+x1+"' y1='"+(p.y+h/2)+"' x2='"+(x2+(a.x<p.x?-3:3))+"' y2='"+(p.y+h/2)+"' stroke='#8a949c' stroke-width='1.4' marker-end='url(#"+id+")'/>"; }
      else { out+="<line x1='"+(a.x+w/2)+"' y1='"+(a.y+h)+"' x2='"+(p.x+w/2)+"' y2='"+(p.y-3)+"' stroke='#8a949c' stroke-width='1.4' marker-end='url(#"+id+")'/>"; } });
    d.n.forEach(function(it,i){ var p=pos[i]; out+=box(p.x+1,p.y+1,w-2,h-2,it[2])+tb(p.x+w/2,p.y+h/2,it[0],it[1],tm,bm,13.5,12); });
    return svg(W,rows*(h+gy)-gy+2,out); };
  R.cmp = function(d){ var n=d.p.length, W=760, g=16, w=(W-g*(n-1))/n, mx=Math.floor((w-40)/6.8), out="", H=0;
    var lay=d.p.map(function(p){ var y=52, ys=[]; p[1].forEach(function(s){ var nl=wrap(s,mx).length; ys.push([y,nl]); y+=nl*16+8; }); H=Math.max(H,y); return ys; }); H+=8;
    d.p.forEach(function(p,i){ var x=i*(w+g); out+=box(x+1,1,w-2,H-2,p[2])+"<rect x='"+(x+1)+"' y='1' width='"+(w-2)+"' height='38' rx='9' fill='"+col(p[2])+"' fill-opacity='.18'/>"+text(x+w/2,25,p[0],{w:600,size:14,max:40});
      p[1].forEach(function(s,j){ var y=lay[i][j][0], nl=lay[i][j][1]; out+="<circle cx='"+(x+18)+"' cy='"+(y+8)+"' r='3.5' fill='"+col(p[2])+"'/>"+text(x+30,y+12+(nl-1)*8,s,{anchor:"start",size:13,max:mx,lh:16}); }); });
    return svg(W,H+2,out); };
  R.tree = function(d){ var n=d.b.length, W=760, rw=220, rh=50, y0=10, bw=(W-14*(n-1))/n, by=110, id="ar"+(uid++), out="<defs>"+arrow(id)+"</defs>", maxH=0;
    out+=box(W/2-rw/2,y0,rw,rh,"accent",true)+text(W/2,y0+rh/2+4,d.root,{w:600,size:14,max:28});
    d.b.forEach(function(b,i){ var x=i*(bw+14), leaves=String(b[1]||"").split("|");
      out+="<path d='M"+(W/2)+" "+(y0+rh)+" V"+(by-26)+" H"+(x+bw/2)+" V"+(by-3)+"' fill='none' stroke='#8a949c' stroke-width='1.3' marker-end='url(#"+id+")'/>";
      var lh=leaves.reduce(function(s,l){return s+wrap(l,Math.floor(bw/6.6)).length;},0), h=46+lh*16+8; maxH=Math.max(maxH,h);
      out+=box(x+1,by,bw-2,h,b[2])+text(x+bw/2,by+22,b[0],{w:600,size:13,max:Math.floor(bw/7.6)});
      var yy=by+48; leaves.forEach(function(l){ var ls=wrap(l,Math.floor(bw/6.6)); ls.forEach(function(s){ out+=text(x+bw/2,yy,s,{size:12,fill:INK2,max:200}); yy+=16; }); }); });
    return svg(W,by+maxH+4,out); };
  R.time = function(d){ var n=d.items.length, W=760, step=(W-170)/(n-1||1), y=46, out="<line x1='85' y1='"+y+"' x2='"+(W-85)+"' y2='"+y+"' stroke='"+LINE+"' stroke-width='3'/>";
    d.items.forEach(function(it,i){ var x=85+i*step; out+="<circle cx='"+x+"' cy='"+y+"' r='9' fill='"+col(it[2])+"'/>"+text(x,22,it[0],{w:600,size:13.5,max:16})+text(x,82,it[1],{size:12.5,fill:INK2,max:Math.max(12,Math.floor(step/7))}); });
    return svg(W,124,out); };
  R.bars = function(d){ var n=d.items.length, W=760, lw=d.lw||250, bh=26, g=12, max=d.max||Math.max.apply(null,d.items.map(function(i){return i[1];})), out="";
    d.items.forEach(function(it,i){ var y=i*(bh+g), w=(W-lw-90)*it[1]/max; out+=text(lw-10,y+bh/2+4,it[0],{anchor:"end",size:13,max:40})+"<rect x='"+lw+"' y='"+y+"' width='"+Math.max(1,w)+"' height='"+bh+"' rx='5' fill='"+col(it[2])+"' fill-opacity='.8'/>"+text(lw+w+8,y+bh/2+4,(d.fmt?d.fmt.replace("{}",String(it[1]).replace(".",",")):String(it[1]).replace(".",",")+(d.unit||"")),{anchor:"start",size:13,w:600,max:30}); });
    return svg(W,n*(bh+g),out); };
  R.cycle = function(d){ var n=d.n.length, W=760, H=330, cx=W/2, cy=H/2, r=118, out="";
    out+="<circle cx='"+cx+"' cy='"+cy+"' r='"+r+"' fill='none' stroke='"+LINE+"' stroke-width='2' stroke-dasharray='5 5'/>";
    out+="<circle cx='"+cx+"' cy='"+cy+"' r='62' fill='"+C.accent+"' fill-opacity='.12' stroke='"+C.accent+"' stroke-width='2'/>"+text(cx,cy+4,d.center,{w:600,size:13.5,max:14});
    d.n.forEach(function(it,i){ var a=-Math.PI/2+i*2*Math.PI/n, x=cx+r*Math.cos(a), y=cy+r*Math.sin(a), w=170, h=46;
      out+="<rect x='"+(x-w/2)+"' y='"+(y-h/2)+"' width='"+w+"' height='"+h+"' rx='9' fill='#fff' stroke='"+col(it[1])+"' stroke-width='1.6'/>"+text(x,y+4,it[0],{size:13,w:600,max:22}); });
    return svg(W,H,out); };
  function axes(d,W,H,m){ var xs=function(v){ var lo=d.xmin, hi=d.xmax; if(d.logx){ lo=Math.log10(lo); hi=Math.log10(hi); v=Math.log10(v);} return m.l+(v-lo)/(hi-lo)*(W-m.l-m.r); };
    var ys=function(v){ return H-m.b-(v-d.ymin)/(d.ymax-d.ymin)*(H-m.t-m.b); }, out="";
    (d.yt||[]).forEach(function(t){ out+="<line x1='"+m.l+"' x2='"+(W-m.r)+"' y1='"+ys(t[0])+"' y2='"+ys(t[0])+"' stroke='#eceff1'/>"+text(m.l-8,ys(t[0])+4,t[1],{anchor:"end",size:12,fill:INK2}); });
    (d.xt||[]).forEach(function(t){ out+=text(xs(t[0]),H-m.b+18,t[1],{size:12,fill:INK2}); });
    out+="<line x1='"+m.l+"' x2='"+(W-m.r)+"' y1='"+(H-m.b)+"' y2='"+(H-m.b)+"' stroke='#8a949c'/>";
    if(d.xl) out+=text((m.l+W-m.r)/2,H-6,d.xl,{size:12.5,fill:INK2,max:80});
    if(d.yl) out+="<text transform='translate(14 "+((m.t+H-m.b)/2)+") rotate(-90)' text-anchor='middle' font-size='12.5' fill='"+INK2+"' font-family='IBM Plex Sans,sans-serif'>"+esc(d.yl)+"</text>";
    return {xs:xs,ys:ys,out:out}; }
  R.line = function(d){ var W=760,H=d.H||320,m={l:64,r:190,t:16,b:44}, a=axes(d,W,H,m), out=a.out;
    (d.hl||[]).forEach(function(h){ out+="<line x1='"+m.l+"' x2='"+(W-m.r)+"' y1='"+a.ys(h[0])+"' y2='"+a.ys(h[0])+"' stroke='"+C.bad+"' stroke-dasharray='5 4'/>"+text(d.series.length>2?W-m.r-6:W-m.r+6,a.ys(h[0])-6,h[1],{anchor:d.series.length>2?"end":"start",size:12,fill:C.bad,max:d.series.length>2?40:24,halo:true}); });
    d.series.forEach(function(s){ var pts=s[1].map(function(p){return a.xs(p[0])+","+a.ys(p[1]);}).join(" "), lastp=s[1][s[1].length-1];
      out+="<polyline points='"+pts+"' fill='none' stroke='"+col(s[2])+"' stroke-width='2.2'/>";
      if(!d.nodot && s[1].length<60) s[1].forEach(function(p){ out+="<circle cx='"+a.xs(p[0])+"' cy='"+a.ys(p[1])+"' r='3' fill='"+col(s[2])+"'/>"; });
      });
    d.series.forEach(function(s,i){ var ly=m.t+10+i*30; out+="<line x1='"+(W-m.r+14)+"' x2='"+(W-m.r+34)+"' y1='"+ly+"' y2='"+ly+"' stroke='"+col(s[2])+"' stroke-width='3'/>"+text(W-m.r+40,ly+4,s[0],{anchor:"start",size:12,w:600,fill:col(s[2]),max:21,lh:14}); });
    return svg(W,H,out); };
  R.dist = function(d){ var W=760,H=d.H||300,m={l:20,r:20,t:30,b:44}; d.ymin=0;
    var mx=0, pdf=function(x,mu,sd){ return Math.exp(-0.5*Math.pow((x-mu)/sd,2))/(sd*Math.sqrt(2*Math.PI)); };
    d.curves.forEach(function(c){ mx=Math.max(mx,pdf(c[1],c[1],c[2])); }); d.ymax=mx*1.12;
    var a=axes(d,W,H,m), out=a.out;
    (d.marks||[]).forEach(function(k){ out+="<line x1='"+a.xs(k[0])+"' x2='"+a.xs(k[0])+"' y1='"+(m.t+32)+"' y2='"+(H-m.b)+"' stroke='"+col(k[2]||"bad")+"' stroke-width='1.6' stroke-dasharray='5 4'/>"+text(a.xs(k[0]),m.t-10,k[1],{size:12,w:600,fill:col(k[2]||"bad"),max:40}); });
    d.curves.forEach(function(c){ var pts=[], lo=Math.max(d.xmin,c[1]-4*c[2]), hi=Math.min(d.xmax,c[1]+4*c[2]);
      for(var i=0;i<=120;i++){ var x=lo+(hi-lo)*i/120; pts.push(a.xs(x)+","+a.ys(pdf(x,c[1],c[2]))); }
      out+="<polygon points='"+a.xs(lo)+","+a.ys(0)+" "+pts.join(" ")+" "+a.xs(hi)+","+a.ys(0)+"' fill='"+col(c[3])+"' fill-opacity='.14' stroke='"+col(c[3])+"' stroke-width='2'/>";
      out+=text(a.xs(c[1]),a.ys(pdf(c[1],c[1],c[2]))-8,c[0],{size:12.5,w:600,fill:col(c[3]),max:20,halo:true}); });
    return svg(W,H,out); };

  /* ===== Hình minh họa sinh học và công nghệ ===== */
  var BASE = {A:"#2f9e44",C:"#1d6fb8",G:"#d9822b",T:"#c92a2a",N:"#7a8590"};
  var COMP = {A:"T",T:"A",C:"G",G:"C",N:"N"};
  function rng(seed){ var a=seed>>>0||1; return function(){ a|=0; a=a+0x6D2B79F5|0; var t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
  function mono(x,y,s,o){ o=o||{}; return "<text x='"+x+"' y='"+y+"' text-anchor='"+(o.anchor||"middle")+"' font-size='"+(o.size||12)+"' font-weight='"+(o.w||500)+"' fill='"+(o.fill||INK)+"' font-family='IBM Plex Mono,Consolas,monospace'>"+esc(s)+"</text>"; }
  function arrowR(x1,y,x2,c,id){ return "<line x1='"+x1+"' y1='"+y+"' x2='"+x2+"' y2='"+y+"' stroke='"+(c||"#8a949c")+"' stroke-width='1.4' marker-end='url(#"+id+")'/>"; }

  /* DNA hai mạch: {t:"dna", seq:"ATGC…", mark:[i…], alt:{i:"T"}, cap:[[i,j,"nhãn"]]} */
  R.dna = function(d){ var s=d.seq, n=s.length, W=760, cw=Math.min(34,(W-80)/n), x0=(W-cw*n)/2, y1=46, y2=y1+64, out="";
    out+=text(x0-14,y1+5,"5′",{anchor:"end",size:12,fill:INK2})+text(x0+cw*n+14,y1+5,"3′",{anchor:"start",size:12,fill:INK2});
    out+=text(x0-14,y2+5,"3′",{anchor:"end",size:12,fill:INK2})+text(x0+cw*n+14,y2+5,"5′",{anchor:"start",size:12,fill:INK2});
    out+="<line x1='"+x0+"' x2='"+(x0+cw*n)+"' y1='"+(y1-16)+"' y2='"+(y1-16)+"' stroke='#9aa5ae' stroke-width='3' stroke-linecap='round'/>";
    out+="<line x1='"+x0+"' x2='"+(x0+cw*n)+"' y1='"+(y2+16)+"' y2='"+(y2+16)+"' stroke='#9aa5ae' stroke-width='3' stroke-linecap='round'/>";
    (d.cap||[]).forEach(function(c){ var a=x0+c[0]*cw, b=x0+(c[1]+1)*cw; out+="<rect x='"+(a+1)+"' y='"+(y1-28)+"' width='"+(b-a-2)+"' height='"+(y2-y1+56)+"' rx='8' fill='"+col(c[3]||"accent")+"' fill-opacity='.07' stroke='"+col(c[3]||"accent")+"' stroke-dasharray='4 3'/>"+text((a+b)/2,y2+48,c[2],{size:12,fill:col(c[3]||"accent"),w:600,max:40}); });
    for(var i=0;i<n;i++){ var b=s[i], alt=d.alt&&d.alt[i], bb=alt||b, cb=COMP[bb]||"N", x=x0+i*cw+cw/2, mk=(d.mark||[]).indexOf(i)>=0||alt;
      out+="<line x1='"+x+"' x2='"+x+"' y1='"+(y1-16)+"' y2='"+(y1-9)+"' stroke='#9aa5ae'/><line x1='"+x+"' x2='"+x+"' y1='"+(y2+9)+"' y2='"+(y2+16)+"' stroke='#9aa5ae'/>";
      out+="<line x1='"+x+"' x2='"+x+"' y1='"+(y1+10)+"' y2='"+(y2-10)+"' stroke='#c7cdd2' stroke-dasharray='2 3'/>";
      out+="<rect x='"+(x-cw/2+2)+"' y='"+(y1-9)+"' width='"+(cw-4)+"' height='18' rx='4' fill='"+BASE[bb]+"' fill-opacity='"+(mk?1:.85)+"' stroke='"+(mk?INK:"none")+"' stroke-width='"+(mk?2:0)+"'/>"+mono(x,y1+4,bb,{fill:"#fff",w:600});
      out+="<rect x='"+(x-cw/2+2)+"' y='"+(y2-9)+"' width='"+(cw-4)+"' height='18' rx='4' fill='"+BASE[cb]+"' fill-opacity='"+(mk?1:.85)+"' stroke='"+(mk?INK:"none")+"' stroke-width='"+(mk?2:0)+"'/>"+mono(x,y2+4,cb,{fill:"#fff",w:600});
      if(alt) out+=text(x,y1-34,s[i]+" → "+alt,{size:12.5,w:600,fill:C.bad}); }
    out+=text(16,y1+4,d.l1||"mạch trên",{anchor:"start",size:11.5,fill:INK2,max:12})+text(16,y2+4,d.l2||"mạch dưới",{anchor:"start",size:11.5,fill:INK2,max:12});
    return svg(W,y2+(d.cap?66:34),out); };

  /* Gen: {t:"gene", name, len, exons:[[s,e]], cds:[s,e], vars:[[pos,"nhãn","màu"]], strand:"+"} */
  R.gene = function(d){ var W=760, x0=40, x1=W-40, sc=function(p){ return x0+(p/d.len)*(x1-x0); }, y=96, out="", id="ar"+(uid++);
    out+="<defs>"+arrow(id,"#8a949c")+"</defs>";
    out+="<line x1='"+sc(0)+"' x2='"+sc(d.len)+"' y1='"+y+"' y2='"+y+"' stroke='#8a949c' stroke-width='2'/>";
    for(var k=1;k<8;k++){ var ax=x0+(x1-x0)*k/8; out+="<path d='M"+(ax-4)+" "+(y-4)+"L"+(ax+2)+" "+y+"L"+(ax-4)+" "+(y+4)+"' fill='none' stroke='#8a949c' stroke-width='1.4' transform='"+(d.strand==="-"?"rotate(180 "+(ax-1)+" "+y+")":"")+"'/>"; }
    var cds=d.cds||[0,d.len];
    d.exons.forEach(function(e,i){ var a=Math.max(e[0],cds[0]), b=Math.min(e[1],cds[1]);
      out+="<rect x='"+sc(e[0])+"' y='"+(y-9)+"' width='"+Math.max(2,sc(e[1])-sc(e[0]))+"' height='18' fill='"+C.b488+"' fill-opacity='.35' stroke='"+C.b488+"'/>";
      if(b>a) out+="<rect x='"+sc(a)+"' y='"+(y-15)+"' width='"+Math.max(2,sc(b)-sc(a))+"' height='30' fill='"+C.b488+"' stroke='"+C.b488+"'/>";
      out+=text((sc(e[0])+sc(e[1]))/2,y+36,(d.enames?d.enames[i]:"exon "+(i+1)),{size:11.5,fill:INK2,max:12}); });
    (d.vars||[]).forEach(function(v,i){ var x=sc(v[0]), top=y-46-(i%2)*22; out+="<line x1='"+x+"' x2='"+x+"' y1='"+top+"' y2='"+(y-16)+"' stroke='"+col(v[2]||"bad")+"' stroke-width='1.6'/><circle cx='"+x+"' cy='"+top+"' r='6' fill='"+col(v[2]||"bad")+"'/>"+text(x,top-11,v[1],{size:12,w:600,fill:col(v[2]||"bad"),max:30}); });
    out+=text(x0,y+64,d.name||"",{anchor:"start",size:13,w:600,max:60})+text(x1,y+64,(d.strand==="-"?"phiên mã ←":"phiên mã →"),{anchor:"end",size:12,fill:INK2,max:20});
    out+="<rect x='"+(x1-250)+"' y='"+(y+76)+"' width='22' height='12' fill='"+C.b488+"'/>"+text(x1-222,y+86,"vùng mã hóa",{anchor:"start",size:11.5,fill:INK2})+"<rect x='"+(x1-130)+"' y='"+(y+79)+"' width='22' height='6' fill='"+C.b488+"' fill-opacity='.35' stroke='"+C.b488+"'/>"+text(x1-102,y+86,"UTR",{anchor:"start",size:11.5,fill:INK2});
    return svg(W,y+98,out); };

  /* Read xếp chồng kiểu IGV: {t:"pileup", ref:"…", n:14, pos:i, alt:"T", vaf:.5, err:.01, seed, len:[a,b], strand:true, dup:k} */
  R.pileup = function(d){ var ref=d.ref, L=ref.length, W=760, cw=(W-100)/L, x0=84, r=rng(d.seed||7), rows=[], out="", rh=13, n=d.n||14;
    var lmin=d.len?d.len[0]:Math.floor(L*.45), lmax=d.len?d.len[1]:Math.floor(L*.8), reads=[];
    for(var i=0;i<n;i++){ var len=Math.round(lmin+r()*(lmax-lmin)), st=Math.floor(r()*(L-len*0.5))-Math.floor(len*0.25); reads.push({s:Math.max(0,st),e:Math.min(L,st+len),alt:(d.pos!=null&&r()<(d.vaf||0)),fw:r()<.5,src:(d.src?(r()<d.src?1:0):0)}); }
    reads.sort(function(a,b){return a.s-b.s;});
    reads.forEach(function(rd){ for(var k=0;k<rows.length;k++){ if(rows[k]<rd.s-1){ rd.row=k; rows[k]=rd.e; return; } } rd.row=rows.length; rows.push(rd.e); });
    var ytop=78, H=ytop+rows.length*(rh+4)+28;
    for(var j=0;j<L;j++){ var x=x0+j*cw; out+="<rect x='"+x+"' y='22' width='"+(cw-1)+"' height='16' fill='"+BASE[ref[j]]+"' fill-opacity='.18'/>"+(cw>=11?mono(x+cw/2,34,ref[j],{size:Math.min(12,cw-1),fill:BASE[ref[j]]}):""); }
    out+=text(x0-6,34,"Tham chiếu",{anchor:"end",size:11,fill:INK2,max:12});
    var cov=[], altc=[]; for(j=0;j<L;j++){cov.push(0);altc.push(0);} reads.forEach(function(rd){ for(var j=rd.s;j<rd.e;j++){cov[j]++; if(j===d.pos&&rd.alt) altc[j]++;} });
    var mx=Math.max.apply(null,cov)||1; for(j=0;j<L;j++){ var h=cov[j]/mx*28, x=x0+j*cw; out+="<rect x='"+x+"' y='"+(70-h)+"' width='"+(cw-0.6)+"' height='"+h+"' fill='#b9c2c9'/>"; if(j===d.pos&&altc[j]){ var ha=altc[j]/mx*28; out+="<rect x='"+x+"' y='"+(70-ha)+"' width='"+(cw-0.6)+"' height='"+ha+"' fill='"+BASE[d.alt]+"'/>"; } }
    out+=text(x0-6,64,"Độ phủ",{anchor:"end",size:11,fill:INK2,max:12});
    reads.forEach(function(rd){ var y=ytop+rd.row*(rh+4), xs=x0+rd.s*cw, xe=x0+rd.e*cw, fc=rd.src?"#f3c4cb":"#cfd5da";
      var pts=rd.fw?(xs+","+y+" "+(xe-5)+","+y+" "+xe+","+(y+rh/2)+" "+(xe-5)+","+(y+rh)+" "+xs+","+(y+rh)):((xs+5)+","+y+" "+xe+","+y+" "+xe+","+(y+rh)+" "+(xs+5)+","+(y+rh)+" "+xs+","+(y+rh/2));
      out+="<polygon points='"+pts+"' fill='"+fc+"'/>";
      for(var j=rd.s;j<rd.e;j++){ var b=null; if(j===d.pos&&rd.alt) b=d.alt; else if(r()<(d.err||0)) b="ACGT"[Math.floor(r()*4)]; if(b&&b!==ref[j]){ out+="<rect x='"+(x0+j*cw)+"' y='"+y+"' width='"+(cw-0.6)+"' height='"+rh+"' fill='"+BASE[b]+"'/>"+(cw>=11?mono(x0+j*cw+cw/2,y+rh-2.5,b,{size:Math.min(11,cw-2),fill:"#fff",w:600}):""); } } });
    if(d.pos!=null){ var xp=x0+d.pos*cw+cw/2; out+="<line x1='"+xp+"' x2='"+xp+"' y1='16' y2='"+(H-22)+"' stroke='"+INK+"' stroke-dasharray='3 3' stroke-opacity='.5'/>"; var a=altc[d.pos], t=cov[d.pos]; out+=text(xp,H-6,(d.lab||"vị trí biến thể")+": "+a+"/"+t+" read mang "+d.alt,{size:12,w:600,max:60}); }
    return svg(W,H,out); };

  /* Thanh phân đoạn (cấu trúc phân tử thư viện): {t:"construct", parts:[["nhãn","màu",độ rộng tương đối,"ghi chú"]], title} */
  R.construct = function(d){ var W=760, tot=d.parts.reduce(function(s,p){return s+p[2];},0), x=20, w=W-40, y=40, out="";
    if(d.title) out+=text(20,20,d.title,{anchor:"start",size:12.5,w:600,fill:INK2,max:90});
    d.parts.forEach(function(p,i){ var pw=w*p[2]/tot; out+="<rect x='"+x+"' y='"+y+"' width='"+(pw-2)+"' height='34' rx='5' fill='"+col(p[1])+"' fill-opacity='.85'/>"+text(x+pw/2,y+22,p[0],{size:12,w:600,fill:"#fff",max:Math.max(4,Math.floor(pw/7.2))});
      if(p[3]) out+="<line x1='"+(x+pw/2)+"' x2='"+(x+pw/2)+"' y1='"+(y+36)+"' y2='"+(y+48+(i%2)*18)+"' stroke='#b9c2c9'/>"+text(x+pw/2,y+60+(i%2)*18,p[3],{size:11.5,fill:INK2,max:22});
      x+=pw; });
    if(d.mol){ var id="ar"+(uid++); out+="<defs>"+arrow(id)+"</defs>"; d.mol.forEach(function(m){ var a=20+w*m[0]/tot, b=20+w*m[1]/tot, yy=m[3]==="dn"?y+100:y-8; out+=arrowR(a,yy,b,col(m[2]),id)+text((a+b)/2,yy-6,m[4]||"",{size:11.5,fill:col(m[2]),w:600,max:40}); }); }
    return svg(W,y+(d.mol&&d.mol.some(function(m){return m[3]==="dn";})?116:100),out); };

  /* Nucleosome và cắt cfDNA: {t:"nucleo", n:5, cut:true} */
  R.nucleo = function(d){ var W=760, n=d.n||5, y=64, gap=(W-80)/n, out="", r0=24, id="ar"+(uid++);
    out+="<defs>"+arrow(id)+"</defs>";
    out+="<line x1='20' x2='"+(W-20)+"' y1='"+y+"' y2='"+y+"' stroke='"+C.b488+"' stroke-width='3'/>";
    for(var i=0;i<n;i++){ var cx=40+gap*i+gap/2;
      out+="<circle cx='"+cx+"' cy='"+y+"' r='"+(r0+8)+"' fill='none' stroke='"+C.b488+"' stroke-width='3'/><circle cx='"+cx+"' cy='"+y+"' r='"+(r0+3)+"' fill='none' stroke='"+C.b488+"' stroke-width='3' stroke-opacity='.55'/>";
      out+="<circle cx='"+cx+"' cy='"+y+"' r='"+r0+"' fill='#f6e7d0' stroke='"+C.warn+"'/>"+text(cx,y+4,"histone",{size:10.5,fill:INK2}); }
    if(d.cut!==false){ for(i=0;i<n-1;i++){ var xc=40+gap*(i+1); out+="<path d='M"+(xc-7)+" "+(y-7)+"l14 14M"+(xc+7)+" "+(y-7)+"l-14 14' stroke='"+C.bad+"' stroke-width='2.4'/>"+(i===0?text(xc,y-42,"enzyme cắt ở linker",{size:11.5,fill:C.bad,w:600,max:30,halo:true}):""); } }
    var y2=y+86; out+="<line x1='"+(W/2)+"' y1='"+(y+40)+"' x2='"+(W/2)+"' y2='"+(y2-8)+"' stroke='#8a949c' stroke-width='1.4' marker-end='url(#"+id+")'/>";
    for(i=0;i<n;i++){ var fx=40+gap*i+gap*0.12, fw=gap*0.76; out+="<rect x='"+fx+"' y='"+y2+"' width='"+fw+"' height='10' rx='5' fill='"+C.b488+"'/>"; }
    out+=text(W/2,y2+30,d.cap2||"mảnh cfDNA khoảng 166 bp = 147 bp quấn nucleosome + đoạn linker",{size:12.5,fill:INK2,max:90});
    return svg(W,y2+42,out); };

  /* Hỗn hợp mảnh hai nguồn: {t:"mix", groups:[["Mẹ",n,"b488",fracAlt],["Thai",n,"r638",fracAlt]], seed, note} */
  R.mix = function(d){ var W=760, r=rng(d.seed||11), all=[], out="", per=Math.floor((W-40)/44);
    d.groups.forEach(function(g,gi){ for(var i=0;i<g[1];i++) all.push({g:gi,alt:r()<g[3]}); });
    for(var i=all.length-1;i>0;i--){ var j=Math.floor(r()*(i+1)), t=all[i]; all[i]=all[j]; all[j]=t; }
    all.forEach(function(f,i){ var x=20+(i%per)*44, y=14+Math.floor(i/per)*22, g=d.groups[f.g];
      out+="<rect x='"+x+"' y='"+y+"' width='38' height='9' rx='4.5' fill='"+col(g[2])+"' fill-opacity='.75'/><circle cx='"+(x+19)+"' cy='"+(y+4.5)+"' r='3.6' fill='"+(f.alt?BASE[d.alt||"T"]:"#fff")+"' stroke='"+INK+"' stroke-width='.6'/>"; });
    var rowsN=Math.ceil(all.length/per), y0=20+rowsN*22, x=20;
    d.groups.forEach(function(g){ out+="<rect x='"+x+"' y='"+y0+"' width='28' height='9' rx='4.5' fill='"+col(g[2])+"' fill-opacity='.75'/>"+text(x+34,y0+9,g[0]+" ("+g[1]+" mảnh)",{anchor:"start",size:12,max:30}); x+=200; });
    out+="<circle cx='"+(x+6)+"' cy='"+(y0+4.5)+"' r='4' fill='"+BASE[d.alt||"T"]+"' stroke='"+INK+"' stroke-width='.6'/>"+text(x+16,y0+9,"mang allele "+(d.alt||"T"),{anchor:"start",size:12,max:20});
    var na=all.filter(function(f){return f.alt;}).length; out+=text(W-20,y0+9,"PMAR/VAF quan sát: "+na+"/"+all.length+" = "+(na/all.length).toFixed(3).replace(".",","),{anchor:"end",size:12.5,w:600,max:50});
    return svg(W,y0+22,out); };

  /* Nhiễm sắc thể và haplotype: {t:"chrom", rows:[["Mẹ",[[[0,1,"b488"]],[[0,1,"r638"]]]],…], snps:[x…], marks:[[x,"nhãn"]]} */
  R.chrom = function(d){ var W=760, lw=110, x0=lw, x1=W-20, sc=function(p){return x0+p*(x1-x0);}, out="", y=14;
    d.rows.forEach(function(row){ out+=text(10,y+22,row[0],{anchor:"start",size:12.5,w:600,max:14});
      row[1].forEach(function(ch,ci){ var yy=y+ci*18; out+="<rect x='"+x0+"' y='"+yy+"' width='"+(x1-x0)+"' height='12' rx='6' fill='#e9ecef'/>";
        ch.forEach(function(s){ out+="<rect x='"+sc(s[0])+"' y='"+yy+"' width='"+(sc(s[1])-sc(s[0]))+"' height='12' rx='"+(s[0]===0||s[1]===1?6:0)+"' fill='"+col(s[2])+"' fill-opacity='.8'/>"; });
        (d.snps||[]).forEach(function(p){ out+="<line x1='"+sc(p)+"' x2='"+sc(p)+"' y1='"+yy+"' y2='"+(yy+12)+"' stroke='#fff' stroke-width='1.2'/>"; }); });
      y+=row[1].length*18+16; });
    (d.marks||[]).forEach(function(m){ out+="<line x1='"+sc(m[0])+"' x2='"+sc(m[0])+"' y1='8' y2='"+(y-8)+"' stroke='"+C.bad+"' stroke-dasharray='4 3'/>"+text(sc(m[0]),y+6,m[1],{size:12,w:600,fill:C.bad,max:40}); });
    return svg(W,y+(d.marks?16:0),out); };

  /* Track độ phủ / log2: {t:"track", segs:[[từ,đến,mức,"màu"]], n:300, sd:.12, seed, ymin, ymax, yl, xl, ticks:[[x,"nhãn"]]} */
  R.track = function(d){ var W=760,H=d.H||230,m={l:56,r:20,t:14,b:40}, r=rng(d.seed||5), n=d.n||300, tot=d.segs[d.segs.length-1][1], out="";
    var xs=function(v){return m.l+v/tot*(W-m.l-m.r);}, ys=function(v){return H-m.b-(v-d.ymin)/(d.ymax-d.ymin)*(H-m.t-m.b);};
    (d.yt||[]).forEach(function(t){ out+="<line x1='"+m.l+"' x2='"+(W-m.r)+"' y1='"+ys(t[0])+"' y2='"+ys(t[0])+"' stroke='#eceff1'/>"+text(m.l-8,ys(t[0])+4,t[1],{anchor:"end",size:11.5,fill:INK2}); });
    (d.bands||[]).forEach(function(b,i){ if(i%2) out+="<rect x='"+xs(b[0])+"' y='"+m.t+"' width='"+(xs(b[1])-xs(b[0]))+"' height='"+(H-m.t-m.b)+"' fill='#f4f6f7'/>"; out+=text((xs(b[0])+xs(b[1]))/2,H-m.b+16,b[2],{size:11,fill:INK2,max:8}); });
    for(var i=0;i<n;i++){ var p=(i+.5)/n*tot, lv=0, sg=null; d.segs.forEach(function(s){ if(p>=s[0]&&p<s[1]){ lv=s[2]; sg=s; } });
      var u=r(), v=r(), z=Math.sqrt(-2*Math.log(u+1e-9))*Math.cos(2*Math.PI*v), y=lv+z*(d.sd||.1); y=Math.max(d.ymin,Math.min(d.ymax,y));
      out+="<circle cx='"+xs(p)+"' cy='"+ys(y)+"' r='2' fill='"+col(sg&&sg[3]||"muted")+"' fill-opacity='.55'/>"; }
    d.segs.forEach(function(s){ out+="<line x1='"+xs(s[0])+"' x2='"+xs(s[1])+"' y1='"+ys(s[2])+"' y2='"+ys(s[2])+"' stroke='"+col(s[3]||"muted")+"' stroke-width='3'/>"; if(s[4]) out+=text((xs(s[0])+xs(s[1]))/2,ys(s[2])-10,s[4],{size:11.5,w:600,fill:col(s[3]),max:26,halo:true}); });
    if(d.yl) out+="<text transform='translate(14 "+((m.t+H-m.b)/2)+") rotate(-90)' text-anchor='middle' font-size='12' fill='"+INK2+"' font-family='IBM Plex Sans,sans-serif'>"+esc(d.yl)+"</text>";
    if(d.xl) out+=text((m.l+W-m.r)/2,H-4,d.xl,{size:12,fill:INK2,max:90});
    return svg(W,H,out); };

  /* Mạng tương tác gen: {t:"net", nodes:[[id,"nhãn",x,y,"màu","ghi chú"]], edges:[[a,b,"+"|"-"|"=","nhãn"]], H} — x,y theo 0–100 */
  R.net = function(d){ var W=760,H=d.H||320, out="", id="ar"+(uid++), idb="bl"+(uid++), P={}, rw=136, rh=42, has={};
    out+="<defs>"+arrow(id,"#5b6670")+"<marker id='"+idb+"' viewBox='0 0 10 10' refX='5' refY='5' markerWidth='8' markerHeight='8' orient='auto'><path d='M5 0L5 10' stroke='"+C.bad+"' stroke-width='3'/></marker></defs>";
    d.nodes.forEach(function(nd){ P[nd[0]]={x:30+nd[2]/100*(W-60), y:24+nd[3]/100*(H-48)}; });
    d.edges.forEach(function(e){ has[e[0]+">"+e[1]]=1; });
    d.edges.forEach(function(e){ var a=P[e[0]], b=P[e[1]], dx=b.x-a.x, dy=b.y-a.y, L=Math.sqrt(dx*dx+dy*dy)||1, off=has[e[1]+">"+e[0]]?7:0, ox=-dy/L*off, oy=dx/L*off;
      var tx=Math.min(Math.abs((rw/2+4)/(dx/L||1e-9)),Math.abs((rh/2+4)/(dy/L||1e-9))), sx=a.x+dx/L*tx+ox, sy=a.y+dy/L*tx+oy, ex=b.x-dx/L*tx+ox, ey=b.y-dy/L*tx+oy;
      var c=e[2]==="-"?C.bad:(e[2]==="="?"#9aa5ae":"#5b6670");
      out+="<line x1='"+sx+"' y1='"+sy+"' x2='"+ex+"' y2='"+ey+"' stroke='"+c+"' stroke-width='1.6' "+(e[2]==="="?"stroke-dasharray='4 3'":"marker-end='url(#"+(e[2]==="-"?idb:id)+")'")+"/>";
      if(e[3]) out+=text((sx+ex)/2,(sy+ey)/2-6,e[3],{size:11,fill:INK2,max:22,halo:true}); });
    d.nodes.forEach(function(nd){ var p=P[nd[0]]; out+="<rect x='"+(p.x-rw/2)+"' y='"+(p.y-rh/2)+"' width='"+rw+"' height='"+rh+"' rx='10' fill='"+col(nd[4])+"' fill-opacity='.14' stroke='"+col(nd[4])+"' stroke-width='1.6'/>"+text(p.x,p.y+(nd[5]?-3:4),nd[1],{size:12.5,w:600,max:16})+(nd[5]?text(p.x,p.y+12,nd[5],{size:10.5,fill:INK2,max:24}):""); });
    return svg(W,H,out); };

  /* Cây dòng khối u: {t:"clone", nodes:[[id,parent,"nhãn",tỉ lệ,"màu"]]} */
  R.clone = function(d){ var W=760, out="", kids={}, root=null, depth={}, order=[], id="ar"+(uid++);
    out+="<defs>"+arrow(id)+"</defs>";
    d.nodes.forEach(function(n){ if(!n[1]) root=n[0]; else (kids[n[1]]=kids[n[1]]||[]).push(n[0]); });
    var N={}; d.nodes.forEach(function(n){N[n[0]]=n;});
    var leaves=0, pos={}; (function walk(k,dep){ depth[k]=dep; var ch=kids[k]||[]; if(!ch.length){ pos[k]=leaves++; } else { ch.forEach(function(c){walk(c,dep+1);}); pos[k]=ch.reduce(function(s,c){return s+pos[c];},0)/ch.length; } })(root,0);
    var maxd=Math.max.apply(null,Object.keys(depth).map(function(k){return depth[k];})), H=Math.max(160,leaves*70+20);
    var X=function(k){return 60+depth[k]*((W-160)/(maxd||1));}, Y=function(k){return 40+pos[k]*((H-80)/Math.max(1,leaves-1));};
    d.nodes.forEach(function(n){ var rp=n[1]?10+N[n[1]][3]*26:0; if(n[1]) out+="<path d='M"+(X(n[1])+rp)+" "+Y(n[1])+" C"+(X(n[1])+60)+" "+Y(n[1])+" "+(X(n[0])-60)+" "+Y(n[0])+" "+(X(n[0])-26)+" "+Y(n[0])+"' fill='none' stroke='#8a949c' stroke-width='1.6' marker-end='url(#"+id+")'/>"; });
    d.nodes.forEach(function(n){ var rr=10+n[3]*26; out+="<circle cx='"+X(n[0])+"' cy='"+Y(n[0])+"' r='"+rr+"' fill='"+col(n[4])+"' fill-opacity='.25' stroke='"+col(n[4])+"' stroke-width='1.8'/>"+text(X(n[0]),Y(n[0])+rr+15,n[2],{size:11.5,w:600,max:26}); });
    return svg(W,H+20,out); };

  /* Giải trình tự theo chu kỳ (SBS): {t:"sbs", seq:"ACGTTG", clusters:6} */
  R.sbs = function(d){ var W=760, s=d.seq||"GATC", n=s.length, cw=(W-40)/n, out="", r=rng(d.seed||3);
    for(var i=0;i<n;i++){ var x=20+i*cw; out+="<rect x='"+(x+6)+"' y='10' width='"+(cw-12)+"' height='"+(cw-12>110?110:cw-12)+"' rx='8' fill='#14181b'/>";
      for(var k=0;k<(d.clusters||9);k++){ var cx=x+18+(k%3)*((cw-36)/2), cy=26+Math.floor(k/3)*28, b=k===4?s[i]:"ACGT"[Math.floor(r()*4)]; out+="<circle cx='"+cx+"' cy='"+cy+"' r='"+(k===4?9:7)+"' fill='"+BASE[b]+"' fill-opacity='"+(k===4?1:.55)+"'"+(k===4?" stroke='#fff' stroke-width='2'":"")+"/>"; }
      out+=text(x+cw/2,140,"chu kỳ "+(i+1),{size:12,fill:INK2})+mono(x+cw/2,162,s[i],{size:16,w:600,fill:BASE[s[i]]}); }
    out+=text(W/2,186,"Cụm khoanh trắng: màu ở mỗi chu kỳ ghép lại thành read "+s,{size:12.5,fill:INK2,max:90});
    return svg(W,194,out); };

  /* Gia đình UMI và đồng thuận: {t:"umi"} */
  R.umi = function(d){ var W=760, out="", fam=d.fam||[["ACT","b488",[0,0,1,0],"ok"],["GGA","v405",[0,0,0],"ok"],["TTC","r638",[2,2,2,2],"bad"]], y=16, id="ar"+(uid++), ref="CAGTCAGGTC", pos=5;
    out+="<defs>"+arrow(id)+"</defs>";
    fam.forEach(function(f,fi){ var y0=y; f[2].forEach(function(e,ri){ var x=150; out+="<rect x='"+(x-74)+"' y='"+y+"' width='60' height='14' rx='3' fill='"+col(f[1])+"'/>"+mono(x-44,y+11,f[0],{size:11,fill:"#fff",w:600});
        for(var j=0;j<ref.length;j++){ var b=ref[j]; if(j===pos&&e===2) b="T"; if(j===pos-2&&e===1) b="A"; out+="<rect x='"+(x+j*22)+"' y='"+y+"' width='20' height='14' rx='2' fill='"+(b!==ref[j]?BASE[b]:"#e9ecef")+"'/>"+mono(x+j*22+10,y+11,b,{size:10.5,fill:b!==ref[j]?"#fff":INK2}); }
        y+=18; });
      var ym=(y0+y-18)/2+7; out+=arrowR(380,ym,470,"#8a949c",id);
      var cons=ref.split(""); if(f[3]==="bad") cons[pos]="T";
      for(var j=0;j<ref.length;j++){ var b=cons[j]; out+="<rect x='"+(480+j*22)+"' y='"+(ym-8)+"' width='20' height='16' rx='2' fill='"+(b!==ref[j]?BASE[b]:"#dfe3e7")+"' stroke='"+col(f[1])+"'/>"+mono(480+j*22+10,ym+4,b,{size:11,fill:b!==ref[j]?"#fff":INK}); }
      y+=14; });
    out+=text(150+110,y+8,"read thô, nhóm theo UMI",{size:12,fill:INK2,max:40})+text(480+110,y+8,"một read đồng thuận cho mỗi phân tử",{size:12,fill:INK2,max:44});
    return svg(W,y+18,out); };

  /* Bắt giữ vùng đích: {t:"capture"} */
  R.capture = function(d){ var W=760, out="", r=rng(4);
    out+="<rect x='20' y='20' width='"+(W-40)+"' height='10' rx='5' fill='#e9ecef'/>"+text(26,16,"hệ gen",{anchor:"start",size:11.5,fill:INK2});
    [[0.18,0.27,"exon 1"],[0.46,0.55,"exon 2"],[0.74,0.80,"exon 3"]].forEach(function(e){ out+="<rect x='"+(20+e[0]*(W-40))+"' y='20' width='"+((e[1]-e[0])*(W-40))+"' height='10' fill='"+C.b488+"'/>"+text(20+(e[0]+e[1])/2*(W-40),46,e[2],{size:11.5,fill:C.b488,w:600}); });
    for(var i=0;i<18;i++){ var x=30+r()*(W-120), on=(x>0.16*(W-40)&&x<0.27*(W-40))||(x>0.45*(W-40)&&x<0.55*(W-40))||(x>0.72*(W-40)&&x<0.80*(W-40)), y=70+(i%3)*16;
      out+="<rect x='"+x+"' y='"+y+"' width='56' height='8' rx='4' fill='"+(on?C.b488:"#b9c2c9")+"'/>"; if(on){ out+="<rect x='"+(x+4)+"' y='"+(y-6)+"' width='48' height='4' rx='2' fill='"+C.warn+"'/><circle cx='"+(x+28)+"' cy='"+(y-11)+"' r='4' fill='"+C.v405+"'/>"; } }
    out+="<rect x='"+(W-230)+"' y='130' width='14' height='4' fill='"+C.warn+"'/>"+text(W-210,135,"mẫu dò RNA/DNA lai với vùng đích",{anchor:"start",size:11.5,fill:INK2,max:40})+"<circle cx='"+(W-223)+"' cy='150' r='4' fill='"+C.v405+"'/>"+text(W-210,154,"biotin → hạt từ streptavidin giữ lại",{anchor:"start",size:11.5,fill:INK2,max:40})+"<rect x='"+(W-230)+"' y='166' width='14' height='6' rx='3' fill='#b9c2c9'/>"+text(W-210,172,"mảnh ngoài đích bị rửa trôi",{anchor:"start",size:11.5,fill:INK2,max:40});
    return svg(W,184,out); };

  /* Nhiễm sắc thể đồ đơn giản: {t:"karyo", copies:{"21":3}, hl:["21"]} */
  R.karyo = function(d){ var W=760, out="", names=[], lens=[248,242,198,190,181,171,159,145,138,134,135,133,114,107,102,90,83,80,59,64,47,51,156,57]; for(var i=1;i<=22;i++) names.push(String(i)); names.push("X"); names.push("Y");
    var cw=(W-20)/24, sc=110/248, cp=d.copies||{};
    names.forEach(function(nm,i){ if(nm==="Y"&&!d.male) return; var k=cp[nm]!=null?cp[nm]:(nm==="X"&&d.male?1:2), x=10+i*cw, hl=(d.hl||[]).indexOf(nm)>=0;
      for(var j=0;j<k;j++){ var h=lens[i]*sc; out+="<rect x='"+(x+4+j*7)+"' y='"+(130-h)+"' width='5' height='"+h+"' rx='2.5' fill='"+(hl?C.r638:C.b488)+"' fill-opacity='"+(hl?.9:.55)+"'/>"; }
      out+=text(x+cw/2,148,nm,{size:11,fill:hl?C.r638:INK2,w:hl?600:400}); });
    return svg(W,156,out); };

  /* Phân phối rời rạc dạng cột: {t:"pmf", dist:"binom"|"pois", n, ps:[[p hoặc λ,"nhãn","màu"]], kmin, kmax, mark:[k,"nhãn"], xl} */
  function lgam(x){ var c=[76.18009172947146,-86.50532032941677,24.01409824083091,-1.231739572450155,0.1208650973866179e-2,-0.5395239384953e-5], y=x, t=x+5.5; t-=(x+.5)*Math.log(t); var s=1.000000000190015; for(var j=0;j<6;j++){ y++; s+=c[j]/y; } return -t+Math.log(2.5066282746310005*s/x); }
  function pbin(k,n,p){ if(p<=0) return k===0?1:0; if(p>=1) return k===n?1:0; return Math.exp(lgam(n+1)-lgam(k+1)-lgam(n-k+1)+k*Math.log(p)+(n-k)*Math.log(1-p)); }
  function ppois(k,l){ return Math.exp(k*Math.log(l)-l-lgam(k+1)); }
  R.pmf = function(d){ var W=760,H=d.H||260,m={l:50,r:20,t:30,b:44}, k0=d.kmin||0, k1=d.kmax!=null?d.kmax:d.n, K=k1-k0+1, ns=d.ps.length, bw=(W-m.l-m.r)/K, out="", mx=0, vals=[];
    d.ps.forEach(function(p,si){ var v=[]; for(var k=k0;k<=k1;k++){ var y=d.dist==="pois"?ppois(k,p[0]):pbin(k,d.n,p[0]); v.push(y); mx=Math.max(mx,y); } vals.push(v); });
    var ys=function(v){ return H-m.b-v/mx*(H-m.t-m.b)*0.92; };
    for(var i=0;i<K;i++){ var k=k0+i; vals.forEach(function(v,si){ var x=m.l+i*bw+si*(bw/ns)+0.5, w=Math.max(1,bw/ns-1); out+="<rect x='"+x+"' y='"+ys(v[i])+"' width='"+w+"' height='"+(H-m.b-ys(v[i]))+"' fill='"+col(d.ps[si][2])+"' fill-opacity='.75'/>"; });
      var step=Math.max(1,Math.ceil(K/15)); if((k-k0)%step===0) out+=text(m.l+i*bw+bw/2,H-m.b+16,String(k),{size:11,fill:INK2}); }
    out+="<line x1='"+m.l+"' x2='"+(W-m.r)+"' y1='"+(H-m.b)+"' y2='"+(H-m.b)+"' stroke='#8a949c'/>";
    if(d.mark){ var xm=m.l+(d.mark[0]-k0)*bw+bw/2; out+="<line x1='"+xm+"' x2='"+xm+"' y1='"+(m.t-6)+"' y2='"+(H-m.b)+"' stroke='"+C.bad+"' stroke-dasharray='4 3' stroke-width='1.5'/>"+text(xm,m.t-12,d.mark[1],{size:12,w:600,fill:C.bad,max:40,halo:true}); }
    d.ps.forEach(function(p,si){ var lx=W-m.r-170, ly=m.t+4+si*18; out+="<rect x='"+lx+"' y='"+(ly-9)+"' width='14' height='10' fill='"+col(p[2])+"' fill-opacity='.75'/>"+text(lx+20,ly,p[1],{anchor:"start",size:12,max:30}); });
    if(d.xl) out+=text((m.l+W-m.r)/2,H-6,d.xl,{size:12,fill:INK2,max:90});
    return svg(W,H,out); };

  /* Histogram từ dữ liệu thật: {t:"hist", x0, x1, series:[["nhãn",[đếm…],"màu"]], norm:true, xl, yl, xt:[[v,"nhãn"]], marks:[[x,"nhãn","màu"]], H} */
  R.hist = function(d){ var W=760,H=d.H||300,m={l:58,r:d.series.length>1?180:20,t:30,b:46}, out="", mx=0;
    var S=d.series.map(function(s){ var tot=s[1].reduce(function(a,b){return a+b;},0)||1; var v=s[1].map(function(c){ return d.norm?100*c/tot:c; }); v.forEach(function(x){ mx=Math.max(mx,x); }); return v; });
    if(d.ymax) mx=d.ymax; var nb=S[0].length, bw=(W-m.l-m.r)/nb, xs=function(v){ return m.l+(v-d.x0)/(d.x1-d.x0)*(W-m.l-m.r); }, ys=function(v){ return H-m.b-Math.min(v,mx)/mx*(H-m.t-m.b); };
    var nt=4, stp=mx/nt, mag=Math.pow(10,Math.floor(Math.log10(stp))), nice=[1,2,2.5,5,10].map(function(f){return f*mag;}).filter(function(f){return f>=stp;})[0]||stp;
    for(var t=0;t<=mx+1e-9;t+=nice){ out+="<line x1='"+m.l+"' x2='"+(W-m.r)+"' y1='"+ys(t)+"' y2='"+ys(t)+"' stroke='#eceff1'/>"+text(m.l-8,ys(t)+4,(Math.round(t*100)/100).toLocaleString("vi-VN"),{anchor:"end",size:11.5,fill:INK2}); }
    S.forEach(function(v,si){ v.forEach(function(y,i){ if(y<=0) return; out+="<rect x='"+(m.l+i*bw+0.4)+"' y='"+ys(y)+"' width='"+Math.max(1,bw-0.8)+"' height='"+(H-m.b-ys(y))+"' fill='"+col(d.series[si][2])+"' fill-opacity='"+(S.length>1?0.5:0.8)+"'/>"; }); });
    out+="<line x1='"+m.l+"' x2='"+(W-m.r)+"' y1='"+(H-m.b)+"' y2='"+(H-m.b)+"' stroke='#8a949c'/>";
    (d.xt||[]).forEach(function(t){ out+="<line x1='"+xs(t[0])+"' x2='"+xs(t[0])+"' y1='"+(H-m.b)+"' y2='"+(H-m.b+4)+"' stroke='#8a949c'/>"+text(xs(t[0]),H-m.b+17,t[1],{size:11.5,fill:INK2}); });
    (d.marks||[]).forEach(function(k,i){ var x=xs(k[0]); out+="<line x1='"+x+"' x2='"+x+"' y1='"+(m.t-4+ (i%2)*14)+"' y2='"+(H-m.b)+"' stroke='"+col(k[2]||"bad")+"' stroke-dasharray='4 3' stroke-width='1.4'/>"+text(x,m.t-10+(i%2)*14,k[1],{size:11.5,w:600,fill:col(k[2]||"bad"),max:30,halo:true}); });
    if(S.length>1) d.series.forEach(function(s,i){ var ly=m.t+8+i*30; out+="<rect x='"+(W-m.r+14)+"' y='"+(ly-8)+"' width='16' height='11' fill='"+col(s[2])+"' fill-opacity='.6'/>"+text(W-m.r+36,ly+2,s[0],{anchor:"start",size:12,w:600,fill:col(s[2]),max:20,lh:14}); });
    if(d.xl) out+=text((m.l+W-m.r)/2,H-6,d.xl,{size:12.5,fill:INK2,max:90});
    if(d.yl) out+="<text transform='translate(14 "+((m.t+H-m.b)/2)+") rotate(-90)' text-anchor='middle' font-size='12.5' fill='"+INK2+"' font-family='IBM Plex Sans,sans-serif'>"+esc(d.yl)+"</text>";
    return svg(W,H,out); };

  /* Hai tập giao nhau: {t:"venn", a:["Bộ chuẩn","b488"], b:["Pipeline","r638"], oa:[số,"FN"], ab:[số,"TP"], ob:[số,"FP"], note} */
  R.venn = function(d){ var W=760,H=282,cx1=305,cx2=455,cy=136,r=108,out="";
    out+="<circle cx='"+cx1+"' cy='"+cy+"' r='"+r+"' fill='"+col(d.a[1])+"' fill-opacity='.13' stroke='"+col(d.a[1])+"' stroke-width='2'/>";
    out+="<circle cx='"+cx2+"' cy='"+cy+"' r='"+r+"' fill='"+col(d.b[1])+"' fill-opacity='.13' stroke='"+col(d.b[1])+"' stroke-width='2'/>";
    out+=text(cx1-150,20,d.a[0],{size:13.5,w:600,fill:col(d.a[1]),max:30})+text(cx2+150,20,d.b[0],{size:13.5,w:600,fill:col(d.b[1]),max:30});
    [[cx1-58,d.oa],[ (cx1+cx2)/2,d.ab],[cx2+58,d.ob]].forEach(function(z){ out+=text(z[0],cy-6,z[1][0],{size:19,w:700,max:12})+text(z[0],cy+18,z[1][1],{size:12.5,fill:INK2,max:14}); });
    if(d.note) out+=text(W/2,H-6,d.note,{size:12,fill:INK2,max:110});
    return svg(W,H,out); };

  /* Cửa sổ dòng lệnh: {t:"term", title, lines:["$ lệnh","kết quả",…]} */
  R.term = function(d){ var W=760, lh=19, L=[]; d.lines.forEach(function(l){ while(l.length>94){ var k=l.lastIndexOf(" ",92); if(k<20) k=92; L.push(l.slice(0,k)+" \\"); l="    "+l.slice(k+1); } L.push(l); }); d.lines=L; var n=d.lines.length, H=46+n*lh, out="";
    out+="<rect x='0' y='0' width='"+W+"' height='"+H+"' rx='10' fill='#1f2933'/><rect x='0' y='0' width='"+W+"' height='26' rx='10' fill='#323f4b'/><rect x='0' y='16' width='"+W+"' height='10' fill='#323f4b'/>";
    ["#e0605e","#e8b84a","#5cbf6b"].forEach(function(c,i){ out+="<circle cx='"+(16+i*18)+"' cy='13' r='5.5' fill='"+c+"'/>"; });
    out+=text(W/2,17,d.title||"Ubuntu (WSL2)",{size:12,fill:"#cbd2d9",max:80});
    d.lines.forEach(function(l,i){ var y=46+i*lh, cmd=l.charAt(0)==="$", cm=l.charAt(0)==="#";
      out+="<text x='16' y='"+y+"' font-size='12.5' font-family='IBM Plex Mono,Consolas,monospace' fill='"+(cmd?"#9ae6b4":cm?"#f6c96a":"#e4e7eb")+"' xml:space='preserve'>"+esc(l)+"</text>"; });
    return svg(W,H,out); };

  /* Các trường của một bản ghi: {t:"fields", rows:[[ [giá trị,"tên trường","màu",độ rộng tương đối], …], …], cap} */
  R.fields = function(d){ var W=760, out="", y=8, rh=36;
    d.rows.forEach(function(row){ var tot=row.reduce(function(a,f){return a+(f[3]||1);},0), x=8, avail=W-16-(row.length-1)*4;
      row.forEach(function(f){ var w=avail*(f[3]||1)/tot; out+="<rect x='"+x+"' y='"+y+"' width='"+w+"' height='"+rh+"' rx='5' fill='"+col(f[2])+"' fill-opacity='.12' stroke='"+col(f[2])+"' stroke-width='1.3'/>";
        var v=String(f[0]); var mx=Math.max(3,Math.floor(w/7.3)); if(v.length>mx) v=v.slice(0,mx-1)+"…";
        out+=mono(x+w/2,y+23,v,{size:12.5,w:600,fill:col(f[2])})+(function(){ var mxl=Math.max(8,Math.floor(w/6.4)), nl=wrap(f[1],mxl).length; return text(x+w/2,y+rh+15+(nl-1)*6.5,f[1],{size:11.5,fill:INK2,max:mxl,lh:13}); })(); x+=w+4; });
      y+=rh+56; });
    return svg(W,y-6,out); };

  /* Các bit của FLAG: {t:"bits", flag:99} */
  R.bits = function(d){ var B=[[1,"read có cặp"],[2,"cặp đúng hướng, đúng khoảng"],[4,"read không căn được"],[8,"read bạn không căn được"],[16,"read nằm mạch ngược"],[32,"read bạn nằm mạch ngược"],[64,"read thứ nhất (R1)"],[128,"read thứ hai (R2)"],[256,"căn chỉnh phụ"],[512,"không đạt QC"],[1024,"duplicate"],[2048,"căn chỉnh bổ sung (chimeric)"]];
    var W=760, cw=W/6, ch=62, out="", f=d.flag;
    B.forEach(function(b,i){ var on=(f&b[0])!==0, x=(i%6)*cw, y=Math.floor(i/6)*(ch+8);
      out+="<rect x='"+(x+3)+"' y='"+y+"' width='"+(cw-6)+"' height='"+ch+"' rx='8' fill='"+(on?C.accent:"#fff")+"' fill-opacity='"+(on?.15:1)+"' stroke='"+(on?C.accent:LINE)+"' stroke-width='"+(on?2:1)+"'/>";
      out+=mono(x+cw/2,y+19,String(b[0]),{size:14,w:700,fill:on?C.accent:"#9aa5ae"})+text(x+cw/2,y+43,b[1],{size:11,fill:on?INK:"#9aa5ae",max:18,lh:13}); });
    var on=B.filter(function(b){return f&b[0];}).map(function(b){return b[0];});
    out+=text(W/2,2*(ch+8)+18,"FLAG "+f+" = "+on.join(" + "),{size:14,w:600,fill:C.accent,max:90});
    return svg(W,2*(ch+8)+28,out); };

  /* Read căn vào tham chiếu theo CIGAR: {t:"align", ref:"…", start:1, reads:[[vị trí bắt đầu (0-based trên ref), "CIGAR", "trình tự read", "nhãn"]], hl:[[a,b,"nhãn"]]} */
  R.align = function(d){ var ref=d.ref, n=ref.length, lw=150, W=760, cw=Math.min(18,(W-lw-20)/n), x0=lw, y0=34, rh=24, out="", id="ar"+(uid++);
    (d.hl||[]).forEach(function(h){ out+="<rect x='"+(x0+h[0]*cw)+"' y='8' width='"+((h[1]-h[0])*cw)+"' height='"+(y0+10+d.reads.length*rh)+"' fill='"+C.warn+"' fill-opacity='.10'/>"+text(x0+(h[0]+h[1])/2*cw,16,h[2]||"",{size:11,fill:C.warn,w:600,max:44}); });
    out+=text(lw-10,y0+4,"Tham chiếu",{anchor:"end",size:12,w:600});
    for(var i=0;i<n;i++) out+=mono(x0+i*cw+cw/2,y0+5,ref[i],{size:12.5,w:700,fill:BASE[ref[i]]||INK});
    d.reads.forEach(function(r,ri){ var y=y0+(ri+1)*rh+6, rp=r[0], qp=0, seq=r[2], ops=r[1].match(/\d+[MIDS=X]/g)||[];
      out+=text(lw-10,y+4,r[3]||("read "+(ri+1)),{anchor:"end",size:11.5,fill:INK2,max:24});
      ops.forEach(function(op,oi){ var L=parseInt(op,10), c=op.slice(-1);
        if(c==="M"||c==="="||c==="X"){ for(var j=0;j<L;j++){ var b=seq[qp+j], rb=ref[rp+j], mm=b!==rb; out+="<rect x='"+(x0+(rp+j)*cw+0.5)+"' y='"+(y-9)+"' width='"+(cw-1)+"' height='16' fill='"+(mm?(BASE[b]||C.bad):"#cfd5da")+"' fill-opacity='"+(mm?.9:.55)+"'/>"; if(mm) out+=mono(x0+(rp+j)*cw+cw/2,y+4,b,{size:11,w:700,fill:"#fff"}); } rp+=L; qp+=L; }
        else if(c==="D"){ out+="<line x1='"+(x0+rp*cw)+"' x2='"+(x0+(rp+L)*cw)+"' y1='"+(y-1)+"' y2='"+(y-1)+"' stroke='"+INK+"' stroke-width='2'/>"+text(x0+(rp+L/2)*cw,y-12,L+"D",{size:10.5,w:600,fill:INK}); rp+=L; }
        else if(c==="I"){ out+="<rect x='"+(x0+rp*cw-2)+"' y='"+(y-12)+"' width='4' height='22' fill='"+C.v405+"'/>"+text(x0+rp*cw,y-15,L+"I",{size:10.5,w:600,fill:C.v405}); qp+=L; }
        else if(c==="S"){ var left=(oi===0); for(var j=0;j<L;j++){ var xx=left?x0+(rp-L+j)*cw:x0+(rp+j)*cw; out+="<rect x='"+(xx+0.5)+"' y='"+(y-9)+"' width='"+(cw-1)+"' height='16' fill='none' stroke='#b0b8bf' stroke-dasharray='2 2'/>"+mono(xx+cw/2,y+4,seq[qp+j].toLowerCase(),{size:10.5,fill:"#9aa5ae"}); } qp+=L; }
      });
      out+=mono(W-4,y+4,r[1],{size:11.5,w:600,anchor:"end",fill:C.accent}); });
    return svg(W,y0+(d.reads.length+1)*rh+14,out); };

  /* Mảnh DNA và duplicate: {t:"frags", n, dup:[[chỉ số mảnh gốc, số bản sao]], seed} */
  R.frags = function(d){ var W=760, H=d.H||230, r=rng(d.seed||3), out="", fr=[], L=W-40, pal=[C.r638,C.v405,C.warn,C.ok,"#0e7490","#9d174d"];
    for(var i=0;i<d.n;i++){ var s=20+r()*(L-110), len=55+r()*50; fr.push([s,len,-1]); }
    (d.dup||[]).forEach(function(dp,k){ for(var j=0;j<dp[1];j++) fr.push([fr[dp[0]][0],fr[dp[0]][1],k]); fr[dp[0]][2]=k; });
    fr.sort(function(a,b){return a[0]-b[0];}); var rows=[];
    fr.forEach(function(f){ var placed=false; for(var k=0;k<rows.length;k++){ if(rows[k]<f[0]-4){ rows[k]=f[0]+f[1]; f.push(k); placed=true; break; } } if(!placed){ rows.push(f[0]+f[1]); f.push(rows.length-1); } });
    var rh=Math.min(14,(H-40)/rows.length);
    out+="<line x1='20' x2='"+(W-20)+"' y1='"+(H-18)+"' y2='"+(H-18)+"' stroke='#9aa5ae' stroke-width='3'/>"+text(W/2,H-3,d.cap||"hệ gen tham chiếu",{size:11.5,fill:INK2,max:80});
    fr.forEach(function(f){ var y=H-28-f[3]*rh, c=f[2]>=0?pal[f[2]%pal.length]:"#9aa5ae"; out+="<rect x='"+f[0]+"' y='"+(y-rh*0.7)+"' width='"+f[1]+"' height='"+(rh*0.7)+"' rx='3' fill='"+c+"' fill-opacity='"+(f[2]>=0?.85:.5)+"'/>"; });
    return svg(W,H,out); };

  /* Cây thư mục: {t:"dirs", items:[[độ sâu,"tên","ghi chú","màu"]]} */
  R.dirs = function(d){ var W=760, lh=26, out="", n=d.items.length;
    d.items.forEach(function(it,i){ var x=16+it[0]*28, y=18+i*lh, dir=/\/$/.test(it[1]);
      if(it[0]>0) out+="<path d='M"+(x-18)+" "+(y-lh+8)+" V"+(y-4)+" H"+(x-4)+"' fill='none' stroke='"+LINE+"' stroke-width='1.4'/>";
      out+= dir? "<path d='M"+x+" "+(y-10)+" h7 l3 3 h10 v12 h-20z' fill='"+col(it[3]||"warn")+"' fill-opacity='.8'/>" : "<path d='M"+(x+2)+" "+(y-11)+" h11 l5 5 v12 h-16z' fill='#fff' stroke='"+col(it[3]||"muted")+"' stroke-width='1.3'/>";
      out+=mono(x+28,y+3,it[1],{anchor:"start",size:12.5,w:dir?700:500,fill:INK});
      if(it[2]) out+=text(W-8,y+3,it[2],{anchor:"end",size:12,fill:INK2,max:60}); });
    return svg(W,18+n*lh,out); };

  /* Thanh xếp chồng: {t:"stack", rows:[["nhãn",[["phần",giá trị,"màu"],…],"ghi chú phải"]], pct:true, lw} */
  R.stack = function(d){ var W=760, lw=d.lw||190, rw=W-lw-(d.rw||70), rh=26, g=12, out="", leg={}, y0=d.rows[0][2]!==undefined?0:0;
    d.rows.forEach(function(r,i){ var y=i*(rh+g), tot=r[1].reduce(function(a,s){return a+s[1];},0)||1, x=lw;
      out+=text(lw-10,y+rh/2+4,r[0],{anchor:"end",size:12.5,max:Math.floor(lw/7)});
      r[1].forEach(function(s){ var w=rw*s[1]/tot; leg[s[0]]=s[2]; if(w<=0) return; out+="<rect x='"+x+"' y='"+y+"' width='"+Math.max(0.5,w-1)+"' height='"+rh+"' fill='"+col(s[2])+"' fill-opacity='.85'/>"; var p=Math.round(100*s[1]/tot); if(w>34) out+=text(x+w/2,y+rh/2+4,p+"%",{size:11.5,w:600,fill:"#fff"}); x+=w; });
      if(r[2]) out+=text(W-4,y+rh/2+4,r[2],{anchor:"end",size:11.5,fill:INK2}); });
    var ly=d.rows.length*(rh+g)+6, lx=lw; Object.keys(leg).forEach(function(k){ out+="<rect x='"+lx+"' y='"+ly+"' width='12' height='12' fill='"+col(leg[k])+"' fill-opacity='.85'/>"+text(lx+17,ly+10,k,{anchor:"start",size:12,max:30}); lx+=26+k.length*7.2; });
    return svg(W,ly+20,out); };

  /* Tín hiệu dọc hệ gen: {t:"gtrack", panels:[["nhãn",[giá trị theo bin…],"màu"]], chr:[tên NST của từng bin], ymin, ymax, yl, hl:[[y,"nhãn"]], seg:[[panel, bin đầu, bin cuối, y, "màu"]] } */
  R.gtrack = function(d){ var W=760, m={l:56,r:12}, ph=d.ph||120, gap=26, n=d.chr.length, bw=(W-m.l-m.r)/n, out="", P=d.panels.length, H=P*(ph+gap)+28;
    var ys=function(v,p){ var t=p*(ph+gap)+18; return t+ph-(Math.max(d.ymin,Math.min(d.ymax,v))-d.ymin)/(d.ymax-d.ymin)*ph; };
    var bounds=[], last=null; d.chr.forEach(function(c,i){ if(c!==last){ bounds.push([i,c]); last=c; } });
    d.panels.forEach(function(p,pi){ var t=pi*(ph+gap)+18;
      bounds.forEach(function(b,k){ var e=(k+1<bounds.length?bounds[k+1][0]:n); if(k%2) out+="<rect x='"+(m.l+b[0]*bw)+"' y='"+t+"' width='"+((e-b[0])*bw)+"' height='"+ph+"' fill='#f1f3f5'/>"; });
      (d.hl||[]).forEach(function(h){ out+="<line x1='"+m.l+"' x2='"+(W-m.r)+"' y1='"+ys(h[0],pi)+"' y2='"+ys(h[0],pi)+"' stroke='#9aa5ae' stroke-dasharray='3 3'/>"+(h[1]?text(m.l-6,ys(h[0],pi)+4,h[1],{anchor:"end",size:10.5,fill:INK2}):""); });
      p[1].forEach(function(v,i){ if(v===null||isNaN(v)) return; var cc=p[3]&&p[3][i]?col(p[3][i]):col(p[2]); out+="<circle cx='"+(m.l+(i+0.5)*bw)+"' cy='"+ys(v,pi)+"' r='"+(d.r||1.9)+"' fill='"+cc+"' fill-opacity='.8'/>"; });
      (d.seg||[]).filter(function(s){return s[0]===pi;}).forEach(function(s){ out+="<line x1='"+(m.l+s[1]*bw)+"' x2='"+(m.l+(s[2]+1)*bw)+"' y1='"+ys(s[3],pi)+"' y2='"+ys(s[3],pi)+"' stroke='"+col(s[4]||"bad")+"' stroke-width='3'/>"; });
      out+=text(m.l+6,t+13,p[0],{anchor:"start",size:12.5,w:600,fill:col(p[2]),halo:true,max:80});
      out+="<rect x='"+m.l+"' y='"+t+"' width='"+(W-m.l-m.r)+"' height='"+ph+"' fill='none' stroke='"+LINE+"'/>"; });
    bounds.forEach(function(b,k){ var e=(k+1<bounds.length?bounds[k+1][0]:n), lab=b[1].replace("chr",""); if((e-b[0])*bw>9||k<12) out+=text(m.l+(b[0]+e)/2*bw,H-6,lab,{size:10.5,fill:INK2}); });
    if(d.yl) out+="<text transform='translate(13 "+(18+P*(ph+gap)/2)+") rotate(-90)' text-anchor='middle' font-size='12' fill='"+INK2+"' font-family='IBM Plex Sans,sans-serif'>"+esc(d.yl)+"</text>";
    return svg(W,H,out); };

  /* Điểm phân tán: {t:"scatter", series:[["nhãn",[[x,y],…],"màu"]], xmin,xmax,ymin,ymax, xt:[[v,"nhãn"]], yt:[[v,"nhãn"]], xl, yl, hl:[[y,"nhãn"]], H} */
  R.scatter = function(d){ var W=760,H=d.H||300,m={l:60,r:d.series.length>1?190:20,t:20,b:46},out="";
    var xs=function(v){ return m.l+(v-d.xmin)/(d.xmax-d.xmin)*(W-m.l-m.r); }, ys=function(v){ return H-m.b-(Math.max(d.ymin,Math.min(d.ymax,v))-d.ymin)/(d.ymax-d.ymin)*(H-m.t-m.b); };
    (d.yt||[]).forEach(function(t){ out+="<line x1='"+m.l+"' x2='"+(W-m.r)+"' y1='"+ys(t[0])+"' y2='"+ys(t[0])+"' stroke='#eceff1'/>"+text(m.l-8,ys(t[0])+4,t[1],{anchor:"end",size:11.5,fill:INK2}); });
    (d.xt||[]).forEach(function(t){ out+=text(xs(t[0]),H-m.b+17,t[1],{size:11.5,fill:INK2}); });
    out+="<line x1='"+m.l+"' x2='"+(W-m.r)+"' y1='"+(H-m.b)+"' y2='"+(H-m.b)+"' stroke='#8a949c'/>";
    (d.hl||[]).forEach(function(h){ out+="<line x1='"+m.l+"' x2='"+(W-m.r)+"' y1='"+ys(h[0])+"' y2='"+ys(h[0])+"' stroke='"+C.bad+"' stroke-dasharray='5 4'/>"+(h[1]?text(W-m.r-4,ys(h[0])-6,h[1],{anchor:"end",size:11.5,fill:C.bad,halo:true}):""); });
    d.series.forEach(function(s,si){ s[1].forEach(function(p){ if(p[0]<d.xmin||p[0]>d.xmax) return; out+="<circle cx='"+xs(p[0])+"' cy='"+ys(p[1])+"' r='"+(d.r||2.6)+"' fill='"+col(s[2])+"' fill-opacity='.6'/>"; });
      if(d.series.length>1){ var ly=m.t+8+si*30; out+="<circle cx='"+(W-m.r+20)+"' cy='"+(ly-3)+"' r='5' fill='"+col(s[2])+"'/>"+text(W-m.r+32,ly+1,s[0],{anchor:"start",size:12,w:600,fill:col(s[2]),max:20,lh:14}); } });
    if(d.xl) out+=text((m.l+W-m.r)/2,H-6,d.xl,{size:12.5,fill:INK2,max:90});
    if(d.yl) out+="<text transform='translate(14 "+((m.t+H-m.b)/2)+") rotate(-90)' text-anchor='middle' font-size='12.5' fill='"+INK2+"' font-family='IBM Plex Sans,sans-serif'>"+esc(d.yl)+"</text>";
    return svg(W,H,out); };

  /* Ma trận nhầm lẫn: {t:"heat", rows:["aa","ab","bb"], cols:[…], rl:"Thai thật", cl:"cfDNA gọi", mats:[["tiêu đề",[[…],[…]],"màu"]]} — tô theo % hàng, đường chéo viền đậm */
  R.heat = function(d){ var W=760, n=d.mats.length, gw=W/n, out="", nr=d.rows.length, nc=d.cols.length, cs=Math.min(70,(gw-90)/nc), ch=44, top=46;
    d.mats.forEach(function(mt,k){ var x0=k*gw+76, c=col(mt[2]||"accent");
      out+=text(k*gw+gw/2,16,mt[0],{size:13.5,w:600,max:Math.floor(gw/8)});
      out+=text(x0+nc*cs/2,top-8,d.cl,{size:11.5,fill:INK2});
      d.cols.forEach(function(cn,j){ out+=text(x0+j*cs+cs/2,top+nr*ch+16,cn,{size:12,w:600}); });
      d.rows.forEach(function(rn,i){ var tot=mt[1][i].reduce(function(a,b){return a+b;},0)||1;
        out+=text(x0-10,top+i*ch+ch/2+4,rn,{anchor:"end",size:12,w:600});
        mt[1][i].forEach(function(v,j){ var p=v/tot, xx=x0+j*cs, yy=top+i*ch;
          out+="<rect x='"+xx+"' y='"+yy+"' width='"+(cs-2)+"' height='"+(ch-2)+"' rx='4' fill='"+c+"' fill-opacity='"+(0.06+0.85*p).toFixed(2)+"'"+(i===j?" stroke='"+INK+"' stroke-width='1.6'":"")+"/>";
          out+=text(xx+cs/2-1,yy+ch/2-2,v.toLocaleString("vi-VN"),{size:12,w:600,fill:p>0.5?"#fff":INK})+text(xx+cs/2-1,yy+ch/2+13,Math.round(100*p)+"%",{size:10.5,fill:p>0.5?"#fff":INK2}); }); });
      out+="<text transform='translate("+(k*gw+16)+" "+(top+nr*ch/2)+") rotate(-90)' text-anchor='middle' font-size='11.5' fill='"+INK2+"' font-family='IBM Plex Sans,sans-serif'>"+esc(d.rl)+"</text>";
      if(mt[3]) out+=text(x0+nc*cs/2,top+nr*ch+38,mt[3],{size:12.5,w:600,fill:c,max:40}); });
    return svg(W,top+nr*ch+(d.mats.some(function(m){return m[3];})?48:26),out); };

  /* Oncoplot: {t:"onco", n: số mẫu, rows:[["gen", số mẫu đột biến, ["mis"|"non"|"fs"|"inf"|"spl"|"multi"|""…]]]} */
  R.onco = function(d){ var W=760, lw=d.lw||70, rw=56, rh=17, cw=(W-lw-rw)/d.n, out="", K={mis:["Sai nghĩa","b488"],non:["Vô nghĩa","bad"],fs:["Lệch khung","v405"],inf:["Thêm/mất trong khung","warn"],spl:["Vị trí nối","ok"],multi:["Nhiều loại","muted"]};
    d.rows.forEach(function(r,i){ var y=8+i*rh; out+="<rect x='"+lw+"' y='"+y+"' width='"+(W-lw-rw)+"' height='"+(rh-3)+"' fill='#f1f3f5'/>"+mono(lw-6,y+11,r[0],{anchor:"end",size:11.5,w:600});
      r[2].forEach(function(c,j){ if(!c) return; out+="<rect x='"+(lw+j*cw)+"' y='"+y+"' width='"+Math.max(1.2,cw-0.4)+"' height='"+(rh-3)+"' fill='"+col(K[c][1])+"'/>"; });
      out+=text(W-rw+6,y+11,d.rlab?r[1]:Math.round(100*r[1]/d.n)+"%",{anchor:"start",size:11.5,fill:INK2}); });
    if(d.cols){ d.cols.forEach(function(c,j){ out+=text(lw+j*cw+cw/2,8+d.rows.length*rh+12,c,{size:10.5,fill:INK2}); }); } if(d.nolegend){ return svg(W,8+d.rows.length*rh+(d.cols?40:10),out+(d.note?text(lw+(W-lw-rw)/2,8+d.rows.length*rh+34,d.note,{size:11.5,fill:INK2,max:100}):"")); }
    var ly=8+d.rows.length*rh+12, lx=lw; Object.keys(K).forEach(function(k){ out+="<rect x='"+lx+"' y='"+(ly-9)+"' width='11' height='11' fill='"+col(K[k][1])+"'/>"+text(lx+15,ly,K[k][0],{anchor:"start",size:11.5}); lx+=30+K[k][0].length*6.6; });
    out+=text(lw+(W-lw-rw)/2,ly+26,"mỗi cột là một bệnh nhân ("+d.n+" người)",{size:11.5,fill:INK2,max:90});
    return svg(W,ly+34,out); };

  /* Lollipop: {t:"lolli", name, len, domains:[[từ,đến,"tên","màu"]], muts:[[vị trí, số ca]], labels:[[vị trí,"nhãn"]]} */
  R.lolli = function(d){ var W=760, x0=40, x1=W-30, H=230, base=H-60, sc=function(p){ return x0+p/d.len*(x1-x0); }, mx=1, out="";
    d.muts.forEach(function(m){ mx=Math.max(mx,m[1]); }); var hs=function(c){ return 18+ (base-60)*Math.sqrt(c/mx); };
    d.muts.forEach(function(m){ var x=sc(m[0]), h=hs(m[1]); out+="<line x1='"+x+"' x2='"+x+"' y1='"+base+"' y2='"+(base-h)+"' stroke='#9aa5ae' stroke-width='1.2'/><circle cx='"+x+"' cy='"+(base-h)+"' r='"+(3+2.2*Math.sqrt(m[1]))+"' fill='"+col(m[1]>=5?"bad":"b488")+"' fill-opacity='.8' stroke='#fff'/>"; });
    (d.labels||[]).forEach(function(l){ var m=d.muts.filter(function(z){return z[0]===l[0];})[0]||[l[0],1]; out+=text(sc(l[0]),base-hs(m[1])-12-2.2*Math.sqrt(m[1]),l[1],{size:12,w:600,fill:C.bad,halo:true,max:30}); });
    out+="<rect x='"+x0+"' y='"+base+"' width='"+(x1-x0)+"' height='14' rx='4' fill='#d5dade'/>";
    (d.domains||[]).forEach(function(dm){ out+="<rect x='"+sc(dm[0])+"' y='"+(base-3)+"' width='"+(sc(dm[1])-sc(dm[0]))+"' height='20' rx='4' fill='"+col(dm[3])+"' fill-opacity='.85'/>"+text((sc(dm[0])+sc(dm[1]))/2,base+34,dm[2],{size:11.5,w:600,fill:col(dm[3]),max:22}); });
    out+=text(x0,base+52,"1",{anchor:"start",size:11,fill:INK2})+text(x1,base+52,d.len+" aa",{anchor:"end",size:11,fill:INK2})+text(x0,16,d.name,{anchor:"start",size:13,w:600,max:80});
    return svg(W,H,out); };

  /* Khung IGV giả lập có điều khiển:
     {t:"igv", ref, n, seed, len:[a,b], color:"strand"|"gray", group:"mq"|"strand",
      alt:{pos,base,vaf,strand:"+"/"-",edge:true,mq0:true,fam:k}, mq0:0.3, clip:{pos,frac},
      del:{pos,len,frac}, ins:{pos,frac}, hl:[[s,e,"nhãn","màu"]], exons:[[s,e,"nhãn"]], title, note} */
  R.igv = function(d){ var ref=d.ref, L=ref.length, W=760, x0=96, cw=(W-x0-14)/L, r=rng(d.seed||11), n=d.n||18, out="";
    var lmin=d.len?d.len[0]:Math.floor(L*.45), lmax=d.len?d.len[1]:Math.floor(L*.8), reads=[], A=d.alt||null;
    for(var i=0;i<n;i++){ var len=Math.round(lmin+r()*(lmax-lmin)), st=Math.floor(r()*(L-len*0.4))-Math.floor(len*0.3);
      var rd={s:Math.max(0,st),e:Math.min(L,st+len),fw:r()<.5,mq:60,alt:false,clip:-1,del:false,ins:false};
      if(d.mq0&&r()<d.mq0) rd.mq=0;
      if(A&&rd.s<=A.pos&&rd.e>A.pos&&r()<A.vaf){ var ok=true;
        if(A.strand==="+") rd.fw=true; if(A.strand==="-") rd.fw=false;
        if(A.edge){ if(r()<.5){ rd.s=Math.max(0,A.pos-2-Math.floor(r()*2)); rd.e=Math.min(L,rd.s+len);} else { rd.e=Math.min(L,A.pos+2+Math.floor(r()*2)); rd.s=Math.max(0,rd.e-len);} }
        if(A.mq0) rd.mq=0; rd.alt=ok; }
      if(d.clip&&rd.s<d.clip.pos&&rd.e>d.clip.pos&&r()<d.clip.frac) rd.clip=d.clip.pos;
      if(d.del&&rd.s<d.del.pos&&rd.e>d.del.pos+d.del.len&&r()<d.del.frac) rd.del=true;
      if(d.ins&&rd.s<d.ins.pos&&rd.e>d.ins.pos&&r()<d.ins.frac) rd.ins=true;
      reads.push(rd); }
    if(A&&A.fam){ var base=reads.filter(function(z){return z.alt;})[0]; reads=reads.filter(function(z){return !z.alt;}); if(base){ for(var f=0;f<A.fam;f++) reads.push({s:base.s,e:base.e,fw:base.fw,mq:base.mq,alt:true,clip:-1,del:false,ins:false,dup:f>0}); } }
    var groups=[{lab:"",rs:reads}];
    if(d.group==="mq") groups=[{lab:"MAPQ ≥ 20",rs:reads.filter(function(z){return z.mq>=20;})},{lab:"MAPQ 0",rs:reads.filter(function(z){return z.mq<20;})}];
    if(d.group==="strand") groups=[{lab:"sợi xuôi (+)",rs:reads.filter(function(z){return z.fw;})},{lab:"sợi ngược (−)",rs:reads.filter(function(z){return !z.fw;})}];
    var rh=11, gap=3, y=16;
    if(d.title){ out+=text(14,y,d.title,{anchor:"start",size:12.5,w:600,max:90}); y+=14; }
    if(d.exons){ y+=22; out+="<line x1='"+x0+"' x2='"+(x0+L*cw)+"' y1='"+(y+6)+"' y2='"+(y+6)+"' stroke='#8a949c' stroke-width='1.4'/>"; d.exons.forEach(function(e){ out+="<rect x='"+(x0+e[0]*cw)+"' y='"+y+"' width='"+((e[1]-e[0])*cw)+"' height='12' fill='"+C.b488+"'/>"+text(x0+(e[0]+e[1])/2*cw,y-6,e[2],{size:11,fill:C.b488,w:600,max:70}); }); out+=text(x0-6,y+10,"Gen",{anchor:"end",size:11,fill:INK2}); y+=24; }
    // coverage
    var cov=[],altc=[]; for(var j=0;j<L;j++){cov.push(0);altc.push(0);}
    reads.forEach(function(rd){ var e=rd.clip>=0?rd.clip:rd.e; for(var j=rd.s;j<e;j++){ cov[j]++; if(A&&j===A.pos&&rd.alt) altc[j]++; } });
    var mx=Math.max.apply(null,cov)||1, ch=30;
    for(j=0;j<L;j++){ var h=cov[j]/mx*ch, x=x0+j*cw; out+="<rect x='"+x+"' y='"+(y+ch-h)+"' width='"+Math.max(0.6,cw-0.6)+"' height='"+h+"' fill='#b9c2c9'/>"; if(A&&j===A.pos&&altc[j]){ var ha=altc[j]/mx*ch; out+="<rect x='"+x+"' y='"+(y+ch-ha)+"' width='"+Math.max(0.6,cw-0.6)+"' height='"+ha+"' fill='"+BASE[A.base]+"'/>"; } }
    out+=text(x0-6,y+ch-6,"Độ phủ",{anchor:"end",size:11,fill:INK2}); y+=ch+6;
    // reference
    (d.hl||[]).forEach(function(h){ out+="<rect x='"+(x0+h[0]*cw)+"' y='"+(y-2)+"' width='"+((h[1]-h[0])*cw)+"' height='18' fill='"+col(h[3]||"warn")+"' fill-opacity='.16' stroke='"+col(h[3]||"warn")+"' stroke-dasharray='3 2'/>"; });
    for(j=0;j<L;j++){ var xx=x0+j*cw; out+="<rect x='"+xx+"' y='"+y+"' width='"+(cw-0.8)+"' height='14' fill='"+BASE[ref[j]]+"' fill-opacity='.2'/>"+(cw>=9?mono(xx+cw/2,y+11,ref[j],{size:Math.min(11,cw-1),fill:BASE[ref[j]]}):""); }
    out+=text(x0-6,y+11,"Tham chiếu",{anchor:"end",size:11,fill:INK2}); y+=22;
    var yStart=y;
    groups.forEach(function(G,gi){ var rows=[]; G.rs.sort(function(a,b){return a.s-b.s;});
      G.rs.forEach(function(rd){ for(var k=0;k<rows.length;k++){ if(rows[k]<rd.s-1){ rd.row=k; rows[k]=rd.e; return; } } rd.row=rows.length; rows.push(rd.e); });
      if(G.lab){ out+="<line x1='"+x0+"' x2='"+(W-14)+"' y1='"+(y-1)+"' y2='"+(y-1)+"' stroke='#9aa5ae' stroke-dasharray='5 3'/>"+text(x0-6,y+10,G.lab,{anchor:"end",size:11,fill:INK2,w:600,max:14}); y+=4; }
      G.rs.forEach(function(rd){ var yy=y+rd.row*(rh+gap), xs=x0+rd.s*cw, xe=x0+rd.e*cw;
        var fc=d.color==="strand"?(rd.fw?"#f0b9c4":"#b7c8ee"):"#c9d0d6", hollow=rd.mq===0;
        var pts=rd.fw?(xs+","+yy+" "+(xe-4)+","+yy+" "+xe+","+(yy+rh/2)+" "+(xe-4)+","+(yy+rh)+" "+xs+","+(yy+rh)):((xs+4)+","+yy+" "+xe+","+yy+" "+xe+","+(yy+rh)+" "+(xs+4)+","+(yy+rh)+" "+xs+","+(yy+rh/2));
        out+="<polygon points='"+pts+"' fill='"+(hollow?"#ffffff":fc)+"' stroke='"+(hollow?"#8a949c":"none")+"' stroke-width='.9' fill-opacity='"+(rd.dup?.55:1)+"'/>";
        if(rd.clip>=0){ for(var q=rd.clip;q<rd.e;q++){ var bb="ACGT"[Math.floor(r()*4)]; if(bb===ref[q]) bb=COMP[bb]; out+="<rect x='"+(x0+q*cw)+"' y='"+yy+"' width='"+(cw-0.6)+"' height='"+rh+"' fill='"+BASE[bb]+"' fill-opacity='.9'/>"; } }
        if(rd.del){ out+="<rect x='"+(x0+d.del.pos*cw)+"' y='"+yy+"' width='"+(d.del.len*cw)+"' height='"+rh+"' fill='#ffffff'/><line x1='"+(x0+d.del.pos*cw)+"' x2='"+(x0+(d.del.pos+d.del.len)*cw)+"' y1='"+(yy+rh/2)+"' y2='"+(yy+rh/2)+"' stroke='"+INK+"' stroke-width='1.6'/>"; }
        if(rd.ins){ var xi=x0+d.ins.pos*cw; out+="<rect x='"+(xi-1.6)+"' y='"+(yy-1)+"' width='3.2' height='"+(rh+2)+"' fill='"+C.v405+"'/>"; }
        if(rd.alt&&A){ out+="<rect x='"+(x0+A.pos*cw)+"' y='"+yy+"' width='"+(cw-0.6)+"' height='"+rh+"' fill='"+BASE[A.base]+"' fill-opacity='"+(hollow?.45:1)+"'/>"; }
        else { var ee=rd.clip>=0?rd.clip:rd.e; for(var q2=rd.s;q2<ee;q2++){ if(r()<(d.err||0)){ var b2="ACGT"[Math.floor(r()*4)]; if(b2!==ref[q2]) out+="<rect x='"+(x0+q2*cw)+"' y='"+yy+"' width='"+(cw-0.6)+"' height='"+rh+"' fill='"+BASE[b2]+"' fill-opacity='.35'/>"; } } }
      });
      y+=rows.length*(rh+gap)+6; });
    if(A){ var xp=x0+A.pos*cw+cw/2; out+="<line x1='"+xp+"' x2='"+xp+"' y1='"+(yStart-24)+"' y2='"+(y-4)+"' stroke='"+INK+"' stroke-dasharray='3 3' stroke-opacity='.45'/>";
      var af=reads.filter(function(z){return z.alt&&z.fw;}).length, ar=reads.filter(function(z){return z.alt&&!z.fw;}).length;
      out+=text(W/2,y+10,(d.lab||"Vị trí")+": "+altc[A.pos]+"/"+cov[A.pos]+" read mang "+A.base+" (sợi + "+af+", sợi − "+ar+")",{size:12,w:600,max:90}); y+=18; }
    if(d.legend!==false){ var lg=[]; if(d.color==="strand") lg.push(["#f0b9c4","sợi +"],["#b7c8ee","sợi −"]); else lg.push(["#c9d0d6","read"]);
      if(d.mq0||(A&&A.mq0)) lg.push(["#ffffff","MAPQ 0 (rỗng)"]); if(d.clip) lg.push(["#d9822b","soft-clip"]); if(d.del) lg.push(["#1d2329","mất đoạn"]); if(d.ins) lg.push([C.v405,"chèn"]);
      var lx=x0; y+=8; lg.forEach(function(g){ out+="<rect x='"+lx+"' y='"+(y-9)+"' width='16' height='10' fill='"+g[0]+"' stroke='#8a949c' stroke-width='.6'/>"+text(lx+22,y,g[1],{anchor:"start",size:11,fill:INK2,max:24}); lx+=40+g[1].length*6.2; }); y+=8; }
    if(d.note){ y+=10; out+=text(W/2,y+4,d.note,{size:11.5,fill:INK2,max:110}); y+=10; }
    return svg(W,y+10,out); };
  document.querySelectorAll("figure.fig[data-fig]").forEach(function(f){
    try { var d=JSON.parse(f.getAttribute("data-fig")); var r=R[d.t]; if(!r) return;
      var holder=document.createElement("div"); holder.innerHTML=r(d); f.insertBefore(holder, f.firstChild);
    } catch(e){ if(window.console) console.warn("fig",e); }
  });
})();
