const EP = Object.fromEntries(SITE.episodes.map(e => [e.id, e]));
const PL = Object.fromEntries(SITE.places.map(p => [p.id, p]));
const CAT = Object.fromEntries(SITE.categories.map(c => [c.id, c]));
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* =========================================================
   CINEMATIC PLACEHOLDER RENDERER
   写真が無い間だけ、シーンごとの仮ビジュアルをCanvasで描画します
   ========================================================= */
function rng(seed){let s=seed>>>0;return()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
function hash(str){let h=2166136261;for(const ch of str)h=Math.imul(h^ch.charCodeAt(0),16777619);return h>>>0}
function lin(c,x0,y0,x1,y1,st){const g=c.createLinearGradient(x0,y0,x1,y1);st.forEach(([o,col])=>g.addColorStop(o,col));return g}
function glow(c,x,y,rad,col){const g=c.createRadialGradient(x,y,0,x,y,rad);g.addColorStop(0,col);g.addColorStop(1,col.replace(/[\d.]+\)$/,"0)"));c.fillStyle=g;c.fillRect(x-rad,y-rad,rad*2,rad*2)}
function quad(c,a,b,d,e,f,g,h,i){c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.lineTo(f,g);c.lineTo(h,i);c.closePath();c.fill()}
function rrect(c,x,y,w,h,r){c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);c.fill()}
function ell(c,x,y,rx,ry,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,Math.PI*2);c.fill()}
function streaks(c,w,ymax,r,base,n){for(let i=0;i<n;i++)ell(c,r()*w,ymax*(.18+r()*.62),w*(.08+r()*.26),ymax*(.004+r()*.012),base+(.025+r()*.05).toFixed(3)+")")}
function ridge(c,w,h,base,amp,col,r,f){const p=[r()*6.28,r()*6.28,r()*6.28];c.beginPath();c.moveTo(0,h);for(let x=0;x<=w;x+=Math.max(2,w/220)){const t=x/w;const y=base-amp*(.55*(.5+.5*Math.sin(t*f*6.28+p[0]))+.3*(.5+.5*Math.sin(t*f*2.3*6.28+p[1]))+.15*(.5+.5*Math.sin(t*f*7.7*6.28+p[2])));c.lineTo(x,y)}c.lineTo(w,h);c.closePath();c.fillStyle=col;c.fill()}
function trees(c,x0,x1,base,hgt,col,r,dens=1){c.fillStyle=col;c.beginPath();const step=Math.max(1.5,hgt*.3/dens);for(let x=x0;x<x1;x+=step*(.5+r()*.9)){const th=hgt*(.55+r()*.6),tw=th*(.26+r()*.12);c.moveTo(x-tw/2,base);c.lineTo(x,base-th);c.lineTo(x+tw/2,base)}c.fill();c.fillRect(x0,base-hgt*.18,x1-x0,hgt*.2)}
function horizonTrees(c,w,hy,h,col,r,hmin=.014,hvar=.014){let x=-10;while(x<w){const len=w*(.05+r()*.22);trees(c,x,x+len,hy+1,h*(hmin+r()*hvar),col,r);x+=len+w*(.006+r()*.05)}}
function windbreak(c,w,h,hy,vx,L,H,col,r,sp=.5){c.fillStyle=col;c.beginPath();let z=1;while(z<90){const s=1/z,x=vx+L*w*sp*s,y=hy+(h-hy)*s,th=H*(h-hy)*s*(.75+r()*.45),tw=th*.3;c.moveTo(x-tw,y);c.lineTo(x,y-th);c.lineTo(x+tw,y);z+=.03*z*(.6+r()*.8)}c.fill()}
function walker(c,x,yb,fh,col){c.fillStyle=col;const hr=fh*.068;c.beginPath();c.arc(x,yb-fh+hr,hr,0,7);c.fill();rrect(c,x-fh*.11,yb-fh*.85,fh*.22,fh*.43,fh*.06);c.fillRect(x-fh*.085,yb-fh*.46,fh*.075,fh*.46);c.fillRect(x+fh*.012,yb-fh*.46,fh*.075,fh*.46);const sw=fh*.2,sh=fh*.27;rrect(c,x+fh*.15,yb-sh,sw,sh,fh*.025);c.fillRect(x+fh*.15+sw*.45,yb-sh-fh*.15,Math.max(1,fh*.016),fh*.15);c.strokeStyle=col;c.lineCap="round";c.lineWidth=fh*.05;c.beginPath();c.moveTo(x+fh*.08,yb-fh*.79);c.lineTo(x+fh*.17,yb-fh*.43);c.stroke();ell(c,x+fh*.05,yb+fh*.015,fh*.32,fh*.025,"rgba(0,0,0,0.35)")}

const S = {};
S.road = (c,w,h,r,o={}) => {
  const hy=h*(o.hy||.6), vx=w*(o.vx||.5), sp=.5;
  c.fillStyle=lin(c,0,0,0,hy,o.sky||[[0,"#0A1012"],[.42,"#1A2527"],[.78,"#3C443F"],[1,"#8A7352"]]);c.fillRect(0,0,w,hy+1);
  glow(c,w*(o.sunX||.64),hy+h*.01,Math.max(w,h)*.45,o.sun||"rgba(224,170,104,0.40)");
  streaks(c,w,hy,r,o.cloud||"rgba(214,198,170,",9);
  ridge(c,w,h,hy+1,h*.045,o.mount||"rgba(56,68,70,0.8)",r,1.6);
  horizonTrees(c,w,hy,h,o.tree||"#141B1B",r);
  c.fillStyle=lin(c,0,hy,0,h,o.ground||[[0,"#2A302B"],[.35,"#161C1A"],[1,"#090C0C"]]);c.fillRect(0,hy,w,h-hy);
  c.fillStyle=o.furrow||"rgba(255,240,210,0.035)";for(let z=1.1;z<70;z*=1.16){const y=hy+(h-hy)/z;c.fillRect(0,y,w,Math.max(1,h*.0012))}
  windbreak(c,w,h,hy,vx,-2.6,1.45,o.tree2||"#0D1313",r);
  windbreak(c,w,h,hy,vx,3.4,1.25,o.tree2||"#0D1313",r);
  c.fillStyle=lin(c,0,hy,0,h,[[0,o.roadFar||"#615848"],[.22,o.roadMid||"#2A2B28"],[1,"#101313"]]);
  c.beginPath();c.moveTo(vx-.55*w*sp,h);c.lineTo(vx,hy);c.lineTo(vx+.55*w*sp,h);c.closePath();c.fill();
  c.strokeStyle="rgba(235,228,210,0.22)";c.lineWidth=Math.max(1,w*.0014);
  for(const X of [-.5,.5]){c.beginPath();c.moveTo(vx+X*w*sp,h);c.lineTo(vx,hy);c.stroke()}
  c.fillStyle="rgba(232,220,190,0.55)";
  for(let z=1;z<90;z+=1.3){const z2=z+.6,hw=.012;quad(c,vx-hw*w*sp/z,hy+(h-hy)/z,vx+hw*w*sp/z,hy+(h-hy)/z,vx+hw*w*sp/z2,hy+(h-hy)/z2,vx-hw*w*sp/z2,hy+(h-hy)/z2)}
  const tops=[];c.fillStyle=o.pole||"#0B0F10";
  for(let z=1.15;z<70;z+=1.6){const s=1/z,x=vx+.95*w*sp*s,yb=hy+(h-hy)*s,ph=(h-hy)*1.25*s,pw=Math.max(1,w*.006*s);c.fillRect(x-pw/2,yb-ph,pw,ph);c.fillRect(x-pw*4,yb-ph*.93,pw*8,Math.max(1,pw*.6));tops.push([x,yb-ph*.92])}
  c.strokeStyle=o.wire||"rgba(8,10,11,0.75)";c.lineWidth=Math.max(.6,w*.0008);c.beginPath();
  for(let i=0;i<tops.length-1;i++){const [a,b]=tops[i],[d,e]=tops[i+1];c.moveTo(a,b);c.quadraticCurveTo((a+d)/2,(b+e)/2+(b-e)*.18+2,d,e)}c.stroke();
  c.fillStyle=lin(c,0,hy-h*.07,0,hy+h*.05,[[0,"rgba(150,138,112,0)"],[.55,o.fog||"rgba(150,138,112,0.22)"],[1,"rgba(150,138,112,0)"]]);c.fillRect(0,hy-h*.07,w,h*.12);
  if(o.figure){const z=o.figure,s=1/z,X=-.12;walker(c,vx+X*w*sp*s,hy+(h-hy)*s,(h-hy)*s*1.02,o.figCol||"#07090A")}
};
S.person = (c,w,h,r) => S.road(c,w,h,r,{hy:.56,vx:.46,sunX:.4,figure:2.4,
  sky:[[0,"#0F1A1E"],[.45,"#2A3B40"],[.8,"#62705F"],[1,"#B39468"]],sun:"rgba(236,192,128,0.45)",mount:"rgba(70,84,86,0.8)",
  ground:[[0,"#38403A"],[.3,"#1B2220"],[1,"#0A0D0D"]],roadFar:"#8C7C60",roadMid:"#353632",fog:"rgba(190,170,130,0.28)"});
S.panorama = (c,w,h,r) => {
  const hy=h*.34, vx=w*.48;
  c.fillStyle=lin(c,0,0,0,hy,[[0,"#8E9C9E"],[.6,"#BFC3BA"],[1,"#D8D2C0"]]);c.fillRect(0,0,w,hy+1);
  streaks(c,w,hy,r,"rgba(245,242,232,",10);
  glow(c,w*.72,hy*.55,w*.3,"rgba(255,246,222,0.35)");
  ridge(c,w,h,hy+1,h*.03,"rgba(110,124,128,0.55)",r,2.2);
  c.fillStyle="#5E6C55";c.fillRect(0,hy,w,h-hy);
  const pal=["#6B7A5C","#7C8763","#5E6E53","#8A8E6B","#6F7B66","#7F8A6E","#666F52"];
  const Z=[];for(let z=1;z<70;z*=1.13)Z.push(z);
  const P=(X,z)=>[vx+X*w*.2/z,hy+(h-hy)/z];
  for(let j=0;j<Z.length-1;j++)for(let X=-36;X<36;X++){const [a,b]=P(X,Z[j]),[d]=P(X+1,Z[j]),[f,g]=P(X+1,Z[j+1]),[k]=P(X,Z[j+1]);if(Math.max(a,d)<0||Math.min(a,d)>w)continue;c.fillStyle=pal[(r()*pal.length)|0];quad(c,a,b,d,b,f,g,k,g)}
  c.fillStyle="#26332A";
  for(let X=-36;X<=36;X+=3){for(let j=0;j<Z.length-1;j++){const [a,b]=P(X-.09,Z[j]),[d]=P(X+.09,Z[j]),[f,g]=P(X+.09,Z[j+1]),[k]=P(X-.09,Z[j+1]);quad(c,a,b,d,b,f,g,k,g)}}
  for(let j=0;j<Z.length-1;j+=2){const z=Z[j],z2=z*1.035;const [a,b]=P(-40,z),[d]=P(40,z),[,g]=P(40,z2);quad(c,a,b,d,b,d,g,a,g)}
  c.fillStyle=lin(c,0,hy,0,hy+(h-hy)*.65,[[0,"rgba(210,208,194,0.9)"],[.4,"rgba(200,200,186,0.35)"],[1,"rgba(200,200,186,0)"]]);c.fillRect(0,hy,w,(h-hy)*.65);
  const ry=h*.9;c.fillStyle="rgba(14,18,18,0.88)";c.fillRect(0,ry,w,Math.max(2,h*.012));for(let x=w*.04;x<w;x+=w*.16)c.fillRect(x,ry,Math.max(2,w*.006),h-ry);
};
S.field = (c,w,h,r,o={}) => {
  const hy=h*.6, vx=w*.45, sp=.5;
  c.fillStyle=lin(c,0,0,0,hy,[[0,"#74807E"],[.6,"#A6AAA0"],[1,"#C9C4B0"]]);c.fillRect(0,0,w,hy+1);
  streaks(c,w,hy,r,"rgba(236,232,218,",10);
  glow(c,w*.3,hy*.7,w*.35,"rgba(250,240,214,0.28)");
  ridge(c,w,h,hy+1,h*.04,"rgba(98,110,110,0.55)",r,1.9);
  horizonTrees(c,w,hy,h,"#2F3A32",r,.016,.016);
  c.fillStyle=lin(c,0,hy,0,h,[[0,"#7E875F"],[.4,"#606B44"],[1,"#394229"]]);c.fillRect(0,hy,w,h-hy);
  windbreak(c,w,h,hy,vx,-2.4,1.3,"#25302A",r);
  if(o.barn){const s=h*.075,bx=w*.64,by=hy+h*.012;c.fillStyle="#4C3A30";c.fillRect(bx,by-s*.7,s*1.7,s*.7);c.fillStyle="#2A2F31";c.beginPath();c.moveTo(bx-s*.06,by-s*.68);c.lineTo(bx+s*.22,by-s*1.08);c.lineTo(bx+s*.85,by-s*1.3);c.lineTo(bx+s*1.48,by-s*1.08);c.lineTo(bx+s*1.76,by-s*.68);c.fill();c.fillStyle=lin(c,bx+s*1.85,0,bx+s*2.35,0,[[0,"#8F8A7E"],[.5,"#D1CBBC"],[1,"#8A8579"]]);c.fillRect(bx+s*1.85,by-s*1.6,s*.5,s*1.6);ell(c,bx+s*2.1,by-s*1.6,s*.25,s*.14,"#A9A496");c.fillStyle="#1C1A18";c.fillRect(bx+s*.7,by-s*.42,s*.3,s*.42)}
  [[2.4,.5],[3.3,1.1],[5,-.25],[7,.9]].forEach(([z,X])=>{const s=1/z,x=vx+X*w*sp*s,y=hy+(h-hy)*s,b=(h-hy)*.42*s;ell(c,x,y+b*.04,b*.8,b*.12,"rgba(20,24,14,0.4)");c.fillStyle=lin(c,0,y-b,0,y,[[0,"#F2F0E9"],[1,"#BDBBB1"]]);rrect(c,x-b*.6,y-b,b*1.2,b,b*.48);ell(c,x-b*.42,y-b*.5,b*.17,b*.48,"#FBFAF5")});
  for(let i=0;i<1100;i++){const y=hy+(h-hy)*(.15+r()*.85),k=(y-hy)/(h-hy),x=r()*w,l=h*(.006+r()*.022)*k;c.fillStyle=r()<.6?"rgba(30,38,18,0.2)":"rgba(220,222,180,0.09)";c.fillRect(x,y-l,Math.max(1,w*.0012*k),l)}
  const fp=[];c.fillStyle="#2A2620";for(let z=1.15;z<40;z+=1.1){const s=1/z,x=vx-.85*w*sp*s,y=hy+(h-hy)*s,ph=(h-hy)*.3*s,pw=Math.max(1,w*.007*s);c.fillRect(x-pw/2,y-ph,pw,ph);fp.push([x,y-ph,ph])}
  c.strokeStyle="rgba(30,28,24,0.55)";c.lineWidth=Math.max(.6,w*.0007);for(const f of [.15,.55]){c.beginPath();fp.forEach(([x,y,ph],i)=>{const yy=y+ph*f;i?c.lineTo(x,yy):c.moveTo(x,yy)});c.stroke()}
};
S.barn = (c,w,h,r) => S.field(c,w,h,r,{barn:true});
S.airport = (c,w,h,r) => {
  const hy=h*.56, vx=w*.46, sp=.5;
  c.fillStyle=lin(c,0,0,0,hy,[[0,"#04070A"],[.6,"#0C151C"],[1,"#23313A"]]);c.fillRect(0,0,w,hy+1);
  for(let i=0;i<90;i++){c.fillStyle=`rgba(230,235,240,${(.08+r()*.35).toFixed(2)})`;const s=.4+r()*1.4;c.fillRect(r()*w,r()*hy*.7,s,s)}
  glow(c,w*.82,hy,w*.32,"rgba(214,160,96,0.24)");glow(c,w*.12,hy,w*.26,"rgba(120,150,180,0.14)");
  for(let i=0;i<160;i++){const x=r()*w,s=.6+r()*1.6;c.fillStyle=r()<.7?`rgba(240,200,140,${(.3+r()*.5).toFixed(2)})`:`rgba(200,220,255,${(.3+r()*.4).toFixed(2)})`;c.fillRect(x,hy-r()*h*.012,s,s)}
  c.fillStyle=lin(c,0,hy,0,h,[[0,"#0B0F12"],[1,"#030506"]]);c.fillRect(0,hy,w,h-hy);
  c.fillStyle=lin(c,0,hy,0,h,[[0,"#1B2124"],[1,"#0A0D0F"]]);c.beginPath();c.moveTo(vx-1.15*w*sp,h);c.lineTo(vx,hy);c.lineTo(vx+1.15*w*sp,h);c.fill();
  c.fillStyle="rgba(220,220,210,0.16)";for(let z=1;z<90;z+=1.7){const z2=z+.8,hw=.02;quad(c,vx-hw*w*sp/z,hy+(h-hy)/z,vx+hw*w*sp/z,hy+(h-hy)/z,vx+hw*w*sp/z2,hy+(h-hy)/z2,vx-hw*w*sp/z2,hy+(h-hy)/z2)}
  const L=(x,y,rad,rgb)=>{glow(c,x,y,rad*7,`rgba(${rgb},0.30)`);c.fillStyle=`rgba(${rgb},1)`;c.beginPath();c.arc(x,y,rad,0,7);c.fill()};
  for(let z=1.05;z<120;z+=.9){const s=1/z,y=hy+(h-hy)*s;for(const X of [-1.05,1.05])L(vx+X*w*sp*s,y,Math.max(.7,w*.004*s),"246,226,186")}
  for(let z=1.6;z<120;z+=1.8)L(vx,hy+(h-hy)/z,Math.max(.5,w*.0024/z),"235,240,245");
  for(let z=1.2;z<70;z+=2.2)L(vx-2.6*w*sp/z,hy+(h-hy)/z,Math.max(.6,w*.003/z),"92,140,232");
  for(let i=-5;i<=5;i++)L(vx+i*w*.0028,hy+(h-hy)/110,Math.max(.6,w*.0007),"226,70,60");
  c.fillStyle=lin(c,0,hy-h*.05,0,hy+h*.04,[[0,"rgba(90,110,130,0)"],[.5,"rgba(90,110,130,0.16)"],[1,"rgba(90,110,130,0)"]]);c.fillRect(0,hy-h*.05,w,h*.09);
};
S.town = (c,w,h,r) => {
  const hy=h*.64;
  c.fillStyle=lin(c,0,0,0,hy,[[0,"#081012"],[.7,"#15211F"],[1,"#2A3330"]]);c.fillRect(0,0,w,hy+1);
  glow(c,w*.5,hy,w*.55,"rgba(206,150,88,0.18)");
  const lights=[];let x=-20;
  while(x<w){const bw=w*(.05+r()*.1),bh=h*(.1+r()*.2);c.fillStyle=r()<.5?"#0B1112":"#0E1415";c.fillRect(x,hy-bh,bw,bh+1);
    const cs=Math.max(4,h*.022);for(let yy=hy-bh+cs;yy<hy-cs;yy+=cs*1.6)for(let xx=x+cs*.6;xx<x+bw-cs;xx+=cs*1.4)if(r()<.26){c.fillStyle=r()<.75?`rgba(238,196,132,${(.35+r()*.5).toFixed(2)})`:`rgba(170,205,205,${(.3+r()*.4).toFixed(2)})`;c.fillRect(xx,yy,cs*.8,cs*.9)}
    if(r()<.4){const sc=["214,170,110","120,170,160","226,222,210","196,112,92"][(r()*4)|0],sw=bw*.12,sh=bh*.5,sx=x+bw*.78;glow(c,sx+sw/2,hy-bh*.6,bw*.5,`rgba(${sc},0.22)`);c.fillStyle=`rgba(${sc},0.85)`;c.fillRect(sx,hy-bh*.85,sw,sh);lights.push([sx+sw/2,sc,sw])}
    x+=bw+(r()<.2?w*.02:0)}
  for(let i=0;i<5;i++){const lx=w*(.08+i*.22+r()*.05),ph=h*.2;c.fillStyle="#060909";c.fillRect(lx,hy-ph,Math.max(1.5,w*.0025),ph);glow(c,lx,hy-ph,w*.06,"rgba(244,206,150,0.55)");ell(c,lx,hy-ph,w*.004,w*.003,"rgba(255,236,200,0.95)");lights.push([lx,"244,206,150",w*.004])}
  c.fillStyle=lin(c,0,hy,0,h,[[0,"#161B1B"],[1,"#060808"]]);c.fillRect(0,hy,w,h-hy);
  lights.forEach(([lx,sc,lw])=>{c.fillStyle=lin(c,0,hy,0,hy+(h-hy)*.8,[[0,`rgba(${sc},0.35)`],[1,`rgba(${sc},0)`]]);c.fillRect(lx-lw*1.2,hy,lw*2.4,(h-hy)*.8)});
  for(let i=0;i<16;i++){const bx=r()*w,by=r()<.5?r()*h*.35:h*(.75+r()*.25),br=w*(.02+r()*.06);ell(c,bx,by,br,br,r()<.6?`rgba(236,180,110,${(.05+r()*.1).toFixed(2)})`:`rgba(150,200,200,${(.04+r()*.08).toFixed(2)})`)}
};
S.cafe = (c,w,h,r) => {
  c.fillStyle=lin(c,0,0,w,h,[[0,"#2C231C"],[1,"#120E0C"]]);c.fillRect(0,0,w,h);
  const wx=w*.56,wy=h*.08,ww=w*.4,wh=h*.56;
  c.fillStyle=lin(c,wx,wy,wx,wy+wh,[[0,"#B7C1BD"],[1,"#E0DBCB"]]);c.fillRect(wx,wy,ww,wh);
  for(let i=0;i<9;i++)ell(c,wx+r()*ww,wy+wh*(.55+r()*.45),ww*(.08+r()*.14),wh*(.06+r()*.12),`rgba(70,90,75,${(.15+r()*.25).toFixed(2)})`);
  c.fillStyle="#1A1411";c.fillRect(wx+ww/2-w*.004,wy,w*.008,wh);c.fillRect(wx,wy+wh*.42,ww,Math.max(2,h*.008));
  c.strokeStyle="#1A1411";c.lineWidth=w*.012;c.strokeRect(wx,wy,ww,wh);
  glow(c,wx+ww*.4,wy+wh,w*.55,"rgba(232,222,196,0.20)");
  const lx=w*.24;c.fillStyle="rgba(0,0,0,0.65)";c.fillRect(lx-1,0,2,h*.2);
  c.fillStyle="#2C2A26";c.beginPath();c.moveTo(lx-w*.055,h*.27);c.lineTo(lx-w*.02,h*.2);c.lineTo(lx+w*.02,h*.2);c.lineTo(lx+w*.055,h*.27);c.fill();
  glow(c,lx,h*.3,w*.32,"rgba(236,178,104,0.38)");ell(c,lx,h*.27,w*.045,h*.008,"rgba(255,226,170,0.9)");
  for(let i=0;i<10;i++){const br=w*(.015+r()*.05);ell(c,r()*w*.45,r()*h*.6,br,br,`rgba(232,170,100,${(.05+r()*.1).toFixed(2)})`)}
  const ty=h*.68;c.fillStyle=lin(c,0,ty,0,h,[[0,"#4C3929"],[.08,"#34281E"],[1,"#140F0C"]]);c.fillRect(0,ty,w,h-ty);
  c.fillStyle="rgba(255,220,170,0.22)";c.fillRect(0,ty,w,Math.max(1,h*.003));
  const cw=Math.min(w,h)*.2,ch=cw*.74,cx=w*.42,yb=ty+(h-ty)*.42;
  ell(c,cx+cw*.1,yb+cw*.05,cw*.95,cw*.16,"rgba(0,0,0,0.4)");
  ell(c,cx,yb,cw*.92,cw*.19,"#D7D1C4");ell(c,cx,yb-cw*.02,cw*.62,cw*.11,"#BDB6A8");
  c.strokeStyle="#CFC8BB";c.lineWidth=cw*.07;c.beginPath();c.ellipse(cx-cw*.52,yb-ch*.55,cw*.14,cw*.16,0,Math.PI*.5,Math.PI*1.5);c.stroke();
  c.fillStyle=lin(c,cx-cw/2,0,cx+cw/2,0,[[0,"#A39C8F"],[.6,"#EFEAE0"],[1,"#C3BCAE"]]);
  c.beginPath();c.moveTo(cx-cw/2,yb-ch);c.bezierCurveTo(cx-cw/2,yb-ch*.3,cx-cw*.36,yb,cx,yb);c.bezierCurveTo(cx+cw*.36,yb,cx+cw/2,yb-ch*.3,cx+cw/2,yb-ch);c.closePath();c.fill();
  ell(c,cx,yb-ch,cw/2,cw*.12,"#ECE7DD");ell(c,cx,yb-ch+cw*.012,cw*.44,cw*.095,"#2E1D12");
  c.strokeStyle="rgba(240,235,225,0.10)";c.lineWidth=cw*.06;c.lineCap="round";
  if("filter" in c)c.filter=`blur(${Math.max(2,cw*.04)}px)`;
  for(let i=0;i<3;i++){const sx=cx+(i-1)*cw*.15;c.beginPath();c.moveTo(sx,yb-ch*1.05);c.bezierCurveTo(sx-cw*.25,yb-ch*1.6,sx+cw*.3,yb-ch*2,sx,yb-ch*2.6-r()*ch*.5);c.stroke()}
  if("filter" in c)c.filter="none";
};
S.food = (c,w,h,r) => {
  c.fillStyle=lin(c,0,0,0,h,[[0,"#1D1815"],[1,"#0C0A09"]]);c.fillRect(0,0,w,h);
  glow(c,w*.2,0,w*.7,"rgba(230,170,100,0.20)");
  const ty=h*.6;c.fillStyle=lin(c,0,ty,0,h,[[0,"#5C4331"],[1,"#24190F"]]);c.fillRect(0,ty,w,h-ty);
  for(let i=0;i<30;i++){c.fillStyle=`rgba(20,12,6,${(.08+r()*.12).toFixed(2)})`;c.fillRect(0,ty+(h-ty)*r(),w,Math.max(1,h*.002))}
  const cx=w*.5,bw=Math.min(w,h*1.5)*.46,rimY=h*.6,ry=bw*.2,by=rimY+bw*.32;
  ell(c,cx+bw*.06,by+bw*.02,bw*.55,bw*.08,"rgba(0,0,0,0.5)");
  c.fillStyle=lin(c,cx-bw/2,0,cx+bw/2,0,[[0,"#15181A"],[.55,"#3A4043"],[1,"#121416"]]);
  c.beginPath();c.moveTo(cx-bw/2,rimY);c.bezierCurveTo(cx-bw/2,rimY+bw*.3,cx-bw*.2,by,cx,by);c.bezierCurveTo(cx+bw*.2,by,cx+bw/2,rimY+bw*.3,cx+bw/2,rimY);c.closePath();c.fill();
  ell(c,cx,rimY,bw/2,ry,"#E4DED2");
  const sg=c.createRadialGradient(cx,rimY,0,cx,rimY,bw*.46);sg.addColorStop(0,"#D59650");sg.addColorStop(1,"#874E22");c.fillStyle=sg;c.beginPath();c.ellipse(cx,rimY+ry*.06,bw*.46,ry*.84,0,0,7);c.fill();
  c.strokeStyle="rgba(244,214,156,0.55)";c.lineWidth=Math.max(1,bw*.008);for(let i=0;i<14;i++){const ox=(r()-.5)*bw*.5,oy=(r()-.5)*ry*.8;c.beginPath();c.ellipse(cx+ox,rimY+oy,bw*(.05+r()*.08),ry*(.1+r()*.15),r()*.6,0,Math.PI);c.stroke()}
  ell(c,cx-bw*.14,rimY+ry*.05,bw*.12,ry*.42,"#7A4A2C");ell(c,cx-bw*.14,rimY+ry*.02,bw*.08,ry*.26,"#9A6440");
  ell(c,cx+bw*.15,rimY-ry*.05,bw*.075,ry*.4,"#F1EBDD");ell(c,cx+bw*.15,rimY-ry*.05,bw*.04,ry*.22,"#E39B2D");
  c.fillStyle="#1D2420";c.beginPath();c.moveTo(cx+bw*.18,rimY-ry*.7);c.lineTo(cx+bw*.36,rimY-ry*.95);c.lineTo(cx+bw*.4,rimY-ry*.2);c.lineTo(cx+bw*.25,rimY-ry*.05);c.fill();
  for(let i=0;i<26;i++)ell(c,cx+(r()-.5)*bw*.6,rimY+(r()-.5)*ry*1.1,bw*.012,bw*.008,"#86A260");
  c.strokeStyle="rgba(240,236,228,0.09)";c.lineWidth=bw*.07;c.lineCap="round";if("filter" in c)c.filter=`blur(${Math.max(3,bw*.03)}px)`;
  for(let i=0;i<4;i++){const sx=cx+(i-1.5)*bw*.16;c.beginPath();c.moveTo(sx,rimY-ry*.4);c.bezierCurveTo(sx-bw*.2,rimY-bw*.5,sx+bw*.25,rimY-bw*.75,sx,rimY-bw*(1+r()*.3));c.stroke()}
  if("filter" in c)c.filter="none";
};
S.onsen = (c,w,h,r) => {
  const wy=h*.58;
  c.fillStyle=lin(c,0,0,0,wy,[[0,"#222D2C"],[1,"#46504A"]]);c.fillRect(0,0,w,wy+1);
  ridge(c,w,h,wy*.62,h*.14,"rgba(30,40,38,0.9)",r,1.2);
  trees(c,-20,w+20,wy-h*.02,h*.24,"#141C1A",r,.6);
  trees(c,-20,w+20,wy+2,h*.34,"#0A100F",r,.45);
  c.fillStyle=lin(c,0,wy,0,h,[[0,"#2E3B38"],[1,"#0D1314"]]);c.fillRect(0,wy,w,h-wy);
  for(let i=0;i<40;i++)ell(c,r()*w,wy+(h-wy)*r(),w*(.05+r()*.15),h*.002,`rgba(210,220,210,${(.03+r()*.06).toFixed(2)})`);
  glow(c,w*.18,wy-h*.03,w*.14,"rgba(232,170,100,0.45)");c.fillStyle="rgba(255,214,160,0.9)";c.fillRect(w*.178,wy-h*.05,w*.006,h*.03);
  c.fillStyle=lin(c,0,wy,0,h,[[0,"rgba(232,170,100,0.25)"],[1,"rgba(232,170,100,0)"]]);c.fillRect(w*.17,wy,w*.02,(h-wy)*.6);
  for(let i=0;i<9;i++)ell(c,r()*w,h*(.88+r()*.14),w*(.08+r()*.12),h*(.04+r()*.05),"#070A0A");
  for(let i=0;i<46;i++){const sx=r()*w,sy=wy-r()*h*.45+h*.08;glow(c,sx,sy,w*(.05+r()*.14),`rgba(226,230,224,${(.04+r()*.07).toFixed(3)})`)}
};
S.snow = (c,w,h,r) => {
  const hy=h*.58,vx=w*.5;
  c.fillStyle=lin(c,0,0,0,hy,[[0,"#A9B4B9"],[.6,"#CAD0CF"],[1,"#E0E2DC"]]);c.fillRect(0,0,w,hy+1);
  glow(c,w*.7,hy-h*.2,w*.2,"rgba(255,252,240,0.6)");ell(c,w*.7,hy-h*.2,w*.025,w*.025,"rgba(255,255,250,0.85)");
  ridge(c,w,h,hy+1,h*.04,"rgba(150,162,168,0.6)",r,1.8);
  horizonTrees(c,w,hy,h,"#5B6865",r);
  c.fillStyle=lin(c,0,hy,0,h,[[0,"#E5E9E6"],[1,"#CBD3D3"]]);c.fillRect(0,hy,w,h-hy);
  windbreak(c,w,h,hy,vx,-1.8,1.1,"#3F4B48",r);
  for(let i=0;i<14;i++)ell(c,r()*w,hy+(h-hy)*(.2+r()*.8),w*(.1+r()*.2),h*(.006+r()*.012),r()<.5?"rgba(255,255,255,0.4)":"rgba(160,175,182,0.18)");
  c.strokeStyle="rgba(120,135,140,0.32)";c.lineWidth=Math.max(1,w*.002);for(const off of [-.02,.02]){c.beginPath();c.moveTo(w*(.56+off),h);c.bezierCurveTo(w*(.5+off),h*.82,w*(.58+off*.4),h*.7,vx+w*.02,hy+h*.01);c.stroke()}
  for(let i=0;i<420;i++){const s=(.6+r()*2.4)*Math.max(1,w/900);c.fillStyle=`rgba(255,255,255,${(.45+r()*.5).toFixed(2)})`;c.beginPath();c.arc(r()*w,r()*h,s,0,7);c.fill()}
};
S.shelf = (c,w,h,r) => {
  c.fillStyle="#17120F";c.fillRect(0,0,w,h);
  const pal=["#6B4E3D","#3F5348","#8B7355","#2F3B44","#A0896B","#5C3B35","#41474A","#C2B49A","#7A6A4E","#4E5A52"];
  const rh=h*.24;for(let y0=h*.06;y0<h;y0+=rh){let x=w*.03;while(x<w*.97){if(r()<.07){const s=rh*.82;c.fillStyle=pal[(r()*pal.length)|0];c.fillRect(x,y0+rh-s-h*.02,s,s);ell(c,x+s*.5,y0+rh-s*.5-h*.02,s*.3,s*.3,"rgba(10,10,10,0.7)");ell(c,x+s*.5,y0+rh-s*.5-h*.02,s*.06,s*.06,"rgba(230,220,200,0.8)");x+=s+w*.006;continue}
      const sw=w*(.006+r()*.016),sh=rh*(.7+r()*.22);c.fillStyle=pal[(r()*pal.length)|0];c.fillRect(x,y0+rh-sh-h*.02,sw,sh);c.fillStyle="rgba(0,0,0,0.18)";c.fillRect(x+sw-1,y0+rh-sh-h*.02,1,sh);x+=sw+(r()<.1?w*.004:0)}
    c.fillStyle="#2A1F18";c.fillRect(0,y0+rh-h*.02,w,h*.02)}
  const g=c.createRadialGradient(w*.45,h*.28,0,w*.45,h*.28,Math.hypot(w,h)*.65);g.addColorStop(0,"rgba(255,200,130,0.10)");g.addColorStop(.45,"rgba(12,9,7,0.15)");g.addColorStop(1,"rgba(8,6,5,0.78)");c.fillStyle=g;c.fillRect(0,0,w,h);
};

/* PROLOGUE 用の演出イラスト（トップの一本道 S.road と同じ配色・部品で描く）
   SCENE 01 — ARRIVAL ：夕暮れの空港と、帰郷した主人公の小さな後ろ姿（縦 3:4）
   SCENE 02 — THE HORIZON：牧草地と格子状に続く防風林（横 2.39:1） */

/* 遠景ほど空の色に溶ける：色 a を霞の色 b へ t の割合で寄せる */
function haze(a,b,t){const p=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));const A=p(a),B=p(b);return"#"+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,"0")).join("")}

/* 後ろ姿（主人公）：walker と同じ描き方で、スーツケースを引いて建物の方を向く */
function backFigure(c,x,yb,fh,col){
  c.fillStyle=col;const hr=fh*.07;
  c.beginPath();c.arc(x,yb-fh+hr,hr,0,7);c.fill();                       // 頭
  rrect(c,x-fh*.12,yb-fh*.86,fh*.24,fh*.44,fh*.07);                       // 胴（コート）
  c.fillRect(x-fh*.09,yb-fh*.46,fh*.075,fh*.46);c.fillRect(x+fh*.015,yb-fh*.46,fh*.075,fh*.46); // 脚
  rrect(c,x-fh*.1,yb-fh*.84,fh*.2,fh*.26,fh*.05);                         // リュック（後ろ姿の目印）
  const sw=fh*.2,sh=fh*.27;rrect(c,x+fh*.16,yb-sh,sw,sh,fh*.025);          // スーツケース
  c.fillRect(x+fh*.16+sw*.45,yb-sh-fh*.15,Math.max(1,fh*.016),fh*.15);
  c.strokeStyle=col;c.lineCap="round";c.lineWidth=fh*.05;c.beginPath();c.moveTo(x+fh*.09,yb-fh*.78);c.lineTo(x+fh*.18,yb-fh*.43);c.stroke();
  ell(c,x+fh*.05,yb+fh*.015,fh*.34,fh*.026,"rgba(0,0,0,0.38)");
}

S.arrival = (c,w,h,r) => {
  const hy=h*.6, vx=w*.5;
  /* 空：一本道と同じ夕暮れのグラデーション。地平線のくすんだ金 */
  c.fillStyle=lin(c,0,0,0,hy,[[0,"#0A1012"],[.45,"#1A2527"],[.8,"#3C443F"],[1,"#8A7352"]]);c.fillRect(0,0,w,hy+1);
  glow(c,w*.3,hy-h*.02,Math.max(w,h)*.5,"rgba(224,170,104,0.42)");
  streaks(c,w,hy,r,"rgba(214,198,170,",8);
  for(let i=0;i<40;i++){c.fillStyle=`rgba(230,225,210,${(.05+r()*.2).toFixed(2)})`;const s=.4+r()*1.1;c.fillRect(r()*w,r()*hy*.35,s,s)}
  ridge(c,w,h,hy+1,h*.03,"rgba(56,68,70,0.8)",r,1.3);
  horizonTrees(c,w,hy,h,haze("#141B1B","#3C443F",.25),r,.012,.012);

  /* 空港ターミナル：平たい幾何学のシルエット（実在の形状は再現しない） */
  const bx0=w*.06,bx1=w*.94,base=hy+h*.035,bh=h*.085;
  c.fillStyle="#111819";c.fillRect(bx0,base-bh,bx1-bx0,bh);                              // 本体
  c.fillStyle="#0D1314";c.fillRect(bx0+w*.08,base-bh*1.55,w*.34,bh*.6);                 // 上の階（看板のある壁）
  c.fillStyle="#0B1011";c.fillRect(w*.72,base-bh*2.6,w*.05,bh*1.7);                     // 管制塔
  quad(c,w*.705,base-bh*2.6,w*.785,base-bh*2.6,w*.775,base-bh*3.05,w*.715,base-bh*3.05);
  c.fillStyle="rgba(224,170,104,0.55)";c.fillRect(w*.712,base-bh*2.92,w*.066,bh*.16);   // 管制塔の窓（金）
  c.fillRect(w*.745-1,base-bh*3.4,Math.max(1,w*.003),bh*.35);                           // アンテナ
  glow(c,w*.746,base-bh*3.4,w*.018,"rgba(226,70,60,0.6)");                              // 航空障害灯
  /* 夕日のふちどり：屋根の上端に細い金の線（建物の形を読みやすく） */
  c.fillStyle="rgba(224,170,104,0.45)";const rim=Math.max(1,h*.0018);
  c.fillRect(bx0,base-bh,bx1-bx0,rim);c.fillRect(bx0+w*.08,base-bh*1.55,w*.34,rim);c.fillRect(w*.715,base-bh*3.05,w*.06,rim);
  /* 看板：文字は描かず、くすんだ金の帯で表す */
  c.fillStyle="rgba(196,150,92,0.85)";c.fillRect(w*.17,base-bh*1.35,w*.2,bh*.13);
  /* 入口のひさし（三角の屋根）と柱 */
  c.fillStyle="#070A0B";quad(c,w*.16,base-bh*.52,w*.6,base-bh*.52,w*.64,base-bh*.36,w*.12,base-bh*.36);
  c.beginPath();c.moveTo(w*.3,base-bh*.52);c.lineTo(w*.38,base-bh*.9);c.lineTo(w*.46,base-bh*.52);c.fill();
  c.fillStyle="rgba(224,170,104,0.32)";c.fillRect(w*.12,base-bh*.36,w*.52,Math.max(1,h*.0015));   // ひさしの縁
  for(const X of [.2,.32,.44,.56])c.fillRect(w*X,base-bh*.36,Math.max(2,w*.012),bh*.36);
  /* 窓の灯り（暖色・控えめ） */
  for(let i=0;i<26;i++){const x=w*(.08+i*.033);if(x>w*.9)break;const lit=r()<.75;c.fillStyle=lit?`rgba(232,184,120,${(.35+r()*.35).toFixed(2)})`:"rgba(60,70,70,0.6)";c.fillRect(x,base-bh*.78,w*.018,bh*.16)}
  c.fillStyle="rgba(236,196,132,0.55)";c.fillRect(w*.33,base-bh*.33,w*.1,bh*.33);       // 入口の明かり
  glow(c,w*.38,base-bh*.15,w*.16,"rgba(232,184,120,0.20)");

  /* 地面：前庭と駐車場。一本道と同じ暗い緑のグラデーション */
  c.fillStyle=lin(c,0,base,0,h,[[0,"#2A302B"],[.35,"#161C1A"],[1,"#090C0C"]]);c.fillRect(0,base,w,h-base);
  c.fillStyle="rgba(255,240,210,0.035)";for(let z=1.1;z<60;z*=1.18){const y=base+(h-base)/z;c.fillRect(0,y,w,Math.max(1,h*.0012))}
  /* 駐車場の白線（遠近でそろえる） */
  c.strokeStyle="rgba(235,228,210,0.07)";c.lineWidth=Math.max(1,w*.0016);
  for(const X of [-3,-1,1,3]){c.beginPath();c.moveTo(vx+X*w*.03,base+(h-base)*.3);c.lineTo(vx+X*w*.2,h);c.stroke()}
  c.beginPath();c.moveTo(0,base+(h-base)*.3);c.lineTo(w,base+(h-base)*.3);c.stroke();
  /* 両脇の防風林（一本道と同じ windbreak） */
  windbreak(c,w,h,base,w*.5,-3.3,1.1,"#0D1313",r,.5);
  windbreak(c,w,h,base,w*.5,3.6,1.0,"#0D1313",r,.5);
  /* 街灯：金色の点光 */
  for(const [X,z] of [[-1.5,1.6],[1.4,1.9],[-1.2,3.2],[1.15,4]]){const s=1/z,x=vx+X*w*.5*s,yb=base+(h-base)*s,ph=(h-base)*1.6*s;c.fillStyle="#0A0E0F";c.fillRect(x-1,yb-ph,Math.max(2,w*.004*s*2),ph);glow(c,x,yb-ph,w*.06*s*2,"rgba(236,196,132,0.35)");c.fillStyle="rgba(246,226,186,0.95)";c.beginPath();c.arc(x,yb-ph,Math.max(1.2,w*.005*s*2),0,7);c.fill()}
  /* 地表の霧 */
  c.fillStyle=lin(c,0,base-h*.06,0,base+h*.06,[[0,"rgba(150,138,112,0)"],[.55,"rgba(150,138,112,0.22)"],[1,"rgba(150,138,112,0)"]]);c.fillRect(0,base-h*.06,w,h*.12);
  /* 主人公：手前に小さく、建物を見上げる後ろ姿 */
  const fy=h*.88,fh=h*.13;backFigure(c,w*.44,fy,fh,"#05080A");
};

S.horizon = (c,w,h,r) => {
  const hy=h*.42, vx=w*.56;
  /* 空：一本道と同じ配色。低い雲の筋と、地平線の金色 */
  c.fillStyle=lin(c,0,0,0,hy,[[0,"#0A1012"],[.42,"#1A2527"],[.78,"#3C443F"],[1,"#8A7352"]]);c.fillRect(0,0,w,hy+1);
  glow(c,w*.62,hy+h*.01,Math.max(w,h)*.42,"rgba(224,170,104,0.40)");
  streaks(c,w,hy,r,"rgba(214,198,170,",12);
  ridge(c,w,h,hy+1,h*.05,"rgba(56,68,70,0.7)",r,1.2);
  ridge(c,w,h,hy+1,h*.025,"rgba(46,56,56,0.85)",r,2.4);

  /* 牧草地：遠景ほど霞む区画。一本道の地面と同じ暗い緑の系統で、区画ごとにわずかに明暗を変える */
  const H0="#3C443F";               // 霞の色（空の地平線寄りの色）
  c.fillStyle=lin(c,0,hy,0,h,[[0,"#2A302B"],[.35,"#161C1A"],[1,"#090C0C"]]);c.fillRect(0,hy,w,h-hy);
  const Z=[];for(let z=1;z<90;z*=1.14)Z.push(z);
  const U=w*.085;                                                   // 区画の幅（手前）
  const P=(X,z)=>[vx+X*U/z,hy+(h-hy)/z];
  const T=z=>Math.min(1,Math.log(z)/Math.log(60));                  // 0=手前, 1=地平線
  const field=["#252C27","#1E2521","#2B312A","#222823","#283026"];
  for(let j=0;j<Z.length-1;j++)for(let X=-80;X<80;X++){const [a,b]=P(X,Z[j]),[d]=P(X+1,Z[j]),[f,g]=P(X+1,Z[j+1]),[k]=P(X,Z[j+1]);
    if(Math.max(a,d,f,k)<0||Math.min(a,d,f,k)>w)continue;c.fillStyle=haze(field[(r()*field.length)|0],H0,T(Z[j])*.75);quad(c,a,b,d,b,f,g,k,g)}
  /* 格子状の防風林：奥へ収束する列（4区画ごと）と、横に走る列（3段ごと）。遠いほど細く淡い */
  const tri=(x,y,th)=>{const tw=th*.3;c.moveTo(x-tw,y);c.lineTo(x,y-th);c.lineTo(x+tw,y)};
  const TH=z=>(h-hy)*.16/z;
  // 奥へ収束する列：遠い順に描く（手前の木が遠くの木に重なる）
  for(let j=Z.length-2;j>=0;j--){
    const z0=Z[j],z1=Z[j+1];c.fillStyle=haze("#0D1313",H0,T(z0)*.8);c.beginPath();
    for(let X=-78;X<=78;X+=6){const [xa]=P(X,z0);if(Math.abs(xa-vx)>w*1.2)continue;
      let z=z0;while(z<z1){const [x,y]=P(X,z),th=TH(z)*(.8+r()*.35);if(x>-w*.05&&x<w*1.05)tri(x,y,th);z+=Math.max(.004,.012*z*(.5+r()));}
      // 列の根元を帯でつなぐ（一本道の防風林と同じく、連なった木立に見せる）
      const [a,b]=P(X-.06,z0),[d]=P(X+.06,z0),[f,g]=P(X+.06,z1),[k]=P(X-.06,z1),th0=TH(z0)*.2,th1=TH(z1)*.2;
      c.moveTo(a,b);c.lineTo(d,b);c.lineTo(f,g);c.lineTo(k,g);c.closePath();
      c.moveTo(a,b);c.lineTo(d,b);c.lineTo(d,b-th0);c.lineTo(a,b-th0);c.closePath();}
    c.fill();
    if(j%3===2){const [a,y]=P(-80,z0),[d]=P(80,z0),th=TH(z0);c.fillStyle=haze("#0F1615",H0,T(z0)*.8);c.beginPath();
      for(let x=Math.max(-10,a);x<Math.min(w+10,d);x+=Math.max(1.2,th*.3*(.5+r()*.8)))tri(x,y,th*(.7+r()*.45));c.fill();
      c.fillRect(Math.max(0,a),y-th*.16,Math.min(w,d)-Math.max(0,a),th*.18)}
  }
  /* 中景の牛舎とサイロ（小さなシルエット） */
  {const z=3.4,[x,y]=P(-9,z),s=TH(z)*1.2;c.fillStyle=haze("#0B1011",H0,T(z)*.5);c.fillRect(x,y-s*.55,s*1.5,s*.55);
   c.beginPath();c.moveTo(x-s*.05,y-s*.53);c.lineTo(x+s*.2,y-s*.85);c.lineTo(x+s*.75,y-s*1.02);c.lineTo(x+s*1.3,y-s*.85);c.lineTo(x+s*1.55,y-s*.53);c.fill();
   c.fillRect(x+s*1.62,y-s*1.25,s*.36,s*1.25);ell(c,x+s*1.8,y-s*1.25,s*.18,s*.1,c.fillStyle);
   c.fillStyle="rgba(232,184,120,0.55)";c.fillRect(x+s*.62,y-s*.3,s*.18,s*.14)}
  /* 地平線の霧と、牧草のかすかな筋 */
  c.fillStyle=lin(c,0,hy-h*.05,0,hy+h*.07,[[0,"rgba(150,138,112,0)"],[.5,"rgba(150,138,112,0.26)"],[1,"rgba(150,138,112,0)"]]);c.fillRect(0,hy-h*.05,w,h*.12);
  for(let i=0;i<900;i++){const y=hy+(h-hy)*(.25+r()*.75),k=(y-hy)/(h-hy),x=r()*w,l=h*(.004+r()*.016)*k;c.fillStyle=r()<.6?"rgba(10,14,12,0.25)":"rgba(220,210,170,0.05)";c.fillRect(x,y-l,Math.max(1,w*.0008*k),l)}
};
let GRAIN;
function grainTile(){if(GRAIN)return GRAIN;const c=document.createElement("canvas");c.width=c.height=160;const x=c.getContext("2d"),d=x.createImageData(160,160);for(let i=0;i<d.data.length;i+=4){const v=(Math.random()*255)|0;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}x.putImageData(d,0,0);GRAIN=c;return c}
function finish(c,w,h){c.save();c.globalAlpha=.09;c.globalCompositeOperation="overlay";c.fillStyle=c.createPattern(grainTile(),"repeat");c.fillRect(0,0,w,h);c.restore();
  c.save();c.globalCompositeOperation="soft-light";c.fillStyle="rgba(40,70,72,0.18)";c.fillRect(0,0,w,h);c.restore();
  const g=c.createRadialGradient(w/2,h/2,Math.min(w,h)*.35,w/2,h/2,Math.hypot(w,h)*.62);g.addColorStop(0,"rgba(0,0,0,0)");g.addColorStop(1,"rgba(0,0,0,0.42)");c.fillStyle=g;c.fillRect(0,0,w,h)}

/* =========================================================
   MEDIA — 写真・動画があればそれを表示し、無い間（または読み込み失敗時）は仮ビジュアルを描画
   ========================================================= */
const isSP = () => matchMedia("(max-width: 720px)").matches;
const saveData = !!(navigator.connection && navigator.connection.saveData);

function mediaFor(fig){
  const key = fig.dataset.media;
  if(key && SITE.media[key]){
    const m=SITE.media[key];
    // keep（欠けてはいけない範囲）を写真のトリミングに渡す
    if(Array.isArray(m.keep)&&m.keep.length===4&&!fig.dataset.keep)fig.dataset.keep=m.keep.join(",");
    return m;
  }
  return { src: fig.dataset.src || "", alt: fig.dataset.alt || "" };
}
function paintCanvas(fig){
  const rect=fig.getBoundingClientRect();if(rect.width<2||rect.height<2)return;
  let cv=fig.querySelector("canvas");
  if(!cv){cv=document.createElement("canvas");cv.setAttribute("aria-hidden","true");fig.prepend(cv);
    // 写真が未設定のエピソード・スポットは、演出用のイラストであることを小さく表示（実際の写真と誤認させない）
    const noPhoto=fig.hasAttribute("data-src")&&!fig.dataset.src;
    if(noPhoto&&!SITE.showDraftLabels&&!fig.closest(".poster")){const t=document.createElement("span");t.className="ph-tag";t.textContent="ILLUSTRATION · イメージ図";fig.appendChild(t)}
    if(SITE.showDraftLabels&&!fig.closest(".poster")){
      if(fig.classList.contains("hero-media")){
        // ファーストビューは文字と重ならないよう、左上のメタ情報の行に表示
        const meta=document.querySelector(".hero-meta");
        if(meta&&!meta.querySelector(".hero-ph")){const t=document.createElement("p");t.className="eyebrow hero-ph";t.textContent="Movie — 仮映像（撮影準備中）";meta.appendChild(t)}
      }else{const t=document.createElement("span");t.className="ph-tag";t.textContent="IMAGE · 仮イメージ";fig.appendChild(t)}
    }}
  const dpr=Math.min(window.devicePixelRatio||1,1.75),w=Math.round(rect.width*dpr),h=Math.round(rect.height*dpr);
  cv.width=w;cv.height=h;const c=cv.getContext("2d");
  (S[fig.dataset.scene]||S.field)(c,w,h,rng(hash(fig.dataset.seed||fig.dataset.scene)));finish(c,w,h);
  fig.dataset.done=1;fig.dataset.w=rect.width;
}
function paintFrame(fig,force){
  if(fig.dataset.done&&!force)return;
  const m=mediaFor(fig);
  const video=(isSP()&&m.videoMobile)||m.video;
  if(video&&!reduce&&!saveData){
    if(!fig.querySelector("video")){
      const v=document.createElement("video");
      v.muted=true;v.loop=true;v.playsInline=true;v.autoplay=true;v.preload="auto";
      v.setAttribute("muted","");v.setAttribute("playsinline","");v.setAttribute("aria-hidden","true");
      if(m.poster)v.poster=m.poster;
      v.src=video;
      v.addEventListener("error",()=>{v.remove();delete fig.dataset.done;m.video=m.videoMobile="";paintFrame(fig,true)},{once:true});
      fig.prepend(v);
    }
    fig.dataset.done=1;return;
  }
  const src=m.src||m.poster;
  if(src){
    let im=fig.querySelector("img:not(.bd)");
    if(!im){
      im=new Image();im.alt=m.alt||"";im.decoding="async";
      im.loading=fig.hasAttribute("data-eager")?"eager":"lazy";
      im.addEventListener("error",()=>{im.remove();fig.classList.remove("has-photo","fit-contain");const bd=fig.querySelector("img.bd");if(bd)bd.remove();paintCanvas(fig)},{once:true});
      im.addEventListener("load",()=>{fig.classList.add("has-photo");fitImage(fig);fitRO&&fitRO.observe(fig)},{once:true});
      im.src=src;fig.prepend(im);
    }else if(im.complete&&im.naturalWidth){fitImage(fig)}
    fig.dataset.done=1;fig.dataset.w=fig.getBoundingClientRect().width;return;
  }
  paintCanvas(fig);
}
/* =========================================================
   写真のトリミング
   data-keep="左,上,右,下"（0〜1）＝ 看板や文字など、欠けてはいけない範囲。
   ・表示枠の縦横比に合わせて、その範囲が必ず入る位置で切り抜く
   ・ポスターでは、エピソード番号・タイトルの文字と重なりにくい位置を選ぶ
   ・どう切っても範囲が入らない横長の枠では、写真全体を収め、余白に同じ写真をぼかして敷く
   ========================================================= */
// 枠の大きさが変わったら（スクロールバーの出現・画面の回転など）写真の位置を計算し直す
const fitRO=window.ResizeObserver?new ResizeObserver(es=>es.forEach(e=>fitImage(e.target))):null;
function fitImage(fig){
  const im=fig.querySelector("img:not(.bd)");
  if(!im||!im.naturalWidth)return;
  const W=fig.clientWidth,H=fig.clientHeight;if(!W||!H)return;
  const k=(fig.dataset.keep||"").split(",").map(Number);
  const box=k.length===4&&k.every(v=>!isNaN(v))?k:null;
  const a=im.naturalWidth/im.naturalHeight,A=W/H;
  const vert=A>a;                       // true＝上下を切る／false＝左右を切る
  const vis=vert?a/A:A/a;               // 表示される割合（0〜1）
  let contain=false,pos=50;
  if(box){
    const lo=vert?box[1]:box[0],hi=vert?box[3]:box[2];
    if(hi-lo>vis+0.0005){contain=true}   // 範囲が1pxでも欠けるなら全体を収める
    else if(vis<0.999){
      // 範囲が入る開始位置の候補から、文字と重なる面積が最も小さい位置を選ぶ（同じなら中央寄り）
      const minS=Math.max(0,hi-vis),maxS=Math.min(1-vis,lo);
      const center=Math.min(Math.max((lo+hi)/2-vis/2,minS),maxS);
      const ovs=fig.querySelector(".poster-ui")?[...fig.querySelectorAll(".p-ep,.p-tags>*,.p-title,.p-credit")].map(e=>e.getBoundingClientRect()).filter(r=>r.width&&r.height):[];
      const fr=fig.getBoundingClientRect();
      let best=center,bestCost=Infinity;
      for(let i=0;i<=24;i++){
        const s=minS+(maxS-minS)*i/24;
        let cost=0;
        if(ovs.length){
          // 写真の範囲（keep）を画面上の座標に変換
          const bx0=vert?box[0]*W:(box[0]-s)/vis*W, bx1=vert?box[2]*W:(box[2]-s)/vis*W;
          const by0=vert?(box[1]-s)/vis*H:box[1]*H, by1=vert?(box[3]-s)/vis*H:box[3]*H;
          for(const r of ovs){
            const ox=Math.max(0,Math.min(bx1,r.right-fr.left)-Math.max(bx0,r.left-fr.left));
            const oy=Math.max(0,Math.min(by1,r.bottom-fr.top)-Math.max(by0,r.top-fr.top));
            cost+=ox*oy;
          }
        }
        cost+=Math.abs(s-center)*W*H*0.02;   // 中央から離れすぎない
        if(cost<bestCost-0.5){bestCost=cost;best=s}
      }
      pos=maxS>minS||vis<1?(best/(1-vis))*100:50;
      if(!isFinite(pos))pos=50;
    }
  }
  // keep がどう切っても入らない場合：写真全体を収める（大きな余白）のではなく、keep がちょうど収まる倍率まで
  // 縮めるだけにして、余白を最小限にする（縦長写真を横長の枠に出すときのぼかし余白を減らす）
  let safe=null;
  if(contain&&box){
    const kw=(box[2]-box[0])*im.naturalWidth,kh=(box[3]-box[1])*im.naturalHeight;
    const cover=Math.max(W/im.naturalWidth,H/im.naturalHeight);
    const sc=Math.min(cover,W/(kw*1.04),H/(kh*1.04));
    const w2=im.naturalWidth*sc,h2=im.naturalHeight*sc;
    const cx=(box[0]+box[2])/2*w2,cy=(box[1]+box[3])/2*h2;
    const left=w2>=W?Math.min(0,Math.max(W-w2,W/2-cx)):(W-w2)/2;
    const top=h2>=H?Math.min(0,Math.max(H-h2,H/2-cy)):(H-h2)/2;
    safe={left,top,w:w2,h:h2,need:left>0.5||top>0.5||left+w2<W-0.5||top+h2<H-0.5};
  }
  // ポスター：文字と看板が重なる場合は、文字を避けた範囲に看板が収まるよう写真を少し縮めて配置
  if(box&&fig.querySelector(".poster-ui")){
    const fr=fig.getBoundingClientRect();
    const rel=e=>{const q=e&&e.getBoundingClientRect();return q&&q.width?{l:q.left-fr.left,t:q.top-fr.top,r:q.right-fr.left,b:q.bottom-fr.top}:null};
    const ep=rel(fig.querySelector(".p-ep")),ti=rel(fig.querySelector(".p-title")),cr=rel(fig.querySelector(".p-credit")),tg=rel(fig.querySelector(".p-tags"));
    const S={l:W*0.03,t:ep?ep.b+H*0.02:H*0.04,r:ti?ti.l-W*0.025:(tg?Math.min(W*0.97,tg.l+W):W*0.97),b:cr?cr.t-H*0.02:H*0.96};
    // 現在の配置（cover／contain）での重なりを計算
    const scl=Math.max(W/im.naturalWidth,H/im.naturalHeight);
    const dw=safe?safe.w:im.naturalWidth*scl,dh=safe?safe.h:im.naturalHeight*scl;
    const ox=safe?safe.left:(vert?0:(W-dw)*pos/100), oy=safe?safe.top:(vert?(H-dh)*pos/100:0);
    const kb={l:ox+box[0]*dw,t:oy+box[1]*dh,r:ox+box[2]*dw,b:oy+box[3]*dh};
    const ovr=[ep,ti,cr,tg].filter(Boolean).reduce((s,q)=>s+Math.max(0,Math.min(kb.r,q.r)-Math.max(kb.l,q.l))*Math.max(0,Math.min(kb.b,q.b)-Math.max(kb.t,q.t)),0);
    const area=(kb.r-kb.l)*(kb.b-kb.t);
    if(ovr/area>0.02&&S.r-S.l>W*0.4&&S.b-S.t>H*0.4){
      const kw=(box[2]-box[0])*im.naturalWidth,kh=(box[3]-box[1])*im.naturalHeight;
      const cover=Math.max(W/im.naturalWidth,H/im.naturalHeight);
      const base=safe?safe.w/im.naturalWidth:cover;
      const sc=Math.max(base*0.88,Math.min(base,(S.r-S.l)/kw,(S.b-S.t)/kh));   // 縮めるのは最大12%まで
      const w2=im.naturalWidth*sc,h2=im.naturalHeight*sc;
      let left=(S.l+S.r)/2-(box[0]+box[2])/2*w2, top=(S.t+S.b)/2-(box[1]+box[3])/2*h2;
      // 余白ができないよう枠いっぱいに寄せる。ただし寄せた結果、看板が文字側に戻ってしまう場合は寄せない
      const inS=(l,t)=>l+box[0]*w2>=S.l-1&&l+box[2]*w2<=S.r+1&&t+box[1]*h2>=S.t-1&&t+box[3]*h2<=S.b+1;
      if(w2>=W){const c=Math.min(0,Math.max(W-w2,left));if(inS(c,top))left=c}
      if(h2>=H){const c=Math.min(0,Math.max(H-h2,top));if(inS(left,c))top=c}
      // 余白は縮めた分だけにする（写真を枠の外へずらして、片側に大きな余白を作らない）
      left=Math.min(Math.max(left,Math.min(0,W-w2)),Math.max(0,W-w2));
      top=Math.min(Math.max(top,Math.min(0,H-h2)),Math.max(0,H-h2));
      const gap=left>0.5||top>0.5||left+w2<W-0.5||top+h2<H-0.5;
      safe={left,top,w:w2,h:h2,need:gap};
    }
  }
  const useBd=safe?safe.need:contain;
  fig.classList.toggle("fit-contain",!!useBd);
  if(safe){
    Object.assign(im.style,{objectFit:"fill",objectPosition:"",left:safe.left.toFixed(1)+"px",top:safe.top.toFixed(1)+"px",width:safe.w.toFixed(1)+"px",height:safe.h.toFixed(1)+"px",right:"auto",bottom:"auto"});
  }else{
    Object.assign(im.style,{left:"",top:"",width:"",height:"",right:"",bottom:""});
    im.style.objectFit=contain?"contain":"cover";
    im.style.objectPosition=contain?"50% 50%":(vert?`50% ${pos.toFixed(1)}%`:`${pos.toFixed(1)}% 50%`);
  }
  let bd=fig.querySelector("img.bd");
  if(useBd&&!bd){bd=new Image();bd.className="bd";bd.alt="";bd.setAttribute("aria-hidden","true");bd.decoding="async";bd.src=im.currentSrc||im.src;fig.prepend(bd)}
  if(!useBd&&bd)bd.remove();
}
/* 一時停止：画面外の動画は止める（モバイルの電池・通信量対策） */
const vidIO=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target.querySelector("video");if(!v)return;e.isIntersecting?v.play().catch(()=>{}):v.pause()}));

const frameIO=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){paintFrame(e.target);frameIO.unobserve(e.target)}}),{rootMargin:"600px 0px"});
function watchFrames(root=document){root.querySelectorAll(".frame").forEach(f=>{if(f.hasAttribute("data-eager"))paintFrame(f);else frameIO.observe(f)})}


/* =========================================================
   DATA HELPERS
   ========================================================= */
// スポット→登場エピソード は episodes[].places から自動で作るので、二重に書く必要はありません
const PLACE_EPS = Object.fromEntries(SITE.places.map(p => [p.id, SITE.episodes.filter(e => (e.places||[]).includes(p.id))]));
const EPISODES_NEW = [...SITE.episodes].reverse();
/* 番外編（special: true）は話数に数えない。LATEST ラベルは通常回の最新話に付け、番外編には SPECIAL ラベルを付ける */
const NUMBERED = SITE.episodes.filter(e => !e.special), SPECIALS = SITE.episodes.filter(e => e.special);
const LATEST = NUMBERED[NUMBERED.length-1];
const epNo = e => e.special ? "SPECIAL" : `EP.${e.no}`;                 // 本文・リンクでの呼び方
const epBig = e => e.special ? "SP" : `EP.${e.no}`;                     // ポスター左上の大きな表示
const epCredit = e => e.special ? "SPECIAL EPISODE" : `EPISODE ${e.no}`; // ポスター下のクレジット
const epCount = () => `全${NUMBERED.length}話${SPECIALS.length?`＋番外編${SPECIALS.length}`:""}`;
const SPB = e => e.special ? '<span class="p-badge p-sp">SPECIAL</span>' : "";
const esc = s => String(s ?? "").replace(/[&<>"]/g, ch => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;" }[ch]));
function gmapsURL(p){
  if(p.lat!=null && p.lng!=null) return `https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lng}`;
  return p.mapQuery ? "https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(p.mapQuery) : "";
}
const pending = txt => `<span class="muted">${txt||"確認中"}</span>`;
const DRAFT = cond => SITE.showDraftLabels && cond ? '<span class="draft">仮テキスト</span>' : "";
const PH = img => img ? "" : SITE.showDraftLabels ? '<span class="p-ph">仮イメージ</span>' : '<span class="p-ph">イメージ図</span>';   // 写真が未設定の間はイラストであることを表示
// 演出用ビジュアルである旨はフッターに一括表記（各画面には制作途中の表示を出さない）
document.documentElement.classList.toggle("show-draft", !!SITE.showDraftLabels);
// ポスターに縦書きで載せるタイトル（長い名前は posterTitle で短くできます）
function posterTitle(ep){
  const t=ep.posterTitle||ep.title, latin=/^[\x20-\x7E]+$/.test(t);
  return `<span class="p-title${latin?" latin":""}" style="--len:${[...t].length}">${esc(t)}</span>`;
}
// スポット紹介文の段落（data.js の desc を \n で区切る）
function firstPara(t){ return String(t||"").split("\n")[0]; }
function paras(t){ return String(t||"").split("\n").filter(Boolean).map(x=>`<p>${esc(x)}</p>`).join(""); }
function fmtDate(d){ if(!d) return ""; const [y,m,dd]=d.split("-"); return `${y}.${m}.${dd}`; }

/* =========================================================
   STORIES
   ========================================================= */
function storyCard(ep){
  const pls=(ep.places||[]).map(id=>PL[id]).filter(Boolean);
  return `<article class="story rv"><a class="story-link" href="#${ep.id}" data-open="${ep.id}">
    <figure class="frame poster" data-scene="${ep.scene}" data-seed="${ep.id}" data-src="${esc(ep.image)}" data-alt="${esc(ep.imageAlt||ep.title)}" data-keep="${esc((ep.imageKeep||[]).join(","))}">
      <div class="poster-ui" aria-hidden="true"><span class="p-ep">${epBig(ep)}</span><span class="p-tags">${ep===LATEST?'<span class="p-badge">LATEST</span>':""}${SPB(ep)}${PH(ep.image)}</span>
      ${posterTitle(ep)}<span class="p-credit">NAKASHIBETSU URASHIMA STORY<br>${epCredit(ep)}${ep.titleEn?` — ${esc(ep.titleEn)}`:""}</span></div>
    </figure>
    <div class="story-meta"><p class="story-cat"><span>${esc(ep.category)}</span>${esc(ep.categoryJa)}</p>
      <h3 class="story-title"><span class="sr">${epNo(ep)} </span>${esc(ep.title)}</h3>${COPY(ep,"story-copy")}<p class="story-lead">${esc((ep.lead||"").replace(/\n+/g,""))}${DRAFT(ep.draft)}</p>
      ${pls.length?`<p class="story-places">登場スポット：${pls.map(p=>esc(p.name)).join("、")}</p>`:""}
      <span class="story-more">エピソードを見る<i aria-hidden="true">→</i></span></div></a></article>`;
}
// トップページには最新 homeEpisodes 本だけ表示（残りは「すべてのエピソード」から）
const HOME_LIMIT=Math.max(1,SITE.homeEpisodes||4);
document.getElementById("storyGrid").innerHTML=EPISODES_NEW.slice(0,HOME_LIMIT).map(storyCard).join("");
document.querySelectorAll("[data-ep-count]").forEach(el=>el.textContent=epCount());

/* =========================================================
   PLACES
   ========================================================= */
const pg=document.getElementById("placeGrid"), fl=document.getElementById("filters");
const catCount=id=>id==="ALL"?SITE.places.length:SITE.places.filter(p=>p.cat===id).length;
pg.innerHTML=SITE.places.map(p=>{
  const eps=PLACE_EPS[p.id];
  return `<article class="place rv" data-cat="${p.cat}"><a href="#spot-${p.id}" data-open="spot-${p.id}">
  <figure class="frame" data-scene="${p.scene}" data-seed="pl-${p.id}" data-src="${esc(p.image)}" data-alt="${esc(p.imageAlt||p.name)}" data-keep="${esc((p.imageKeep||[]).join(","))}"></figure>
  <div class="place-meta"><span class="place-no" aria-label="スポット番号">${p.no}</span><span class="place-cat">${CAT[p.cat].en} <span class="cat-ja">／${CAT[p.cat].ja}</span></span>
  <h3>${esc(p.name)}</h3>${p.nameEn?`<p class="place-en">${esc(p.nameEn)}</p>`:""}<p class="place-desc">${esc(firstPara(p.desc))}${DRAFT(p.draft)}</p>
  ${eps.length?`<p class="place-ep">${eps.map(e=>`${epNo(e)}「${esc(e.title)}」`).join(" / ")}に登場</p>`:""}</div></a></article>`}).join("")
  +`<p class="place-empty" id="placeEmpty" hidden>このカテゴリのスポットは、取材をしたあとに追加していきます。<br>おすすめの場所があれば、<a href="#join">情報募集</a>から教えてください。</p>`;
// スポットが0件のカテゴリはボタンを出さない（スポットを追加すると自動で表示される）
fl.innerHTML=SITE.categories.filter(c=>c.id==="ALL"||catCount(c.id)>0).map((c,i)=>`<button class="fbtn" data-f="${c.id}" aria-pressed="${i===0}"><b>${c.en}<sup>${catCount(c.id)}</sup></b><small>${c.ja}</small></button>`).join("");
const SIZES=[["sz-a"],["sz-b","off"],["sz-b"],["sz-a"]];
function layoutPlaces(){let i=0;pg.querySelectorAll(".place").forEach(el=>{el.classList.remove("sz-a","sz-b","off","wide-md");if(el.hidden)return;el.classList.add(...SIZES[i%4]);if(i%3===0)el.classList.add("wide-md");i++});return i}
function applyFilter(f){
  pg.querySelectorAll(".place").forEach(el=>{el.hidden=!(f==="ALL"||el.dataset.cat===f)});
  document.getElementById("placeEmpty").hidden=layoutPlaces()>0;
  requestAnimationFrame(()=>pg.querySelectorAll(".place:not([hidden]) .frame").forEach(fig=>{const el=fig.closest(".place");el.classList.remove("rv-wait");el.classList.add("rv-in");const w=fig.getBoundingClientRect().width;if(!fig.dataset.done||Math.abs(w-(+fig.dataset.w||0))>w*.12)paintFrame(fig,true)}));
}
/* 横スクロールの帯で、端が隠れているボタンを押したときは横方向にだけ寄せて全体を見せる
   （ページの縦位置は動かさない） */
function revealChip(strip,btn){
  if(!strip||!btn)return;
  const s=strip.getBoundingClientRect(),r=btn.getBoundingClientRect(),pad=16;
  let d=0;
  if(r.left<s.left+pad)d=r.left-s.left-pad;
  else if(r.right>s.right-pad)d=r.right-s.right+pad;
  if(Math.abs(d)>1)strip.scrollTo({left:strip.scrollLeft+d,behavior:reduce?"auto":"smooth"});
}
fl.addEventListener("click",e=>{const b=e.target.closest(".fbtn");if(!b)return;revealChip(fl,b);fl.querySelectorAll(".fbtn").forEach(x=>x.setAttribute("aria-pressed",x===b));applyFilter(b.dataset.f)});
layoutPlaces();

/* =========================================================
   MAP（演出用の概略図。実際の位置はGoogleマップへ）
   ========================================================= */
function buildMapSVG(){
  const r=rng(77),W=1000,H=800;let s=`<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="${W}" height="${H}" fill="#E2E3DC"/>`;
  for(let x=0;x<W;x+=50)for(let y=0;y<H;y+=50)if(r()<.32)s+=`<rect x="${x}" y="${y}" width="50" height="50" fill="${r()<.5?"#D9DBD1":"#E9E9E2"}"/>`;
  s+=`<g stroke="#9DAE9F" stroke-width="7" opacity=".85">`;
  for(let x=25;x<W;x+=150){let y=0;while(y<H){const l=120+r()*420;s+=`<line x1="${x}" y1="${y}" x2="${x}" y2="${Math.min(H,y+l)}"/>`;y+=l+(r()<.35?60:0)}}
  for(let y=40;y<H;y+=150){let x=0;while(x<W){const l=120+r()*420;s+=`<line x1="${x}" y1="${y}" x2="${Math.min(W,x+l)}" y2="${y}"/>`;x+=l+(r()<.35?60:0)}}
  s+=`</g><g stroke="#B8C7A9" stroke-width="2.5" opacity=".9">`;for(let x=100;x<W;x+=150)s+=`<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke-dasharray="${40+r()*80} 30"/>`;s+=`</g>`;
  s+=`<path d="M0 290 C 140 300, 230 350, 330 345 S 480 370, 540 380 S 760 420, 1000 450" fill="none" stroke="#A3B8BE" stroke-width="5"/>`;
  s+=`<rect x="455" y="330" width="150" height="150" rx="40" fill="#D2D3CA"/>`;
  // 物語の順路（エピソード順にスポットを結ぶ点線）
  const pts=NUMBERED.flatMap(e=>(e.places||[]).map(id=>PL[id])).filter(Boolean).map(p=>[p.schematic[0]*10,p.schematic[1]*8]);
  if(pts.length>1)s+=`<polyline points="${pts.map(p=>p.join(",")).join(" ")}" fill="none" stroke="#111719" stroke-width="1.6" stroke-dasharray="2 7" stroke-linecap="round"/>`;
  s+=`<g transform="translate(940 70)"><circle r="22" fill="none" stroke="#111719" stroke-width="1"/><path d="M0 -15 L5 4 L0 0 L-5 4Z" fill="#111719"/><text y="-28" text-anchor="middle" font-family="Archivo, sans-serif" font-size="12" font-weight="600" fill="#111719">N</text></g>`;
  return s+`</svg>`;
}
const mapBox=document.getElementById("mapBox"),panel=document.getElementById("panel"),spotIdx=document.getElementById("spotIndex");
mapBox.innerHTML=buildMapSVG()+`<span class="map-tag">SCHEMATIC<span>演出用の概略図</span></span>`+SITE.places.map(p=>`<button class="pin" style="left:${p.schematic[0]}%;top:${p.schematic[1]}%" data-id="${p.id}" aria-pressed="false" aria-label="${p.no} ${esc(p.name)}">${p.no}<span class="pin-label" aria-hidden="true">${esc(p.name)}</span></button>`).join("");
spotIdx.innerHTML=SITE.places.map(p=>`<button data-id="${p.id}" aria-pressed="false"><b>${p.no}</b>${esc(p.name)}</button>`).join("");

/* 観光情報：確認できた項目だけを表示（未入力の項目は出さない） */
const FACT_FIELDS=[["address","所在地"],["season","開園期間"],["hours","営業時間"],["closed","定休日"],["price","料金"],["access","アクセス"],["parking","駐車場"],["phone","電話"]];
function factsHTML(p){
  const eps=PLACE_EPS[p.id];
  const rows=FACT_FIELDS.filter(([k])=>p[k]).map(([k,l])=>{
    if(k==="address"){
      // 所在地のすぐ下に、Googleマップの検索リンクを置く
      const u=gmapsURL(p);
      return `<dt>${l}</dt><dd class="addr"><span class="addr-text">${esc(p.address)}</span>${u?`<a class="addr-map" href="${u}" target="_blank" rel="noopener">Googleマップで開く ↗</a>`:""}</dd>`;
    }
    return `<dt>${l}</dt><dd>${k==="phone"?`<a href="tel:${esc(String(p[k]).replace(/[^0-9+]/g,""))}">${esc(p[k])}</a>`:esc(p[k]).replace(/\n/g,"<br>")}</dd>`;
  });
  const links=[];
  if(p.official)links.push(`<a href="${esc(p.official)}" target="_blank" rel="noopener">${esc(p.officialLabel||"公式サイト")} ↗</a>`);
  if(p.sns)links.push(`<a href="${esc(p.sns)}" target="_blank" rel="noopener">${esc(p.snsLabel||"公式SNS")} ↗</a>`);
  if(links.length)rows.push(`<dt>公式</dt><dd class="facts-links">${links.join("")}</dd>`);
  if(eps.length){
    // 登場回が多いスポットでも長くならないよう、新しい3話まで表示
    const recent=[...eps].reverse().slice(0,3), more=eps.length-recent.length;
    rows.push(`<dt>登場</dt><dd>${recent.map(e=>`<a href="#${e.id}" data-open="${e.id}">${epNo(e)}「${esc(e.title)}」</a>`).join("<br>")}${more>0?`<br><span class="muted">ほか${more}話</span>`:""}</dd>`);
  }
  const note=p.checkedAt?`<p class="facts-note">掲載情報は${fmtDate(p.checkedAt)}時点のものです。訪問前に公式情報もご確認ください。</p>`:"";
  const notice=p.notice?`<p class="facts-note">${esc(p.notice)}</p>`:"";
  // 季節のお知らせ：from〜until の期間だけ表示し、期限が過ぎたら自動で消える（古い情報を残さない）
  const today=new Date().toISOString().slice(0,10);
  const seasonal=(p.seasonal||[]).filter(n=>(!n.from||today>=n.from)&&(!n.until||today<=n.until)).map(n=>`<p class="facts-note">${esc(n.text)}${n.url?` <a href="${esc(n.url)}" target="_blank" rel="noopener">${esc(n.label||"公式のお知らせ")} ↗</a>`:""}</p>`).join("");
  return (rows.length?`<dl class="facts">${rows.join("")}</dl>`:"")+note+notice+seasonal;
}
function gmapsBtn(p,cls="btn solid"){
  const u=gmapsURL(p);
  if(!u) return "";
  return `<a class="${cls}" href="${u}" target="_blank" rel="noopener">Googleマップで開く ↗</a>`;
}
function selectSpot(id){
  const p=PL[id];if(!p)return;
  mapBox.querySelectorAll(".pin").forEach(b=>b.setAttribute("aria-pressed",b.dataset.id===id));
  fitPinLabel(mapBox.querySelector(`.pin[data-id="${id}"]`));
  spotIdx.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.id===id));
  revealChip(spotIdx,spotIdx.querySelector(`button[data-id="${id}"]`));
  panel.innerHTML=`<figure class="frame" data-scene="${p.scene}" data-seed="pl-${p.id}" data-src="${esc(p.image)}" data-alt="${esc(p.imageAlt||p.name)}" data-keep="${esc((p.imageKeep||[]).join(","))}"></figure>
  <div class="panel-body"><div class="panel-top"><span class="panel-no">${p.no}</span><span class="place-cat">${CAT[p.cat].en}<br><span class="cat-ja">${CAT[p.cat].ja}</span></span></div>
  <h3>${esc(p.name)}</h3>${p.nameEn?`<p class="place-en">${esc(p.nameEn)}</p>`:""}<p class="desc">${esc(firstPara(p.desc))}${DRAFT(p.draft)}</p>
  ${factsHTML(p)}
  <div class="panel-actions">${gmapsBtn(p)}<a class="btn" href="#spot-${p.id}" data-open="spot-${p.id}">詳しく見る →</a></div>
  ${p.lat==null&&gmapsURL(p)?'<p class="gm-note">Googleマップでは、施設名と所在地で検索した結果が開きます。</p>':""}</div>`;
  paintFrame(panel.querySelector(".frame"),true);
}
/* 選択中・ホバー中のスポット名が地図の端からはみ出す場合だけ、内側へ寄せる（はみ出さないものは動かさない） */
function fitPinLabel(b){
  const l=b&&b.querySelector(".pin-label");if(!l)return;
  l.style.transform="";
  const r=l.getBoundingClientRect(),m=mapBox.getBoundingClientRect();if(!r.width)return;
  const pad=4,dx=r.left<m.left+pad?m.left+pad-r.left:r.right>m.right-pad?m.right-pad-r.right:0;
  if(dx)l.style.transform=`translateX(calc(-50% + ${dx.toFixed(1)}px))`;
}
// フォントの読み込みや画面の回転でスポット名の幅が変わったら、そのたびに寄せ直す
if(window.ResizeObserver){const labRO=new ResizeObserver(es=>es.forEach(e=>fitPinLabel(e.target.closest(".pin"))));mapBox.querySelectorAll(".pin-label").forEach(l=>labRO.observe(l))}
if(document.fonts&&document.fonts.addEventListener)document.fonts.addEventListener("loadingdone",()=>[80,400].forEach(t=>setTimeout(()=>fitPinLabel(mapBox.querySelector('.pin[aria-pressed="true"]')),t)));
mapBox.addEventListener("pointerover",e=>{const b=e.target.closest(".pin");if(b)fitPinLabel(b)});
// 選択したピンは拡大する（0.4秒）。拡大し終わった大きさで寄せ直す
mapBox.addEventListener("transitionend",e=>{if(e.propertyName==="transform"&&e.target.classList&&e.target.classList.contains("pin"))fitPinLabel(e.target)});
mapBox.addEventListener("click",e=>{const b=e.target.closest(".pin");if(b)selectSpot(b.dataset.id)});
spotIdx.addEventListener("click",e=>{const b=e.target.closest("button");if(b)selectSpot(b.dataset.id)});

/* =========================================================
   DETAIL SHEET（エピソード詳細・スポット詳細）
   URLの #ep-01 / #spot-kaiyodai で直接開けます
   ========================================================= */
const sheet=document.getElementById("sheet"),sheetBody=document.getElementById("sheetBody"),sheetKind=document.getElementById("sheetKind");
const baseTitle=document.title;let lastFocus=null;

/* メインコピー（「」付きで表示。copy が空なら何も出さない） */
// 読点「、」とスペースの後ろでだけ改行させる（言葉の途中で折り返さないように）
function phrase(t){ return esc(t).replace(/([、，,])/g, "$1<wbr>").replace(/ /g, " <wbr>"); }
function COPY(ep,cls){ return ep.copy ? `<p class="${cls}">「${phrase(ep.copy)}」</p>` : ""; }
function watchBtns(ep){
  // instagram: null は「投稿なし」→ ボタンを出さない（"" の間はアカウントページを開く）
  const tt=ep.tiktok||SITE.links.tiktok, ig=ep.instagram===null?null:(ep.instagram||SITE.links.instagram);
  return `<div class="watch">
    <a class="btn-light" href="${esc(tt)}" target="_blank" rel="noopener" aria-label="${epNo(ep)} ${esc(ep.title)} をTikTokで見る（新しいタブで開きます）">TikTokで動画を見る<i aria-hidden="true">↗</i></a>
    ${ig?`<a class="btn-ghost" href="${esc(ig)}" target="_blank" rel="noopener" aria-label="${epNo(ep)} ${esc(ep.title)} をInstagramで見る（新しいタブで開きます）">Instagramで動画を見る<i aria-hidden="true">↗</i></a>`:""}</div>
`;
}
function storySheet(ep){
  // 前後の移動は通常回どうし。番外編は「関連エピソード」で元の回とつなぐ
  const i=NUMBERED.indexOf(ep), prev=i<0?null:NUMBERED[i-1], next=i<0?null:NUMBERED[i+1];
  const rel=[...(ep.related||[]).map(id=>EP[id]),...SPECIALS.filter(s=>(s.related||[]).includes(ep.id))].filter(Boolean);
  const pls=(ep.places||[]).map(id=>PL[id]).filter(Boolean);
  return `<article class="sd wrap">
    <figure class="frame poster sd-poster" data-scene="${ep.scene}" data-seed="${ep.id}" data-src="${esc(ep.image)}" data-alt="${esc(ep.imageAlt||ep.title)}" data-keep="${esc((ep.imageKeep||[]).join(","))}">
      <div class="poster-ui" aria-hidden="true"><span class="p-ep">${epBig(ep)}</span><span class="p-tags">${SPB(ep)}${PH(ep.image)}</span>${posterTitle(ep)}<span class="p-credit">NAKASHIBETSU URASHIMA STORY<br>${epCredit(ep)}${ep.titleEn?` — ${esc(ep.titleEn)}`:""}</span></div>
    </figure>
    <div class="sd-text">
      <p class="story-cat"><span>${esc(ep.category)}</span>${esc(ep.categoryJa)}${ep.published?`<em>${fmtDate(ep.published)}</em>`:""}</p>
      <h2 class="sd-title" id="sheetTitle"><span class="sd-no">${epNo(ep)}</span>${esc(ep.title)}</h2>
      ${ep.titleEn?`<p class="sd-en">${esc(ep.titleEn)}</p>`:""}
      ${COPY(ep,"sd-copy")}
      <p class="sd-lead">${(ep.lead||"").split(/\n+/).map(esc).join("<br>")}${DRAFT(ep.draft)}</p>
      ${watchBtns(ep)}
      ${pls.length?`<h3 class="sd-h">LOCATIONS<span>この回に登場した場所</span></h3>
      <ul class="sd-places">${pls.map(p=>`<li><a href="#spot-${p.id}" data-open="spot-${p.id}">
        <figure class="frame" data-scene="${p.scene}" data-seed="pl-${p.id}" data-src="${esc(p.image)}" data-alt="${esc(p.imageAlt||p.name)}" data-keep="${esc((p.imageKeep||[]).join(","))}"></figure>
        <span><b>${p.no}</b><strong>${esc(p.name)}</strong><small>${CAT[p.cat].en}</small></span><i aria-hidden="true">→</i></a></li>`).join("")}</ul>`:""}
      ${rel.length?`<h3 class="sd-h">RELATED<span>関連エピソード</span></h3>
      <ul class="sd-places">${rel.map(r=>`<li><a href="#${r.id}" data-open="${r.id}">
        <figure class="frame" data-scene="${r.scene}" data-seed="rel-${r.id}" data-src="${esc(r.image)}" data-alt="${esc(r.imageAlt||r.title)}" data-keep="${esc((r.imageKeep||[]).join(","))}"></figure>
        <span><b>${r.special?"SP":esc(r.no)}</b><strong>${esc(r.title)}</strong><small>${r.special?"SPECIAL EPISODE":"EPISODE "+esc(r.no)}</small></span><i aria-hidden="true">→</i></a></li>`).join("")}</ul>`:""}
      <a class="sd-all" href="#episodes" data-open="episodes">すべてのエピソード<span>${epCount()}</span><i aria-hidden="true">→</i></a>
      ${ep.special?"":`<nav class="sd-nav" aria-label="ほかのエピソード">
        ${prev?`<a href="#${prev.id}" data-open="${prev.id}"><small>← PREV</small>${epNo(prev)} ${esc(prev.title)}</a>`:"<span></span>"}
        ${next?`<a class="r" href="#${next.id}" data-open="${next.id}"><small>NEXT →</small>${epNo(next)} ${esc(next.title)}</a>`:`<span class="r sd-soon"><small>NEXT</small>次回をお楽しみに</span>`}
      </nav>`}
    </div></article>`;
}
function spotSheet(p){
  const eps=PLACE_EPS[p.id];
  return `<article class="spd">
    <figure class="frame spd-hero" data-scene="${p.scene}" data-seed="pl-${p.id}-wide" data-src="${esc(p.image)}" data-alt="${esc(p.imageAlt||p.name)}" data-keep="${esc((p.imageKeep||[]).join(","))}"></figure>
    <div class="wrap spd-grid">
      <div>
        <div class="panel-top"><span class="panel-no">${p.no}</span><span class="place-cat">${CAT[p.cat].en}<br><span class="cat-ja">${CAT[p.cat].ja}</span></span></div>
        <h2 class="spd-title" id="sheetTitle">${esc(p.name)}</h2>${p.nameEn?`<p class="place-en">${esc(p.nameEn)}</p>`:""}
        <div class="spd-desc">${paras(p.desc)}${DRAFT(p.draft)}</div>
      </div>
      <div>
        ${factsHTML(p)}
        <div class="panel-actions">${gmapsBtn(p)}<a class="btn" href="#map" data-locate="${p.id}">概略図で見る</a></div>
        ${p.lat==null&&gmapsURL(p)?'<p class="gm-note">Googleマップでは、施設名と所在地で検索した結果が開きます。訪問前に最新の情報をご確認ください。</p>':""}
      </div>
    </div>
    ${eps.length?`<div class="wrap"><h3 class="sd-h">EPISODES<span>この場所が登場するエピソード</span></h3>
    <ul class="spd-eps">${[...eps].reverse().map(e=>`<li><a href="#${e.id}" data-open="${e.id}"><figure class="frame poster" data-scene="${e.scene}" data-seed="${e.id}" data-src="${esc(e.image)}" data-alt="${esc(e.imageAlt||e.title)}" data-keep="${esc((e.imageKeep||[]).join(","))}"><div class="poster-ui" aria-hidden="true"><span class="p-ep">${epBig(e)}</span><span class="p-tags">${SPB(e)}</span></div></figure><strong>${esc(e.title)}</strong><small>エピソードを見る →</small></a></li>`).join("")}</ul></div>`:""}
  </article>`;
}
/* すべてのエピソード（アーカイブ）— 本数が増えても1画面で探せる一覧 */
function archiveSheet(){
  const cats=[...new Map(EPISODES_NEW.map(e=>[e.category,e.categoryJa])).entries()];
  return `<section class="arc wrap">
    <header class="arc-head">
      <div><p class="eyebrow">All episodes</p><h2 class="display" id="sheetTitle">All<br>Stories</h2></div>
      <p class="catch">すべてのエピソード<span class="arc-count">${epCount()}</span></p>
    </header>
    <div class="arc-filters" role="group" aria-label="カテゴリで絞り込む">
      <button class="arc-f" data-c="ALL" aria-pressed="true">ALL<small>すべて</small></button>
      ${cats.map(([c,ja])=>`<button class="arc-f" data-c="${esc(c)}" aria-pressed="false">${esc(c)}<small>${esc(ja)}</small></button>`).join("")}
    </div>
    <ol class="arc-grid">${EPISODES_NEW.map(e=>`<li data-c="${esc(e.category)}"><a href="#${e.id}" data-open="${e.id}">
      <figure class="frame poster" data-scene="${e.scene}" data-seed="${e.id}" data-src="${esc(e.image)}" data-alt="${esc(e.imageAlt||e.title)}" data-keep="${esc((e.imageKeep||[]).join(","))}">
        <div class="poster-ui" aria-hidden="true"><span class="p-ep">${epBig(e)}</span><span class="p-tags">${e===LATEST?'<span class="p-badge">LATEST</span>':""}${SPB(e)}${PH(e.image)}</span></div>
      </figure>
      <span class="arc-meta"><small>${esc(e.category)}　${esc(e.categoryJa)}</small><strong><span class="sr">${epNo(e)} </span>${esc(e.title)}</strong>${COPY(e,"arc-copy")}${e.published?`<small class="arc-date">${fmtDate(e.published)}</small>`:""}</span></a></li>`).join("")}</ol>
  </section>`;
}
sheetBody.addEventListener("click",e=>{
  const b=e.target.closest(".arc-f");if(!b)return;
  revealChip(b.parentElement,b);
  sheetBody.querySelectorAll(".arc-f").forEach(x=>x.setAttribute("aria-pressed",x===b));
  sheetBody.querySelectorAll(".arc-grid li").forEach(li=>{li.hidden=!(b.dataset.c==="ALL"||li.dataset.c===b.dataset.c)});
  watchFrames(sheetBody);
});
let sheetIsOpen=false;
function openSheet(token,push=true){
  let html,kind,title,theme;
  if(token==="episodes"){html=archiveSheet();kind=`ALL EPISODES — ${SITE.episodes.length}`;title="すべてのエピソード";theme="dark"}
  else if(EP[token]){const e=EP[token];html=storySheet(e);kind=`STORY — ${epNo(e)}`;title=`${epNo(e)} ${e.title}`;theme="dark"}
  else if(token.startsWith("spot-")&&PL[token.slice(5)]){const p=PL[token.slice(5)];html=spotSheet(p);kind=`PLACE — No.${p.no}`;title=p.name;theme="light"}
  else return false;
  const wasOpen=sheetIsOpen;sheetIsOpen=true;
  if(!wasOpen)lastFocus=document.activeElement;
  sheet.dataset.theme=theme;sheetKind.textContent=kind;sheetBody.innerHTML=html;
  sheet.hidden=false;sheet.scrollTop=0;document.documentElement.classList.add("lock");
  // 画像は見えている分から順に描画（エピソードが増えても重くならない）
  requestAnimationFrame(()=>{sheet.classList.add("open");watchFrames(sheetBody)});
  document.title=`${title} | ${baseTitle}`;
  // シート内から別の詳細へ移るときは履歴を積まない（閉じる1回で一覧へ戻れるように）
  if(push){try{wasOpen?history.replaceState({sheet:token},"","#"+token):history.pushState({sheet:token},"","#"+token)}catch(_){}}
  document.getElementById("sheetClose").focus({preventScroll:true});
  dockSync();return true;
}
function closeSheet(fromPop){
  if(!sheetIsOpen)return;
  // 状態フラグを先に切り替え、ナビの再表示をアニメーション完了待ちにしない
  sheetIsOpen=false;
  sheet.classList.remove("open");document.documentElement.classList.remove("lock");document.title=baseTitle;
  setTimeout(()=>{if(!sheetIsOpen){sheet.hidden=true;sheetBody.innerHTML=""}dockSync()},reduce?0:420);
  if(!fromPop){try{history.state&&history.state.sheet?history.back():history.replaceState(null,"",location.pathname+location.search)}catch(_){}}
  if(lastFocus&&lastFocus.focus)lastFocus.focus({preventScroll:true});
  dockSync();
}
document.getElementById("sheetClose").addEventListener("click",()=>closeSheet());
addEventListener("popstate",e=>{const t=e.state&&e.state.sheet;if(t)openSheet(t,false);else closeSheet(true)});
sheet.addEventListener("keydown",e=>{
  if(e.key==="Escape")closeSheet();
  if(e.key==="Tab"){const f=[...sheet.querySelectorAll("a[href],button:not([disabled])")];if(!f.length)return;const a=f[0],z=f[f.length-1];
    if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}
});

/* =========================================================
   LINKS / 準備中の扱い
   ========================================================= */
document.querySelectorAll("[data-sns]").forEach(a=>{const u=SITE.links[a.dataset.sns];if(u)a.href=u});
const formBtn=document.getElementById("formBtn");
// 情報提供フォーム・お問い合わせは、URLを設定したときだけ表示（未設定のボタンは出さない）
if(SITE.links.form){formBtn.href=SITE.links.form;formBtn.target="_blank";formBtn.rel="noopener";formBtn.hidden=false}
// お問い合わせ（制作者の個人サイト）：ABOUT とフッターの2か所。links.contact を空にすると両方とも隠す
document.querySelectorAll("[data-contact]").forEach(a=>{const box=a.closest("li,dd");if(SITE.links.contact){a.href=SITE.links.contact;a.target="_blank";a.rel="noopener noreferrer";box.hidden=false}else box.hidden=true});

const toast=document.getElementById("toast");let tt;
function say(m){toast.textContent=m;toast.classList.add("show");clearTimeout(tt);tt=setTimeout(()=>toast.classList.remove("show"),3200)}
document.addEventListener("click",e=>{
  const a=e.target.closest("a");if(!a)return;
  if(a.dataset.open){e.preventDefault();openSheet(a.dataset.open);return}
  if(a.dataset.soon){e.preventDefault();say(a.dataset.soon);return}
  const href=a.getAttribute("href")||"";
  if(!sheet.hidden&&href.startsWith("#")&&!a.target){
    // 詳細シートからページ内の各セクションへ移動
    e.preventDefault();const id=a.dataset.locate;closeSheet(true);
    try{history.replaceState(null,"",location.pathname+location.search)}catch(_){}
    if(id)selectSpot(id);
    const t=document.querySelector(href);if(t)setTimeout(()=>t.scrollIntoView({behavior:reduce?"auto":"smooth"}),40);
  }
});

/* =========================================================
   HEADER / MENU / MOBILE DOCK
   ========================================================= */
const head=document.getElementById("head"),hero=document.getElementById("top"),dock=document.getElementById("dock");
let pastHero=false;
// 下部ナビ：ファーストビューを過ぎていて、メニューも詳細画面も開いていないときに表示
function dockSync(){
  if(sheetIsOpen||!menu.hidden){dock.classList.remove("on");return}
  pastHero=hero.getBoundingClientRect().bottom<70;
  dock.classList.toggle("on",pastHero);
}
new IntersectionObserver(([e])=>{pastHero=!e.isIntersecting;head.classList.toggle("solid",pastHero||!menu.hidden);dockSync()},{rootMargin:"-70px 0px 0px 0px"}).observe(hero);
const menu=document.getElementById("menu"),mb=document.getElementById("menuBtn");
function setMenu(open){menu.hidden=!open;mb.setAttribute("aria-expanded",open);mb.lastChild.textContent=open?"CLOSE":"MENU";document.documentElement.classList.toggle("lock",open);head.classList.toggle("solid",open||pastHero);dockSync()}
mb.addEventListener("click",()=>setMenu(menu.hidden));
menu.addEventListener("click",e=>{if(e.target.closest("nav a"))setMenu(false)});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!menu.hidden)setMenu(false)});
// 現在地のハイライト
const dockLinks=[...dock.querySelectorAll('a[href^="#"]')];
const secIO=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)dockLinks.forEach(a=>a.toggleAttribute("aria-current",a.getAttribute("href")==="#"+e.target.id))}),{rootMargin:"-45% 0px -50% 0px"});
["stories","places","map"].forEach(id=>secIO.observe(document.getElementById(id)));

/* 最新エピソードへの導線は STORIES セクションに集約（ファーストビューには置かない） */

/* =========================================================
   REVEAL / INIT
   ========================================================= */
if(!reduce){
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("rv-in");e.target.classList.remove("rv-wait");io.unobserve(e.target)}}),{rootMargin:"0px 0px -8% 0px"});
  document.querySelectorAll(".rv").forEach(el=>{if(el.getBoundingClientRect().top>innerHeight){el.classList.add("rv-wait");io.observe(el)}});
}
watchFrames();
vidIO.observe(document.querySelector(".hero-media"));
selectSpot(SITE.places[0].id);
{const t=decodeURIComponent(location.hash.slice(1));if(t&&(t==="episodes"||EP[t]||t.startsWith("spot-"))){try{history.replaceState(null,"",location.pathname+location.search)}catch(_){}openSheet(t)}}
let rt;addEventListener("resize",()=>{clearTimeout(rt);rt=setTimeout(()=>(fitPinLabel(mapBox.querySelector('.pin[aria-pressed="true"]')),document.querySelectorAll(".frame[data-done]").forEach(f=>{if(f.querySelector("img")){fitImage(f);return}if(f.querySelector("video"))return;const w=f.getBoundingClientRect().width;if(Math.abs(w-(+f.dataset.w||0))>w*.15)paintFrame(f,true)})),220)});
